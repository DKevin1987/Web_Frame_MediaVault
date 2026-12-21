import { BookStatus } from "./book";
import Friend from "./friend";

/**
 * Databasestructuur van een gebruikersprofiel zoals deze uit de Supabase-tabel `profiles` wordt opgehaald.
 * Bevat de publieke profielgegevens en privacy-instellingen van een vriend.
 *
 */
export interface FriendProfileRow {
    id: string;
    user_name: string;
    avatar_id: string | null;
    show_wishlist: boolean;
    show_statistics: boolean;
    show_friends: boolean;
}


/**
 * Databasestructuur van een vriendschapsrelatie uit Supabase, inclusief de gekoppelde profielen
 * van zowel de verzender (`sender`) als de ontvanger (`receiver`).
 *
 */
export interface FriendshipQueryRow {
    id: string;
    user_id: string;
    friend_id: string;
    status: "pending" | "accepted";
    sender: FriendProfileRow | FriendProfileRow[] | null;
    receiver: FriendProfileRow | FriendProfileRow[] | null;
}


/**
 * Databasestructuur van een boekrij zoals deze uit de Supabase-tabel `books` wordt opgehaald.
 * Gebruikt snake_case kolomnamen die overeenkomen met de databasekolommen.
 *
 */
export interface SupabaseBookRow {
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


/**
 * Vertegenwoordigt een inkomend of uitgaand vriendschapsverzoek.
 */
export interface FriendRequest {
    /** De unieke ID van de vriendschapsrelatie. */
    friendshipId: string;

    /** De gebruiker die het verzoek heeft verstuurd. */
    sender: Friend;
}