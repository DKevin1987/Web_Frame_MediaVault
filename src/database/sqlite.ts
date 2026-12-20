import { ERROR_MESSAGES } from "@/constants/error-constants";
import { Book, BookStatus } from "@/types/book";
import { ExtendedBookRow, mapRowToBook } from "@/utils/bookMapper";
import * as Crypto from "expo-crypto";
import * as SQLite from "expo-sqlite";
import { handleDbError } from "./dbError";

let dbInstance: SQLite.SQLiteDatabase | null = null;

// 1. Opent de database (zelfde verbinding hergebruikt)
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
	if (!dbInstance) {
		dbInstance = await SQLite.openDatabaseAsync("mediavault.db");
	}
	return dbInstance;
}

// 2. Initialiseert de tabellen en de unieke index bij het opstarten van de app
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
export async function hardDeleteBook(id: string): Promise<void> {
	try {
		const db = await getDatabase();
		await db.runAsync(`DELETE FROM books WHERE id = ?`, [id]);
	} catch (error) {
		handleDbError("hardDeleteBook", error);
	}
}

// 9. Haalt alle boeken op die nog gesynchroniseerd moeten worden (inclusief soft-deletes)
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
export async function markBookAsSynced(id: string, userId: string): Promise<void> {
	try {
		const db = await getDatabase();
		await db.runAsync(`UPDATE books SET synced = 1 WHERE id = ? AND user_id = ?`, [id, userId]);
	} catch (error) {
		handleDbError("markBookAsSynced", error);
	}
}

// 11. Verwijder alle lokale gegevens van een gebruiker (bij account verwijderen)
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
