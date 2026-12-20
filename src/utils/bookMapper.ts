import type { Book, BookListItemData, BookSQLiteRow } from "@/types/book";
import { parseJsonArray } from "./json";
import { VolumeInfo } from "@/types/GoogleBooksResponse";

export type ExtendedBookRow = BookSQLiteRow & {
	deleted_at?: string | null;
};

// 1. Van SQLite-rij -> schoon Book-object voor React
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
export function mapBookToListItem(book: Book): BookListItemData {
	return {
		title: book.title,
		authors: book.authors,
		publisher: book.publisher,
		coverUrl: book.coverUrl,
		status: book.status,
	};
}