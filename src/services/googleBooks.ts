/**
 * De mogelijke zoekvelden waarmee een zoekopdracht in de Google Books API gefilterd kan worden
 * (algemeen, op titel, auteur, uitgever of ISBN).
 */
export type SearchField = "all" | "intitle" | "inauthor" | "inpublisher" | "isbn";

/**
 * Het maximale aantal zoekresultaten dat per pagina wordt opgehaald bij de Google Books API.
 */
export const GOOGLE_BOOKS_PAGE_SIZE = 40;

/**
 * Formatteert de zoekterm voor de Google Books API door optioneel een specifiek zoekveld (zoals `intitle:` of `isbn:`) toe te voegen.
 *
 * @param {string} query - De ruwe zoekterm die de gebruiker heeft ingevoerd.
 * @param {SearchField} [field="all"] - Het specifieke veld waarop gezocht moet worden (standaard `"all"`).
 * @returns {string} De opgeschoonde en geformatteerde zoekquery voor de API.
 */
export function buildGoogleQuery(query: string, field: SearchField = "all"): string {
	const cleaned = query.trim();
	if (field === "all") return cleaned;
	return `${field}:${cleaned}`;
}

/**
 * Stelt de volledige aanvraag-URL samen voor het ophalen van boeken via de Google Books API (`/volumes`),
 * inclusief zoekfilter, paginering en API-sleutel.
 *
 * @param {string} query - De zoekterm die de gebruiker heeft ingevoerd.
 * @param {SearchField} [field="all"] - Het veld waarop gezocht moet worden (standaard `"all"`).
 * @param {number} [startIndex=0] - De startindex voor paginering van de zoekresultaten (standaard `0`).
 * @returns {string} De volledige, URL-gecodeerde endpoint-URL voor de Google Books API.
 */
export function buildVolumesUrl(
	query: string,
	field: SearchField = "all",
	startIndex: number = 0
): string {
	const apiKey = process.env.EXPO_PUBLIC_GOOGLE_API_BOOK_KEY?.trim();
	const formattedQuery = buildGoogleQuery(query, field);

	const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(formattedQuery)}&startIndex=${startIndex}&maxResults=${GOOGLE_BOOKS_PAGE_SIZE}&key=${apiKey}`;
	return url;
}