import { ERROR_MESSAGES } from "@/constants/error-constants";
import { supabase } from "@/services/supabase/supabase";
import type { Book } from "@/types/book";
import type Friend from "@/types/friend";
import { FriendProfileRow, SupabaseBookRow, FriendshipQueryRow, FriendRequest } from "@/types/supabase";


/**
 * Haalt veilig een enkel profielobject uit een Supabase-relatie die als object, array of `null` kan worden teruggegeven.
 *
 * @param {FriendProfileRow | FriendProfileRow[] | null} relation - De ruwe profielrelatie uit de Supabase-query.
 * @returns {FriendProfileRow | null} Het geëxtraheerde profielobject, of `null` als dit ontbreekt.
 */
function extractProfile(relation: FriendProfileRow | FriendProfileRow[] | null): FriendProfileRow | null {
	if (!relation) return null;
	return Array.isArray(relation) ? (relation[0] ?? null) : relation;
}


/**
 * Zet een ruwe profielrij uit Supabase (snake_case) om naar het interne `Friend`-model voor de applicatie (camelCase).
 *
 * @param {FriendProfileRow} profile - De profielgegevens uit de database.
 * @returns {Friend} Het geformatteerde `Friend`-object.
 */
function mapProfileToFriend(profile: FriendProfileRow): Friend {
	return {
		id: profile.id,
		userName: profile.user_name,
		avatarId: profile.avatar_id ?? undefined,
		showWishlist: profile.show_wishlist,
		showStatistics: profile.show_statistics,
		showFriends: profile.show_friends,
		favorite: [],
	};
}


/**
 * Zet een boekrij uit Supabase (snake_case) om naar het interne `Book`-model van de applicatie (camelCase).
 * Vult ontbrekende optionele velden aan met `undefined` of een lege array en markeert het boek als gesynchroniseerd.
 *
 * @param {SupabaseBookRow} row - De ruwe boekrij uit de Supabase-database.
 * @returns {Book} Het geformatteerde `Book`-object voor gebruik in de app.
 */
function mapSupabaseRowToBook(row: SupabaseBookRow): Book {
	return {
		id: row.id,
		userId: row.user_id,
		googleId: row.google_id ?? undefined,
		title: row.title,
		subtitle: row.subtitle ?? undefined,
		authors: row.authors ?? [],
		publisher: row.publisher ?? undefined,
		publishedDate: row.published_date ?? undefined,
		description: row.description ?? undefined,
		isbn: row.isbn ?? undefined,
		pageCount: row.page_count ?? undefined,
		categories: row.categories ?? undefined,
		coverUrl: row.cover_url ?? undefined,
		language: row.language ?? undefined,
		status: row.status,
		updatedAt: row.updated_at,
		synced: true,
	};
}


// 1. Haal alle geaccepteerde vrienden op
/**
 * Haalt alle geaccepteerde vrienden van de ingelogde gebruiker op uit Supabase.
 * Controleert per vriendschap of de huidige gebruiker de verzender of ontvanger was en geeft het profiel van de vriend terug.
 *
 * @param {string} currentUserId - De unieke ID van de ingelogde gebruiker.
 * @returns {Promise<Friend[]>} Een promise met de lijst van geaccepteerde vrienden.
 * @throws {Error} Gooit een `Error` met de Supabase-foutmelding als het ophalen van de vriendenlijst mislukt.
 */
export async function fetchFriends(currentUserId: string): Promise<Friend[]> {
	const { data, error } = await supabase
		.from("friendships")
		.select(
			`
			id,
			user_id,
			friend_id,
			status,
			sender:profiles!friendships_user_id_fkey (
				id, user_name, avatar_id, show_wishlist, show_statistics, show_friends
			),
			receiver:profiles!friendships_friend_id_fkey (
				id, user_name, avatar_id, show_wishlist, show_statistics, show_friends
			)
		`,
		)
		.eq("status", "accepted")
		.or(`user_id.eq.${currentUserId},friend_id.eq.${currentUserId}`);

	if (error) {
		throw new Error(error.message);
	}

	if (!data) return [];

	const rows = data as FriendshipQueryRow[];

	return rows
		.map((row): Friend | null => {
			const rawProfile = row.user_id === currentUserId ? row.receiver : row.sender;
			const friendProfile = extractProfile(rawProfile);
			return friendProfile ? mapProfileToFriend(friendProfile) : null;
		})
		.filter((friend): friend is Friend => friend !== null);
}


// 2. Haal inkomende vriendschapsverzoeken op
/**
 * Haalt alle openstaande (nog niet geaccepteerde) vriendschapsverzoeken op uit Supabase
 * die gericht zijn aan de ingelogde gebruiker, inclusief de profielgegevens van de verzender.
 *
 * @param {string} currentUserId - De unieke ID van de ingelogde gebruiker.
 * @returns {Promise<FriendRequest[]>} Een promise met een lijst van inkomende vriendschapsverzoeken.
 * @throws {Error} Gooit een `Error` met de Supabase-foutmelding als het ophalen van de vriendschapsverzoeken mislukt.
 */
export async function fetchIncomingRequests(currentUserId: string): Promise<FriendRequest[]> {
	const { data, error } = await supabase
		.from("friendships")
		.select(
			`
			id,
			user_id,
			friend_id,
			status,
			sender:profiles!friendships_user_id_fkey (
				id, user_name, avatar_id, show_wishlist, show_statistics, show_friends
			)
		`,
		)
		.eq("status", "pending")
		.eq("friend_id", currentUserId);

	if (error) {
		throw new Error(error.message);
	}

	if (!data) return [];

	return (data as FriendshipQueryRow[])
		.map((row): FriendRequest | null => {
			const senderProfile = extractProfile(row.sender);
			if (!senderProfile) return null;
			return {
				friendshipId: row.id,
				sender: mapProfileToFriend(senderProfile),
			};
		})
		.filter((req): req is FriendRequest => req !== null);
}


// 3. Zoek gebruikers op gebruikersnaam (voor addFriend.tsx)
/**
 * Zoekt naar gebruikersprofielen in Supabase op basis van een (gedeeltelijke) gebruikersnaam,
 * waarbij de ingelogde gebruiker zelf wordt uitgesloten en maximaal 20 resultaten worden teruggegeven.
 *
 * @param {string} query - De ingevoerde zoekterm voor de gebruikersnaam.
 * @param {string} currentUserId - De unieke ID van de huidige gebruiker (wordt uitgesloten van de zoekresultaten).
 * @returns {Promise<Friend[]>} Een promise met een lijst van gevonden gebruikersprofielen als `Friend`-objecten.
 * @throws {Error} Gooit een `Error` met de Supabase-foutmelding als het zoeken naar gebruikersprofielen mislukt.
 */
export async function searchProfiles(query: string, currentUserId: string): Promise<Friend[]> {
	const cleaned = query.trim();
	if (!cleaned) return [];

	const { data, error } = await supabase
		.from("profiles")
		.select("id, user_name, avatar_id, show_wishlist, show_statistics, show_friends")
		.ilike("user_name", `%${cleaned}%`)
		.neq("id", currentUserId)
		.limit(20);

	if (error) {
		throw new Error(error.message);
	}

	if (!data) return [];
	return (data as FriendProfileRow[]).map(mapProfileToFriend);
}


// 4. Stuur een vriendschapsverzoek
/**
 * Verstuurt een nieuw vriendschapsverzoek met de status `'pending'` naar een andere gebruiker in Supabase.
 * Geeft een specifieke foutmelding terug als het verzoek of de vriendschap al bestaat.
 *
 * @param {string} currentUserId - De unieke ID van de gebruiker die het verzoek verstuurt.
 * @param {string} targetUserId - De unieke ID van de gebruiker die het verzoek ontvangt.
 * @returns {Promise<string | null>} Een foutmelding als het versturen mislukt, of `null` wanneer het verzoek succesvol is aangemaakt.
 */
export async function sendFriendRequest(currentUserId: string, targetUserId: string): Promise<string | null> {
	const { error } = await supabase.from("friendships").insert({
		user_id: currentUserId,
		friend_id: targetUserId,
		status: "pending",
	});

	if (error) {
		if (error.code === "23505") return ERROR_MESSAGES.FRIENDS.ALREADY_EXISTS;
		return error.message;
	}
	return null;
}


// 5. Accepteer of weiger een verzoek
/**
 * Verwerkt een inkomend vriendschapsverzoek door de status bij te werken naar `'accepted'`
 * of door het verzoek volledig uit de database te verwijderen bij weigering.
 *
 * @param {string} friendshipId - De unieke ID van het vriendschapsrecord in Supabase.
 * @param {boolean} accept - `true` om het verzoek te accepteren, `false` om het te weigeren en te verwijderen.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de wijziging in de database is doorgevoerd.
 * @throws {Error} Gooit een `Error` met de Supabase-foutmelding als het bijwerken of verwijderen van het verzoek mislukt.
 */
export async function respondToFriendRequest(friendshipId: string, accept: boolean): Promise<void> {
	const { error } = accept
		? await supabase.from("friendships").update({ status: "accepted" }).eq("id", friendshipId)
		: await supabase.from("friendships").delete().eq("id", friendshipId);

	if (error) {
		throw new Error(error.message);
	}
}


// 6. Haal de boeken van een vriend op (RLS controleert privacy!)
/**
 * Haalt alle niet-verwijderde boeken van een specifieke vriend op uit Supabase,
 * gesorteerd op meest recent bijgewerkt. De Row Level Security (RLS) van Supabase
 * bepaalt automatisch welke boeken zichtbaar zijn op basis van de privacy-instellingen van de vriend.
 *
 * @param {string} friendId - De unieke ID van de vriend waarvan de boeken worden opgehaald.
 * @returns {Promise<Book[]>} Een promise met de lijst van boeken van de vriend.
 * @throws {Error} Gooit een `Error` met de Supabase-foutmelding als het ophalen van de boeken mislukt.
 */
export async function fetchFriendBooks(friendId: string): Promise<Book[]> {
	const { data, error } = await supabase
		.from("books")
		.select("*")
		.eq("user_id", friendId)
		.is("deleted_at", null)
		.order("updated_at", { ascending: false });

	if (error) {
		throw new Error(error.message);
	}

	if (!data) return [];
	return (data as SupabaseBookRow[]).map(mapSupabaseRowToBook);
}


// 7. Haal uitsluitend de openbare verlanglijst van een vriend op
/**
 * Haalt uitsluitend de niet-verwijderde boeken met de status `'Verlanglijst'` van een specifieke vriend op uit Supabase,
 * gesorteerd op meest recent bijgewerkt (bijvoorbeeld voor het bekijken van een gedeelde verlanglijst-link).
 *
 * @param {string} friendId - De unieke ID van de vriend waarvan de verlanglijst wordt opgehaald.
 * @returns {Promise<Book[]>} Een promise met de lijst van boeken op de verlanglijst van de vriend.
 * @throws {Error} Gooit een `Error` met de Supabase-foutmelding als het ophalen van de verlanglijst mislukt.
 */
export async function fetchFriendWishlist(friendId: string): Promise<Book[]> {
	const { data, error } = await supabase
		.from("books")
		.select("*")
		.eq("user_id", friendId)
		.eq("status", "Verlanglijst")
		.is("deleted_at", null)
		.order("updated_at", { ascending: false });

	if (error) {
		throw new Error(error.message);
	}

	if (!data) return [];
	return (data as SupabaseBookRow[]).map(mapSupabaseRowToBook);
}
