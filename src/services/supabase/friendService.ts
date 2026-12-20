import { ERROR_MESSAGES } from "@/constants/error-constants";
import { supabase } from "@/services/supabase/supabase";
import type { Book, BookStatus } from "@/types/book";
import type Friend from "@/types/friend";

interface FriendProfileRow {
	id: string;
	user_name: string;
	avatar_id: string | null;
	show_wishlist: boolean;
	show_statistics: boolean;
	show_friends: boolean;
}

interface FriendshipQueryRow {
	id: string;
	user_id: string;
	friend_id: string;
	status: "pending" | "accepted";
	sender: FriendProfileRow | FriendProfileRow[] | null;
	receiver: FriendProfileRow | FriendProfileRow[] | null;
}

interface SupabaseBookRow {
	id: string;
	user_id: string;
	google_id: string | null;
	title: string;
	subtitle: string | null;
	authors: string[] | null;
	publisher: string | null;
	published_date: string | null;
	description: string | null;
	isbn: string | null;
	page_count: number | null;
	categories: string[] | null;
	cover_url: string | null;
	language: string | null;
	status: BookStatus;
	updated_at: string;
}

export interface FriendRequest {
	friendshipId: string;
	sender: Friend;
}

function extractProfile(relation: FriendProfileRow | FriendProfileRow[] | null): FriendProfileRow | null {
	if (!relation) return null;
	return Array.isArray(relation) ? (relation[0] ?? null) : relation;
}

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
export async function respondToFriendRequest(friendshipId: string, accept: boolean): Promise<void> {
	const { error } = accept
		? await supabase.from("friendships").update({ status: "accepted" }).eq("id", friendshipId)
		: await supabase.from("friendships").delete().eq("id", friendshipId);

	if (error) {
		throw new Error(error.message);
	}
}

// 6. Haal de boeken van een vriend op (RLS controleert privacy!)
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
