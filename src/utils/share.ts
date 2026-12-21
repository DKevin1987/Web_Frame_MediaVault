import { Share } from "react-native";
import type { Book } from "@/types/book";

/** Het URL-schema dat gebruikt wordt voor deep links binnen de MediaVault-app. */
export const APP_SCHEME = "mediavault";

/**
 * Het resultaat van het uitlezen van een gedeelde link of gescande code.
 * Geeft aan of het een geldige verlanglijst-link betreft of een onbekende invoer.
 */
export type ParsedDeepLink =
	| { type: "wishlist"; userId: string }
	| { type: "unknown"; raw: string };

/**
 * 1. Bouw de exacte deep link URL voor een verlanglijst.
 *
 * @param {string} userId - De unieke gebruikers-ID van de eigenaar van de verlanglijst.
 * @returns {string} De volledige deep link URL (bijv. "mediavault://wishlist/123").
 */
export function buildWishlistShareUrl(userId: string): string {
	return `${APP_SCHEME}://wishlist/${userId}`;
}

/**
 * 2. Deel de link naar je verlanglijst via het standaard deelmenu van het apparaat.
 *
 * @param {string} userId - De unieke gebruikers-ID waarvan de verlanglijst gedeeld wordt.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra het deelmenu is geopend of gesloten.
 * @throws {Error} Gooit een fout vanuit React Native's `Share`-API als het openen van het deelmenu mislukt.
 */
export async function shareWishlistLink(userId: string): Promise<void> {
	const url = buildWishlistShareUrl(userId);
	await Share.share({
		message: `Bekijk mijn boeken-verlanglijst in MediaVault: ${url}`,
		url,
	});
}

/**
 * 3. Deel de gegevens van een specifiek boek (titel, auteurs, ISBN en status) vanuit BookActions.
 *
 * @param {Book} book - Het boekobject met de details die gedeeld moeten worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra het deelmenu is afgehandeld.
 * @throws {Error} Gooit een fout vanuit React Native's `Share`-API als het openen van het deelmenu mislukt.
 */
export async function shareBook(book: Book): Promise<void> {
	const authorsText =
		book.authors.length > 0 ? ` door ${book.authors.join(", ")}` : "";
	const isbnText = book.isbn ? ` (ISBN: ${book.isbn})` : "";

	await Share.share({
		message: `Bekijk "${book.title}"${authorsText}${isbnText} [${book.status}] in MediaVault!`,
	});
}

/**
 * 4. Lees een ontvangen deep link of gescande code uit en herleid hieruit de gebruikers-ID.
 * Ondersteunt volledige links ("mediavault://wishlist/<userId>"), paden ("/wishlist/<userId>") of losse UUID's.
 *
 * @param {string} rawInput - De ruwe tekstinvoer vanuit een link of klembord.
 * @returns {ParsedDeepLink} Een object met het herkende type ('wishlist' met userId, of 'unknown' met de opgeschoonde invoer).
 */
export function parseSharedLink(rawInput: string): ParsedDeepLink {
	const cleaned = rawInput.trim();

	// Check op volledige deep link of pad (bijv. mediavault://wishlist/1234-5678)
	// Haalt het gebruikers-id uit mediavault://wishlist/<id>. De haakjes vormen een capture group.
	const wishlistMatch = cleaned.match(/wishlist\/([a-zA-Z0-9-]+)/i);
	if (wishlistMatch?.[1]) {
		return { type: "wishlist", userId: wishlistMatch[1] };
	}

	// Check of het een losse UUID is (bijv. direct gekopieerde gebruikers-ID)
	const uuidMatch = cleaned.match(
		/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
	);
	if (uuidMatch) {
		return { type: "wishlist", userId: cleaned };
	}

	return { type: "unknown", raw: cleaned };
}