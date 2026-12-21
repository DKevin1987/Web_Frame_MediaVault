import * as Print from "expo-print";
import { escapeHtml, formatBookForHtml } from "@/utils/format";
import type { Book } from "@/types/book";


/**
 * De CSS-stijlen die worden ingesloten in de gegenereerde HTML-documenten voor PDF-exports
 * (zowel voor de lijstweergave van de volledige collectie als voor de detailpagina van één boek).
 */
const PDF_STYLES = `
	body { font-family: Helvetica, Arial, sans-serif; padding: 28px; color: #1a1a1a; line-height: 1.5; }
	h1 { font-size: 22px; margin-bottom: 4px; }
	h2 { font-size: 16px; font-weight: normal; color: #555; margin-top: 0; margin-bottom: 16px; }
	p.subtitle { color: #555; margin-bottom: 20px; font-size: 14px; }
	table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }

	/* Lijst-tabel (collectie-export) */
	table.list-table th, table.list-table td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 13px; }
	table.list-table th { background-color: #1a1a1a; color: #fff; }
	table.list-table tr:nth-child(even) { background-color: #f9f9f9; }

	/* Detail-tabel (enkel boek) */
	table.detail-table td { padding: 8px 0; border-bottom: 1px solid #e0e0e0; font-size: 14px; }
	table.detail-table td.label { font-weight: bold; width: 160px; color: #333; }
	.badge { display: inline-block; padding: 4px 12px; background: #1a1a1a; color: #fff; border-radius: 12px; font-size: 12px; margin-bottom: 24px; }
	.desc-title { font-size: 16px; font-weight: bold; margin-bottom: 8px; }
	.desc { font-size: 14px; color: #333; white-space: pre-line; }
`;


/**
 * Omwikkelt de opgegeven HTML-inhoud met een volledig HTML5-document,
 * inclusief UTF-8 tekencodering en de ingebedde `PDF_STYLES`.
 *
 * @param {string} bodyContent - De HTML-markup die binnen de `<body>`-tag geplaatst moet worden.
 * @returns {string} Een complete, geldige HTML-string klaar voor PDF-conversie.
 */
function wrapHtmlDocument(bodyContent: string): string {
	return `
		<html>
			<head>
				<meta charset="utf-8" />
				<style>${PDF_STYLES}</style>
			</head>
			<body>${bodyContent}</body>
		</html>
	`;
}


// 1. Exporteer een volledige lijst boeken als PDF (voor Account -> Exporteren)
/**
 * Genereert een overzichtstabel van een lijst boeken in HTML-formaat
 * en opent het standaard afdruk- of PDF-exportvenster van het apparaat.
 *
 * @param {Book[]} books - De lijst met boeken die geëxporteerd moet worden.
 * @param {string} [title="MediaVault Boekencollectie"] - De hoofdtitel bovenaan het PDF-document.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra het afdruk- of exportdialoogvenster is afgehandeld.
 * @throws {Error} Gooit een fout vanuit `expo-print` als het genereren van de PDF of openen van het afdrukvenster mislukt.
 */

export async function exportBooksToPdf(
	books: Book[],
	title = "MediaVault Boekencollectie"
): Promise<void> {
	const rowsHtml = books
		.map((rawBook) => {
			const book = formatBookForHtml(rawBook);
			return `
				<tr>
					<td><strong>${book.title}</strong></td>
					<td>${book.authors}</td>
					<td>${rawBook.isbn ? book.isbn : "-"}</td>
					<td>${book.status}</td>
				</tr>`;
		})
		.join("");

	const html = wrapHtmlDocument(`
		<h1>${escapeHtml(title)}</h1>
		<p class="subtitle">Totaal aantal boeken: ${books.length}</p>
		<table class="list-table">
			<thead>
				<tr>
					<th>Titel</th>
					<th>Auteur(s)</th>
					<th>ISBN</th>
					<th>Status</th>
				</tr>
			</thead>
			<tbody>${rowsHtml}</tbody>
		</table>
	`);

	await Print.printAsync({ html });
}


// 2. Druk één specifiek boek af als PDF (voor Boekdetail -> Afdrukken)
/**
 * Genereert een uitgebreid detailoverzicht van één specifiek boek (inclusief metadata en beschrijving)
 * en opent het standaard afdruk- of PDF-exportvenster van het apparaat.
 *
 * @param {Book} rawBook - Het boekobject waarvan een PDF-overzicht gemaakt moet worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra het afdruk- of exportdialoogvenster is afgehandeld.
 * @throws {Error} Gooit een fout vanuit `expo-print` als het genereren van de PDF of openen van het afdrukvenster mislukt.
 */
export async function exportSingleBookToPdf(rawBook: Book): Promise<void> {
	const book = formatBookForHtml(rawBook);

	const html = wrapHtmlDocument(`
		<h1>${book.title}</h1>
		${book.subtitle ? `<h2>${book.subtitle}</h2>` : ""}
		<div class="badge">${book.status}</div>

		<table class="detail-table">
			<tr><td class="label">Auteur(s)</td><td>${book.authors}</td></tr>
			<tr><td class="label">Uitgever</td><td>${book.publisher}</td></tr>
			<tr><td class="label">Publicatiedatum</td><td>${book.publishedDate}</td></tr>
			<tr><td class="label">Aantal pagina's</td><td>${book.pageCount}</td></tr>
			<tr><td class="label">ISBN</td><td>${book.isbn}</td></tr>
			<tr><td class="label">Taal</td><td>${book.language}</td></tr>
			<tr><td class="label">Categorie</td><td>${book.categories}</td></tr>
		</table>

		${
			book.description
				? `<div class="desc-title">Beschrijving</div><div class="desc">${book.description}</div>`
				: ""
		}
	`);

	await Print.printAsync({ html });
}