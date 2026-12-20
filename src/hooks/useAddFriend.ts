import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import { useFriends } from "@/context/FriendsContext";
import { searchProfiles } from "@/services/supabase/friendService";
import type Friend from "@/types/friend";
import { getErrorMessage } from "@/utils/error";
import { parseSharedLink } from "@/utils/share";
import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";

export function useAddFriend() {
	const { session } = useAuth();
	const { friends, addFriend } = useFriends();

	const [friendQuery, setFriendQuery] = useState<string>("");
	const [results, setResults] = useState<Friend[]>([]);
	const [searching, setSearching] = useState<boolean>(false);
	const [hasSearched, setHasSearched] = useState<boolean>(false);
	const [sendingToId, setSendingToId] = useState<string | null>(null);

	const currentUserId = session?.user.id;

	const existingFriendIds = useMemo(() => new Set(friends.map((f) => f.id)), [friends]);

	const handleSearch = useCallback(
		async (rawQuery: string) => {
			const query = rawQuery.trim();
			if (!query || !currentUserId) return;

			setFriendQuery(query);
			setSearching(true);
			setHasSearched(true);
			try {
				const foundUsers = await searchProfiles(query, currentUserId);
				setResults(foundUsers);
			} catch (err: unknown) {
				Alert.alert("Fout", getErrorMessage(err, ERROR_MESSAGES.FRIENDS.SEARCH_FAILED));
			} finally {
				setSearching(false);
			}
		},
		[currentUserId],
	);

	const handleSendRequest = useCallback(
		async (targetUser: Friend) => {
			if (sendingToId) return;

			setSendingToId(targetUser.id);
			const error = await addFriend(targetUser.id);
			setSendingToId(null);

			if (error) {
				Alert.alert("Let op", error);
				return;
			}

			Alert.alert("Verzoek verstuurd!", `Je hebt een vriendschapsverzoek gestuurd naar ${targetUser.userName}.`);
		},
		[sendingToId, addFriend],
	);

	const handleScanCode = useCallback(
		async (scannedCode: string) => {
			const parsed = parseSharedLink(scannedCode);

			if (parsed.type !== "wishlist") {
				Alert.alert("Let op", ERROR_MESSAGES.FRIENDS.INVALID_QR);
				return;
			}

			if (parsed.userId === currentUserId) {
				Alert.alert("Let op", ERROR_MESSAGES.FRIENDS.SELF_ADD);
				return;
			}

			const error = await addFriend(parsed.userId);
			if (error) {
				Alert.alert("Let op", error);
			} else {
				Alert.alert("Verzoek verstuurd!", "Vriendschapsverzoek verstuurd via scan.");
			}
		},
		[currentUserId, addFriend],
	);

	return {
		friendQuery,
		results,
		searching,
		hasSearched,
		sendingToId,
		existingFriendIds,
		handleSearch,
		handleSendRequest,
		handleScanCode,
	};
}
