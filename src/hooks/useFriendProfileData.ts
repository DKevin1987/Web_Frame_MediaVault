import { fetchFriendBooks, fetchFriends } from "@/services/supabase/friendService";
import type { Book } from "@/types/book";
import type Friend from "@/types/friend";
import { useEffect, useMemo, useState } from "react";


/**
 * Custom React hook die de profielgegevens van een bevriende gebruiker ophaalt en verwerkt.
 * Haalt tegelijkertijd de boeken van de vriend en (indien toegestaan via de privacy-instellingen) de vriendenlijst op,
 * en berekent vervolgens de boekaantallen per status en de gefilterde verlanglijst.
 *
 * @param {Friend | null} friend - Het vriendobject waarvan de gegevens geladen moeten worden, of `null` als er geen vriend geselecteerd is.
 * @returns {{
 *   friendsOfFriend: Friend[];
 *   wishlistBooks: Book[];
 *   counts: {
 *     read: number;
 *     owned: number;
 *     wishlist: number;
 *   };
 *   loading: boolean;
 * }} Een object met de vriendenlijst van de vriend (`friendsOfFriend`), de boeken op de verlanglijst (`wishlistBooks`), de tellingen per leesstatus (`counts`) en de laadstatus (`loading`).
 */
export function useFriendProfileData(friend: Friend | null) {
	const [friendBooks, setFriendBooks] = useState<Book[]>([]);
	const [friendsOfFriend, setFriendsOfFriend] = useState<Friend[]>([]);
	const [loading, setLoading] = useState<boolean>(true);

	useEffect(() => {
		if (!friend?.id) {
			setLoading(false);
			return;
		}

		let isMounted = true;
		setLoading(true);

		Promise.all([fetchFriendBooks(friend.id), friend.showFriends ? fetchFriends(friend.id) : Promise.resolve([])])
			.then(([booksData, friendsData]) => {
				if (!isMounted) return;
				setFriendBooks(booksData);
				setFriendsOfFriend(friendsData);
			})
			.finally(() => {
				if (isMounted) setLoading(false);
			});

		return () => {
			isMounted = false;
		};
	}, [friend?.id, friend?.showFriends]);

	const counts = useMemo(
		() => ({
			read: friendBooks.filter((b) => b.status === "Gelezen").length,
			owned: friendBooks.filter((b) => b.status === "In bezit").length,
			wishlist: friendBooks.filter((b) => b.status === "Verlanglijst").length,
		}),
		[friendBooks],
	);

	const wishlistBooks = useMemo(() => friendBooks.filter((b) => b.status === "Verlanglijst"), [friendBooks]);

	return {
		friendsOfFriend,
		wishlistBooks,
		counts,
		loading,
	};
}
