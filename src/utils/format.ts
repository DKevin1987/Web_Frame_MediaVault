import { Book, FormattedBookHtml, IndustryIdentifier } from "@/types/book";


export function extractIsbn(identifiers?: IndustryIdentifier[]): string | undefined {
	if (!identifiers) return undefined;

	return (
		identifiers.find((id) => id.type === "ISBN_13")?.identifier ||
		identifiers.find((id) => id.type === "ISBN_10")?.identifier
	);
}

export function formatCoverUrl(url?: string | null): string | undefined {
	if (!url) return undefined;
	return url.replace("http://", "https://");
}

export function escapeHtml(text: string): string {
	return text
		// Vervangt &, <, > en " door entiteiten, zodat een boektitel 
		// de PDF-HTML niet kan breken. & komt eerst, anders vervang je de & van &lt; opnieuw.
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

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
