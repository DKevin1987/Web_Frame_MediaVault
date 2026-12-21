import type { Book, BookListItemData, BookSQLiteRow } from "@/types/book";
import { parseJsonArray } from "./json";
import { VolumeInfo } from "@/types/GoogleBooksResponse";

/** Uitgebreid SQLite-rijtype voor een boek, inclusief een optionele verwijderdatum voor soft-deletes. */
export type ExtendedBookRow = BookSQLiteRow & {
	deleted_at?: string | null;
};

// 1. Van SQLite-rij -> schoon Book-object voor React
/**
 * Zet een ruwe databaseregel uit SQLite om naar een schoon `Book`-object voor gebruik in React.
 * Parst JSON-arrays (auteurs en categorieën) en zet `null`-waarden om naar `undefined`.
 *
 * @param {ExtendedBookRow} row - De databaseregel uit de lokale SQLite-tabel.
 * @returns {Book} Het geformatteerde boekobject voor de applicatie.
 */
export function mapRowToBook(row: ExtendedBookRow): Book {
	const categories = parseJsonArray(row.categories);

	return {
		id: row.id,
		userId: row.user_id,
		googleId: row.google_id ?? undefined,
		title: row.title,
		subtitle: row.subtitle ?? undefined,
		authors: parseJsonArray(row.authors),
		publisher: row.publisher ?? undefined,
		publishedDate: row.published_date ?? undefined,
		description: row.description ?? undefined,
		isbn: row.isbn ?? undefined,
		pageCount: row.page_count ?? undefined,
		categories: categories.length > 0 ? categories : undefined,
		coverUrl: row.cover_url ?? undefined,
		language: row.language ?? undefined,
		status: row.status,
		updatedAt: row.updated_at,
		synced: row.synced === 1,
	};
}

// 2. Van schoon Book-object -> Supabase-rij (voor upsert)
/**
 * Zet een `Book`-object uit de applicatie om naar het snake_case databasemodel van Supabase (voor upsert-acties).
 * Vult ontbrekende optionele velden aan met `null` of lege arrays.
 *
 * @param {Book & { deletedAt?: string | null }} book - Het boekobject inclusief eventuele soft-delete tijdstempel.
 * @param {string} userId - De unieke ID van de gebruiker waaraan het boek gekoppeld is.
 * @returns {{
 *   id: string;
 *   user_id: string;
 *   google_id: string | null;
 *   title: string;
 *   subtitle: string | null;
 *   authors: string[];
 *   publisher: string | null;
 *   published_date: string | null;
 *   description: string | null;
 *   isbn: string | null;
 *   page_count: number | null;
 *   categories: string[];
 *   cover_url: string | null;
 *   language: string | null;
 *   status: Book["status"];
 *   updated_at: string;
 *   deleted_at: string | null;
 * }} Het database-object klaar voor opslag in Supabase.
 */
export function mapBookToSupabase(
	book: Book & { deletedAt?: string | null },
	userId: string
) {
	return {
		id: book.id,
		user_id: userId,
		google_id: book.googleId ?? null,
		title: book.title,
		subtitle: book.subtitle ?? null,
		authors: book.authors ?? [],
		publisher: book.publisher ?? null,
		published_date: book.publishedDate ?? null,
		description: book.description ?? null,
		isbn: book.isbn ?? null,
		page_count: book.pageCount ?? null,
		categories: book.categories ?? [],
		cover_url: book.coverUrl ?? null,
		language: book.language ?? null,
		status: book.status,
		updated_at: book.updatedAt,
		deleted_at: book.deletedAt ?? null,
	};
}

// 3. Helper voor Google Books zoekresultaten
/**
 * Zet de volume-informatie van een Google Books API-zoekresultaat om naar een compact lijstitem.
 * Kiest automatisch de best beschikbare afbeeldings-URL voor de boekomslag.
 *
 * @param {VolumeInfo} info - Het `volumeInfo`-object uit de Google Books API-respons.
 * @returns {BookListItemData} De gestandaardiseerde boekgegevens voor weergave in een lijst.
 */
export function mapVolumeInfoToListItem(info: VolumeInfo): BookListItemData {
	return {
		title: info.title,
		authors: info.authors,
		publisher: info.publisher,
		coverUrl:
			info.imageLinks?.thumbnail ||
			info.imageLinks?.smallThumbnail ||
			info.imageLinks?.small,
	};
}

// 4. Helper voor lokale collectieboeken
/**
 * Zet een lokaal `Book`-object uit de collectie om naar een compact lijstitem, inclusief de leesstatus.
 *
 * @param {Book} book - Het volledige boekobject uit de lokale collectie.
 * @returns {BookListItemData} De gestandaardiseerde boekgegevens voor weergave in een lijst.
 */
export function mapBookToListItem(book: Book): BookListItemData {
	return {
		title: book.title,
		authors: book.authors,
		publisher: book.publisher,
		coverUrl: book.coverUrl,
		status: book.status,
	};
}