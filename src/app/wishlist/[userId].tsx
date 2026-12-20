import BookListItem from "@/components/books/bookListItem";
import EmptyState from "@/components/common/emptyState";
import ErrorState from "@/components/common/errorState";
import LoadingState from "@/components/common/loadingState";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import { useLibrary } from "@/context/LibraryContext";
import { useSettings } from "@/context/SettingsContext";
import { fetchFriendWishlist } from "@/services/supabase/friendService";
import type { Book } from "@/types/book";
import { getErrorMessage } from "@/utils/error";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";

export default function FriendWishlistScreen() {
	const { userId } = useLocalSearchParams<{ userId: string }>();
	const { theme } = useSettings();
	const { session } = useAuth();
	const { promptAddBookToWishlist } = useLibrary();

	const [wishlist, setWishlist] = useState<Book[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);

	const loadWishlist = useCallback(async () => {
		if (!userId) {
			setLoading(false);
			return;
		}

		setLoading(true);
		setError(null);

		try {
			const books = await fetchFriendWishlist(userId);
			setWishlist(books);
		} catch (err: unknown) {
			setError(getErrorMessage(err, ERROR_MESSAGES.BOOK.FETCH_FAILED));
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		loadWishlist();
	}, [loadWishlist]);

	// Tikken op een boek opent de bevestiging om het aan je eigen verlanglijst toe te voegen
	const handleBookPress = (book: Book) => {
		const currentUserId = session?.user.id;
		if (!currentUserId || currentUserId === userId) return;
		promptAddBookToWishlist(book);
	};

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />

			{loading ? (
				<LoadingState />
			) : error ? (
				<ErrorState message={error} onRetry={loadWishlist} />
			) : (
				<FlatList
					data={wishlist}
					keyExtractor={(item) => item.id}
					renderItem={({ item }) => <BookListItem book={item} onPress={() => handleBookPress(item)} />}
					style={styles.list}
					contentContainerStyle={styles.listContent}
					showsVerticalScrollIndicator={false}
					ListEmptyComponent={<EmptyState message="Geen openbare boeken gevonden op deze verlanglijst." fullScreen />}
				/>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	list: {
		flex: 1,
		width: "100%",
	},
	listContent: {
		paddingTop: 12,
		paddingBottom: 30,
	},
});
