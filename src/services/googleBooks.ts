export type SearchField = "all" | "intitle" | "inauthor" | "inpublisher" | "isbn";

export const GOOGLE_BOOKS_PAGE_SIZE = 40;

export function buildGoogleQuery(query: string, field: SearchField = "all"): string {
	const cleaned = query.trim();
	if (field === "all") return cleaned;
	return `${field}:${cleaned}`;
}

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