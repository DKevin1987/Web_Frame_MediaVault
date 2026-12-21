import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import { fetchFriends, fetchIncomingRequests, respondToFriendRequest, sendFriendRequest } from "@/services/supabase/friendService";

import type Friend from "@/types/friend";
import { FriendRequest } from "@/types/supabase";
import { getErrorMessage } from "@/utils/error";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Alert } from "react-native";

/** De vorm van de waarde die via de `FriendsContext` beschikbaar wordt gesteld aan onderliggende componenten. */
interface FriendsContextType {
	friends: Friend[];
	incomingRequests: FriendRequest[];
	selectedFriend: Friend | null;
	loading: boolean;
	error: string | null;
	refreshFriends: () => Promise<void>;
	selectFriend: (friend: Friend) => void;
	addFriend: (targetUserId: string) => Promise<string | null>;
	handleRequest: (friendshipId: string, accept: boolean) => Promise<void>;
}

const FriendsContext = createContext<FriendsContextType | undefined>(undefined);


/**
 * React Context Provider die de vriendenlijst, inkomende vriendschapsverzoeken
 * en de geselecteerde vriend van de ingelogde gebruiker beheert.
 * Haalt vriendschapsgegevens op uit Supabase en biedt functies voor het versturen,
 * accepteren of weigeren van verzoeken met optimistische UI-updates.
 *
 * @param {{ children: ReactNode }} props - De component-props met de onderliggende React-elementen.
 * @param {ReactNode} props.children - De child-componenten die toegang krijgen tot de vriendencontext.
 * @returns {React.JSX.Element} De `FriendsContext.Provider` met de vriendenlijst, verzoeken, laadstatussen en beheerfuncties.
 */
export function FriendsProvider({ children }: { children: ReactNode }) {
	const { session } = useAuth();
	const userId = session?.user.id;

	const [friends, setFriends] = useState<Friend[]>([]);
	const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
	const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);

	/**
	 * Haalt de geaccepteerde vriendenlijst en openstaande vriendschapsverzoeken van de ingelogde gebruiker opnieuw op uit Supabase.
	 * Slaat eventuele ophaalfouten op in `error`.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de vrienden en verzoeken zijn ververst.
	 */
	const refreshFriends = useCallback(async () => {
		if (!userId) {
			setFriends([]);
			setIncomingRequests([]);
			setError(null);
			return;
		}

		setLoading(true);
		setError(null);
		try {
			const [friendsList, requestsList] = await Promise.all([fetchFriends(userId), fetchIncomingRequests(userId)]);
			setFriends(friendsList);
			setIncomingRequests(requestsList);
		} catch (err: unknown) {
			setError(getErrorMessage(err, ERROR_MESSAGES.FRIENDS.FETCH_FAILED));
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		refreshFriends();
	}, [refreshFriends]);

	/**
	 * Stelt een specifieke vriend in als actief geselecteerde vriend (bijv. voor weergave op het profielscherm).
	 *
	 * @param {Friend} friend - Het vriendobject dat geselecteerd moet worden.
	 */
	const selectFriend = useCallback((friend: Friend) => {
		setSelectedFriend(friend);
	}, []);

	/**
	 * Verstuurt een vriendschapsverzoek naar een andere gebruiker en ververst bij succes de vriendenlijst.
	 *
	 * @param {string} targetUserId - De unieke ID van de gebruiker aan wie het verzoek wordt gestuurd.
	 * @returns {Promise<string | null>} Een foutmelding als het versturen mislukt, of `null` wanneer het verzoek is verstuurd.
	 */
	const addFriend = useCallback(
		async (targetUserId: string): Promise<string | null> => {
			if (!userId) return ERROR_MESSAGES.AUTH.NOT_LOGGED_IN;

			try {
				const sendError = await sendFriendRequest(userId, targetUserId);
				if (!sendError) {
					await refreshFriends();
				}
				return sendError;
			} catch (err: unknown) {
				return getErrorMessage(err, ERROR_MESSAGES.FRIENDS.REQUEST_FAILED);
			}
		},
		[userId, refreshFriends],
	);

	/**
	 * Accepteert of weigert een inkomend vriendschapsverzoek met een optimistische UI-update.
	 * Zet het verzoek terug in de lijst en toont een foutmelding via `Alert.alert` als de verwerking mislukt.
	 *
	 * @param {string} friendshipId - De unieke ID van het vriendschapsrecord in Supabase.
	 * @param {boolean} accept - `true` om het verzoek te accepteren, `false` om het te weigeren.
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra het verzoek is verwerkt.
	 */
	const handleRequest = useCallback(
		async (friendshipId: string, accept: boolean) => {
			const previousRequests = incomingRequests;

			// Optimistisch uit de lijst halen
			setIncomingRequests((prev) => prev.filter((req) => req.friendshipId !== friendshipId));

			try {
				await respondToFriendRequest(friendshipId, accept);
				await refreshFriends();
			} catch (err: unknown) {
				// Bij fout de verzoeken weer terugzetten
				setIncomingRequests(previousRequests);
				Alert.alert("Fout", getErrorMessage(err, ERROR_MESSAGES.FRIENDS.RESPOND_FAILED));
			}
		},
		[incomingRequests, refreshFriends],
	);

	const value = useMemo(
		() => ({
			friends,
			incomingRequests,
			selectedFriend,
			loading,
			error,
			refreshFriends,
			selectFriend,
			addFriend,
			handleRequest,
		}),
		[friends, incomingRequests, selectedFriend, loading, error, refreshFriends, selectFriend, addFriend, handleRequest],
	);

	return <FriendsContext.Provider value={value}>{children}</FriendsContext.Provider>;
}


/**
 * Custom React hook om toegang te krijgen tot de `FriendsContext` (vriendenlijst, verzoeken en beheeracties).
 * Gooit een foutmelding als deze hook buiten een `FriendsProvider` wordt aangeroepen.
 *
 * @returns {FriendsContextType} De contextwaarde met de vriendenlijst, inkomende verzoeken, geselecteerde vriend en hulpfuncties.
 * @throws {Error} Gooit `ERROR_MESSAGES.FRIENDS.CONTEXT_MISSING` als de hook buiten een `FriendsProvider` wordt gebruikt.
 */
export function useFriends() {
	const context = useContext(FriendsContext);
	if (!context) {
		throw new Error(ERROR_MESSAGES.FRIENDS.CONTEXT_MISSING);
	}
	return context;
}
