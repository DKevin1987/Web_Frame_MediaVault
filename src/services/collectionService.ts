import { createBook } from "@/database/sqlite";
import type { Book, BookStatus } from "@/types/book";
import type { GoogleBookVolume } from "@/types/GoogleBooksResponse";
import { extractIsbn, formatCoverUrl } from "@/utils/format";


/**
 * Zet een boekvolume uit de Google Books API om naar het interne boekformaat en slaat het op in de lokale SQLite-collectie van de gebruiker.
 * Extraheert hierbij automatisch het ISBN-nummer en formatteert de URL van de boekomslag naar HTTPS.
 *
 * @param {GoogleBookVolume} selectedBook - Het geselecteerde boekvolume uit de Google Books zoekresultaten.
 * @param {BookStatus} status - De gewenste lees- of bezitsstatus waarmee het boek wordt toegevoegd.
 * @param {string} userId - De unieke ID van de gebruiker aan wie het boek wordt gekoppeld.
 * @returns {Promise<Book>} Een promise met het nieuw aangemaakte en opgeslagen `Book`-object.
 * @throws {Error} Gooit `ERROR_MESSAGES.AUTH.NOT_LOGGED_IN` als `userId` ontbreekt, `ERROR_MESSAGES.BOOK.ALREADY_EXISTS` als het boek al in de collectie staat, of `ERROR_MESSAGES.BOOK.SAVE_FAILED` (via `createBook`) als het opslaan in SQLite mislukt.
 */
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