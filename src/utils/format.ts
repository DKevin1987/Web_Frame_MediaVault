import { Book, FormattedBookHtml, IndustryIdentifier } from "@/types/book";


/**
 * Haalt het ISBN-nummer uit een lijst met boek-identificaties.
 * Geeft voorrang aan een ISBN-13 en valt terug op een ISBN-10 als die ontbreekt.
 *
 * @param {IndustryIdentifier[]} [identifiers] - De optionele lijst met identificatienummers van het boek.
 * @returns {string | undefined} Het gevonden ISBN-nummer, of `undefined` als er geen geldig ISBN is gevonden.
 */
export function extractIsbn(identifiers?: IndustryIdentifier[]): string | undefined {
	if (!identifiers) return undefined;

	return (
		identifiers.find((id) => id.type === "ISBN_13")?.identifier ||
		identifiers.find((id) => id.type === "ISBN_10")?.identifier
	);
}


/**
 * Formatteert de URL van een boekomslag door onveilige 'http://'-links om te zetten naar 'https://'.
 *
 * @param {string | null} [url] - De oorspronkelijke afbeeldings-URL van de boekomslag.
 * @returns {string | undefined} De beveiligde HTTPS-URL, of `undefined` als er geen URL is opgegeven.
 */
export function formatCoverUrl(url?: string | null): string | undefined {
	if (!url) return undefined;
	return url.replace("http://", "https://");
}


/**
 * Zet speciale HTML-tekens (&, <, >, ") om naar veilige HTML-entiteiten.
 * Voorkomt dat tekstvelden (zoals boektitels) de opmaak van gegenereerde HTML of PDF's breken.
 *
 * @param {string} text - De ruwe tekst die veilig gemaakt moet worden voor HTML.
 * @returns {string} De tekst waarin speciale tekens zijn vervangen door HTML-entiteiten.
 */
export function escapeHtml(text: string): string {
	return text
		// Vervangt &, <, > en " door entiteiten, zodat een boektitel 
		// de PDF-HTML niet kan breken. & komt eerst, anders vervang je de & van &lt; opnieuw.
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}


/**
 * Zet alle eigenschappen van een boekobject om naar veilige, geformatteerde tekst voor gebruik in HTML (bijv. voor PDF-export).
 * Vult ontbrekende gegevens automatisch aan met standaardwaarden zoals "Onbekend" of "-".
 *
 * @param {Book} book - Het boekobject waarvan de gegevens geformatteerd moeten worden.
 * @returns {FormattedBookHtml} Een nieuw object met HTML-veilige strings voor alle boekvelden.
 */
export function formatBookForHtml(book: Book): FormattedBookHtml {
	const rawAuthors = book.authors.length > 0 ? book.authors.join(", ") : "Onbekend";
	const rawCategories =
		book.categories && book.categories.length > 0 ? book.categories.join(", ") : "-";

	return {
		title: escapeHtml(book.title),
		subtitle: book.subtitle ? escapeHtml(book.subtitle) : undefined,
		authors: escapeHtml(rawAuthors),
		publisher: escapeHtml(book.publisher ?? "Onbekend"),
		publishedDate: escapeHtml(book.publishedDate ?? "Onbekend"),
		pageCount: book.pageCount ? String(book.pageCount) : "Onbekend",
		isbn: escapeHtml(book.isbn ?? "Onbekend"),
		language: escapeHtml(book.language?.toUpperCase() ?? "Onbekend"),
		categories: escapeHtml(rawCategories),
		status: escapeHtml(book.status),
		description: book.description ? escapeHtml(book.description) : undefined,
	};
}
