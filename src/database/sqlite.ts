import { ERROR_MESSAGES } from "@/constants/error-constants";
import { Book, BookStatus } from "@/types/book";
import { ExtendedBookRow, mapRowToBook } from "@/utils/bookMapper";
import * as Crypto from "expo-crypto";
import * as SQLite from "expo-sqlite";
import { handleDbError } from "./dbError";

let dbInstance: SQLite.SQLiteDatabase | null = null;


// 1. Opent de database (zelfde verbinding hergebruikt)
/**
 * Opent de lokale SQLite-database (`mediavault.db`) of geeft de bestaande databaseverbinding terug (singleton).
 *
 * @returns {Promise<SQLite.SQLiteDatabase>} Een promise met de actieve SQLite-database-instantie.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
	if (!dbInstance) {
		dbInstance = await SQLite.openDatabaseAsync("mediavault.db");
	}
	return dbInstance;
}


// 2. Initialiseert de tabellen en de unieke index bij het opstarten van de app
/**
 * Initialiseert de lokale SQLite-database bij het opstarten van de app.
 * Schakelt WAL-modus in, maakt de tabellen `books` en `friends` aan indien deze nog niet bestaan,
 * voert eventuele kolommigraties uit (`deleted_at`) en stelt de unieke index in om dubbele Google-boeken te voorkomen.
 *
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de databasestructuur klaar is voor gebruik.
 * @throws {Error} Gooit `ERROR_MESSAGES.DATABASE.INIT_FAILED` (of een onderliggende SQLite-foutmelding via `handleDbError`) als de initialisatie mislukt.
 */
export async function initDatabase(): Promise<void> {
	try {
		const db = await getDatabase();

		// PRAGMA journal_mode => Write-ahead logging: sneller en lezen terwijl er geschreven wordt.
		await db.execAsync(`
			PRAGMA journal_mode = WAL;

			CREATE TABLE IF NOT EXISTS books (
				id TEXT PRIMARY KEY NOT NULL,
				user_id TEXT NOT NULL,
				google_id TEXT,
				title TEXT NOT NULL,
				subtitle TEXT,
				authors TEXT,
				publisher TEXT,
				published_date TEXT,
				description TEXT,
				isbn TEXT,
				page_count INTEGER,
				categories TEXT,
				cover_url TEXT,
				language TEXT,
				status TEXT NOT NULL,
				updated_at TEXT NOT NULL,
				deleted_at TEXT,
				synced INTEGER DEFAULT 0
			);

			CREATE TABLE IF NOT EXISTS friends (
				id TEXT PRIMARY KEY NOT NULL,
				username TEXT NOT NULL,
				email TEXT,
				avatar_url TEXT,
				updated_at TEXT NOT NULL
			);
		`);

		// Migratie: voegt deleted_at toe bij bestaande installaties die de kolom nog missen.
		const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(books)`);
		const hasDeletedAt = columns.some((col) => col.name === "deleted_at");
		if (!hasDeletedAt) {
			await db.execAsync(`ALTER TABLE books ADD COLUMN deleted_at TEXT;`);
		}

		// Een partiële unieke index: hetzelfde boek mag één keer per gebruiker, 
		// maar een zacht verwijderd boek mag opnieuw toegevoegd worden.
		await db.execAsync(`
			CREATE UNIQUE INDEX IF NOT EXISTS idx_books_user_google_unique
			ON books (user_id, google_id)
			WHERE google_id IS NOT NULL AND deleted_at IS NULL;
		`);
	} catch (error) {
		handleDbError("initDatabase", error, ERROR_MESSAGES.DATABASE.INIT_FAILED);
	}
}


// 3A. Maakt een nieuw boek aan (genereert een UUID en vereist een userId)
/**
 * Maakt een nieuw boek aan in de lokale SQLite-database voor de ingelogde gebruiker.
 * Controleert eerst of het boek (op basis van `googleId`) niet al actief in de collectie staat,
 * genereert een unieke UUID en huidige tijdstempel, en slaat het boek op met `synced = false`.
 *
 * @param {Omit<Book, "id" | "userId" | "updatedAt" | "synced">} bookInput - De boekgegevens zonder automatisch gegenereerde systeemvelden.
 * @param {string} userId - De unieke ID van de ingelogde gebruiker waaraan het boek wordt gekoppeld.
 * @returns {Promise<Book>} Een promise met het nieuw aangemaakte `Book`-object.
 * @throws {Error} Gooit `ERROR_MESSAGES.AUTH.NOT_LOGGED_IN` als `userId` ontbreekt, `ERROR_MESSAGES.BOOK.ALREADY_EXISTS` als het boek al in de collectie staat, of `ERROR_MESSAGES.BOOK.SAVE_FAILED` (via `handleDbError`) als het opslaan mislukt.
 */
export async function createBook(bookInput: Omit<Book, "id" | "userId" | "updatedAt" | "synced">, userId: string): Promise<Book> {
	if (!userId) {
		throw new Error(ERROR_MESSAGES.AUTH.NOT_LOGGED_IN);
	}

	try {
		const db = await getDatabase();

		if (bookInput.googleId) {
			const existing = await db.getFirstAsync<ExtendedBookRow>(
				`SELECT id FROM books 
				 WHERE user_id = ? AND google_id = ? AND deleted_at IS NULL`,
				[userId, bookInput.googleId],
			);
			if (existing) {
				throw new Error(ERROR_MESSAGES.BOOK.ALREADY_EXISTS);
			}
		}

		const newBook: Book = {
			...bookInput,
			id: Crypto.randomUUID(),
			userId,
			updatedAt: new Date().toISOString(),
			synced: false,
		};

		await insertBook(newBook);
		return newBook;
	} catch (error) {
		handleDbError("createBook", error, ERROR_MESSAGES.BOOK.SAVE_FAILED);
	}
}


// 3B. Schrijft een rij over als het id al bestaat. Wordt gebruikt bij de pull uit Supabase.
/**
 * Voegt een volledig `Book`-object toe aan de lokale SQLite-database of overschrijft een bestaande rij met hetzelfde ID (`INSERT OR REPLACE`).
 * Wordt voornamelijk gebruikt tijdens de synchronisatie om binnengehaalde boeken uit Supabase lokaal op te slaan.
 *
 * @param {Book} book - Het volledige boekobject inclusief ID, tijdstempel en synchronisatiestatus dat opgeslagen moet worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra het boek in SQLite is weggeschreven.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.ALREADY_EXISTS` bij een UNIQUE-constraintfout (bijv. een dubbele actieve `google_id`), of `ERROR_MESSAGES.BOOK.SAVE_FAILED` (via `handleDbError`) als het opslaan mislukt.
 */
export async function insertBook(book: Book): Promise<void> {
	try {
		const db = await getDatabase();

		// JSON => Auteurs en categorieën staan als JSON-tekst in één kolom.
		await db.runAsync(
			`INSERT OR REPLACE INTO books (
				id, user_id, google_id, title, subtitle, authors, publisher,
				published_date, description, isbn, page_count, categories,
				cover_url, language, status, updated_at, deleted_at, synced
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
			[
				book.id,
				book.userId,
				book.googleId ?? null,
				book.title,
				book.subtitle ?? null,
				JSON.stringify(book.authors ?? []),
				book.publisher ?? null,
				book.publishedDate ?? null,
				book.description ?? null,
				book.isbn ?? null,
				book.pageCount ?? null,
				book.categories ? JSON.stringify(book.categories) : null,
				book.coverUrl ?? null,
				book.language ?? null,
				book.status,
				book.updatedAt,
				book.synced ? 1 : 0,
			],
		);
	} catch (error) {
		handleDbError("insertBook", error, ERROR_MESSAGES.BOOK.SAVE_FAILED);
	}
}


// 4. Haalt alle actieve boeken op voor de ingelogde gebruiker
/**
 * Haalt alle actieve (niet-verwijderde) boeken op van een specifieke gebruiker uit de lokale SQLite-database,
 * gesorteerd op meest recent bijgewerkt (`updated_at DESC`).
 *
 * @param {string} userId - De unieke ID van de gebruiker waarvan de boekencollectie wordt opgehaald.
 * @returns {Promise<Book[]>} Een promise met de lijst van alle actieve boeken van de gebruiker.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.FETCH_FAILED` (via `handleDbError`) als het ophalen van de boeken mislukt.
 */
export async function getAllBooks(userId: string): Promise<Book[]> {
	try {
		const db = await getDatabase();
		const rows = await db.getAllAsync<ExtendedBookRow>(
			`SELECT * FROM books 
			 WHERE user_id = ? AND deleted_at IS NULL
			 ORDER BY updated_at DESC`,
			[userId],
		);
		return rows.map(mapRowToBook);
	} catch (error) {
		handleDbError("getAllBooks", error, ERROR_MESSAGES.BOOK.FETCH_FAILED);
	}
}


// 5. Lokale zoekfunctie op titel, auteur of ISBN
/**
 * Zoekt in de lokale SQLite-database naar actieve boeken van een gebruiker op basis van titel, auteur of ISBN-nummer,
 * met een optioneel filter op lees- of bezitsstatus.
 *
 * @param {string} userId - De unieke ID van de gebruiker in wiens collectie gezocht wordt.
 * @param {string} query - De zoekterm waarop gefilterd wordt (titel, auteur of ISBN).
 * @param {BookStatus} [status] - Optionele leesstatus (`'In bezit'`, `'Gelezen'` of `'Verlanglijst'`) om de resultaten verder te beperken.
 * @returns {Promise<Book[]>} Een promise met de lijst van overeenkomende boeken, gesorteerd op meest recent bijgewerkt.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.SEARCH_FAILED` (via `handleDbError`) als het zoeken in de collectie mislukt.
 */
export async function searchBooksLocal(userId: string, query: string, status?: BookStatus): Promise<Book[]> {
	try {
		const db = await getDatabase();
		const searchPattern = `%${query.trim()}%`;

		// LIKE ? => Parameters in plaats van tekst plakken: bescherming tegen SQL-injectie.
		if (status) {
			const rows = await db.getAllAsync<ExtendedBookRow>(
				`SELECT * FROM books 
				 WHERE user_id = ? AND deleted_at IS NULL AND status = ?
				   AND (title LIKE ? OR authors LIKE ? OR isbn LIKE ?)
				 ORDER BY updated_at DESC`,
				[userId, status, searchPattern, searchPattern, searchPattern],
			);
			return rows.map(mapRowToBook);
		}

		const rows = await db.getAllAsync<ExtendedBookRow>(
			`SELECT * FROM books 
			 WHERE user_id = ? AND deleted_at IS NULL
			   AND (title LIKE ? OR authors LIKE ? OR isbn LIKE ?)
			 ORDER BY updated_at DESC`,
			[userId, searchPattern, searchPattern, searchPattern],
		);
		return rows.map(mapRowToBook);
	} catch (error) {
		handleDbError("searchBooksLocal", error, ERROR_MESSAGES.BOOK.SEARCH_FAILED);
	}
}


// 6. Haalt één specifiek boek op via ID (voor collectie/[id].tsx)
/**
 * Haalt één specifiek, niet-verwijderd boek op uit de lokale SQLite-database op basis van het unieke boek-ID.
 *
 * @param {string} id - De unieke ID van het op te halen boek.
 * @returns {Promise<Book | null>} Een promise met het gevonden `Book`-object, of `null` als het boek niet bestaat of verwijderd is.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.NOT_FOUND` (via `handleDbError`) bij een databasefout (let op: als het boek simpelweg niet bestaat, wordt `null` geretourneerd en geen error gegooid).
 */
export async function getBookById(id: string): Promise<Book | null> {
	try {
		const db = await getDatabase();
		const row = await db.getFirstAsync<ExtendedBookRow>(`SELECT * FROM books WHERE id = ? AND deleted_at IS NULL`, [id]);
		return row ? mapRowToBook(row) : null;
	} catch (error) {
		handleDbError("getBookById", error, ERROR_MESSAGES.BOOK.NOT_FOUND);
	}
}


// 7. Werkt alleen de status van een boek bij ('In bezit' | 'Gelezen' | 'Verlanglijst')
/**
 * Werkt de lees- of bezitsstatus van een specifiek boek bij in de lokale SQLite-database,
 * vernieuwt het `updated_at`-tijdstip en markeert het boek als nog niet gesynchroniseerd (`synced = 0`).
 *
 * @param {string} id - De unieke ID van het boek waarvan de status wordt gewijzigd.
 * @param {BookStatus} status - De nieuwe status van het boek (`'In bezit'`, `'Gelezen'` of `'Verlanglijst'`).
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de status in de lokale database is bijgewerkt.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.UPDATE_STATUS_FAILED` (via `handleDbError`) als het bijwerken in de lokale SQLite-database mislukt.
 */
export async function updateBookStatus(id: string, status: BookStatus): Promise<void> {
	try {
		const db = await getDatabase();
		const now = new Date().toISOString();

		await db.runAsync(`UPDATE books SET status = ?, updated_at = ?, synced = 0 WHERE id = ?`, [status, now, id]);
	} catch (error) {
		handleDbError("updateBookStatus", error, ERROR_MESSAGES.BOOK.UPDATE_STATUS_FAILED);
	}
}


// 8A. Zacht verwijderen en een vlag voor "nog niet verstuurd", zodat verwijderingen ook gesynchroniseerd kunnen worden.
/**
 * Markeert een boek als verwijderd (soft-delete) in de lokale SQLite-database door `deleted_at` in te vullen,
 * en zet `synced = 0` zodat de verwijdering bij de volgende synchronisatie naar Supabase wordt doorgegeven.
 *
 * @param {string} id - De unieke ID van het boek dat zacht verwijderd moet worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de soft-delete is opgeslagen.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.DELETE_FAILED` (via `handleDbError`) als het verwijderen van het boek mislukt.
 */
export async function deleteBook(id: string): Promise<void> {
	try {
		const db = await getDatabase();
		const now = new Date().toISOString();

		await db.runAsync(`UPDATE books SET deleted_at = ?, updated_at = ?, synced = 0 WHERE id = ?`, [now, now, id]);
	} catch (error) {
		handleDbError("deleteBook", error, ERROR_MESSAGES.BOOK.DELETE_FAILED);
	}
}


// 8B. Verwijdert definitief uit SQLite (wordt aangeroepen nadat Supabase de verwijdering heeft verwerkt)
/**
 * Verwijdert een boek definitief (hard-delete) uit de lokale SQLite-database,
 * nadat de verwijdering succesvol met Supabase is gesynchroniseerd.
 * Logt eventuele databasefouten stil in de console via `handleDbError` zonder een exception te gooien.
 *
 * @param {string} id - De unieke ID van het boek dat definitief gewist moet worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de rij uit SQLite is verwijderd (of de fout is gelogd).
 */
export async function hardDeleteBook(id: string): Promise<void> {
	try {
		const db = await getDatabase();
		await db.runAsync(`DELETE FROM books WHERE id = ?`, [id]);
	} catch (error) {
		handleDbError("hardDeleteBook", error);
	}
}


// 9. Haalt alle boeken op die nog gesynchroniseerd moeten worden (inclusief soft-deletes)
/**
 * Haalt alle boeken van een specifieke gebruiker uit de lokale SQLite-database die nog niet zijn gesynchroniseerd (`synced = 0`),
 * inclusief boeken die gemarkeerd zijn als verwijderd (`deletedAt`).
 * Logt eventuele databasefouten stil in de console via `handleDbError` en geeft in dat geval een lege lijst terug.
 *
 * @param {string} userId - De unieke ID van de gebruiker waarvan de ongesynchroniseerde boeken worden opgehaald.
 * @returns {Promise<(Book & { deletedAt?: string | null })[]>} Een promise met een lijst van ongesynchroniseerde boeken (aangevuld met een optionele `deletedAt`-tijdstempel), of een lege array bij een databasefout.
 */
export async function getUnsyncedBooks(userId: string): Promise<(Book & { deletedAt?: string | null })[]> {
	try {
		const db = await getDatabase();
		const rows = await db.getAllAsync<ExtendedBookRow>(`SELECT * FROM books WHERE user_id = ? AND synced = 0`, [userId]);
		return rows.map((row) => ({
			...mapRowToBook(row),
			deletedAt: row.deleted_at,
		}));
	} catch (error) {
		handleDbError("getUnsyncedBooks", error);
		return [];
	}
}


// 10. Markeert een boek als gesynchroniseerd
/**
 * Werkt de synchronisatiestatus van een specifiek boek in de lokale SQLite-database bij naar gesynchroniseerd (`synced = 1`).
 * Logt eventuele databasefouten stil in de console via `handleDbError` zonder een exception te gooien.
 *
 * @param {string} id - De unieke ID van het boek dat als gesynchroniseerd gemarkeerd wordt.
 * @param {string} userId - De unieke ID van de gebruiker waaraan het boek gekoppeld is.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de status in de database is bijgewerkt (of de fout is gelogd).
 */
export async function markBookAsSynced(id: string, userId: string): Promise<void> {
	try {
		const db = await getDatabase();
		await db.runAsync(`UPDATE books SET synced = 1 WHERE id = ? AND user_id = ?`, [id, userId]);
	} catch (error) {
		handleDbError("markBookAsSynced", error);
	}
}


// 11. Verwijder alle lokale gegevens van een gebruiker (bij account verwijderen)
/**
 * Verwijdert binnen één databasetransactie alle lokale boeken en opgeslagen vrienden van een gebruiker uit SQLite
 * (bijvoorbeeld wanneer een account definitief wordt verwijderd).
 * Logt eventuele databasefouten stil in de console via `handleDbError` zonder een exception te gooien.
 *
 * @param {string} userId - De unieke ID van de gebruiker waarvan de lokale gegevens gewist moeten worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra alle lokale gegevens zijn verwijderd (of de fout is gelogd).
 */
export async function clearLocalUserData(userId: string): Promise<void> {
	try {
		const db = await getDatabase();
		// Groepeert schrijfacties zodat ze samen slagen of samen mislukken.
		await db.withTransactionAsync(async () => {
			await db.runAsync(`DELETE FROM books WHERE user_id = ?`, [userId]);
			await db.runAsync(`DELETE FROM friends`);
		});
	} catch (error) {
		handleDbError("clearLocalUserData", error);
	}
}
