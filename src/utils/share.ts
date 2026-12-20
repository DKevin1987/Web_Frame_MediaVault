import { Share } from "react-native";
import type { Book } from "@/types/book";

export const APP_SCHEME = "mediavault";

export type ParsedDeepLink =
	| { type: "wishlist"; userId: string }
	| { type: "unknown"; raw: string };

/**
 * 1. Bouw de exacte deep link URL voor een verlanglijst
 */
export function buildWishlistShareUrl(userId: string): string {
	return `${APP_SCHEME}://wishlist/${userId}`;
}

/**
 * 2. Deel de link naar je verlanglijst via het standaard deelmenu
 */
export async function shareWishlistLink(userId: string): Promise<void> {
	const url = buildWishlistShareUrl(userId);
	await Share.share({
		message: `Bekijk mijn boeken-verlanglijst in MediaVault: ${url}`,
		url,
	});
}

/**
 * 3. Deel een specifiek boek vanuit BookActions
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
 * 4. Lees een ontvangen deep link of gescande code uit
 * Ondersteunt o.a. "mediavault://wishlist/<userId>", "/wishlist/<userId>" of een losse UUID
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