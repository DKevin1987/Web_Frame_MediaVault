import { createBook } from "@/database/sqlite";
import type { Book, BookStatus } from "@/types/book";
import type { GoogleBookVolume } from "@/types/GoogleBooksResponse";
import { extractIsbn, formatCoverUrl } from "@/utils/format";

export async function addGoogleBookToCollection(
	selectedBook: GoogleBookVolume,
	status: BookStatus,
	userId: string
): Promise<Book> {
	const info = selectedBook.volumeInfo;
	const isbn = extractIsbn(info.industryIdentifiers);
	const coverUrl = formatCoverUrl(
		info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail
	);

	return await createBook(
		{
			googleId: selectedBook.id,
			title: info.title,
			subtitle: info.subtitle,
			authors: info.authors ?? [],
			publisher: info.publisher,
			publishedDate: info.publishedDate,
			description: info.description,
			isbn,
			pageCount: info.pageCount,
			categories: info.categories,
			coverUrl,
			language: info.language,
			status,
		},
		userId
	);
}