import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import {
	fetchFriends,
	fetchIncomingRequests,
	respondToFriendRequest,
	sendFriendRequest,
	type FriendRequest,
} from "@/services/supabase/friendService";
import type Friend from "@/types/friend";
import { getErrorMessage } from "@/utils/error";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Alert } from "react-native";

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

export function FriendsProvider({ children }: { children: ReactNode }) {
	const { session } = useAuth();
	const userId = session?.user.id;

	const [friends, setFriends] = useState<Friend[]>([]);
	const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
	const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);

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

	const selectFriend = useCallback((friend: Friend) => {
		setSelectedFriend(friend);
	}, []);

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

export function useFriends() {
	const context = useContext(FriendsContext);
	if (!context) {
		throw new Error(ERROR_MESSAGES.FRIENDS.CONTEXT_MISSING);
	}
	return context;
}
