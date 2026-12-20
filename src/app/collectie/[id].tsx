import EmptyState from "@/components/common/emptyState";
import LoadingState from "@/components/common/loadingState";
import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useLibrary } from "@/context/LibraryContext";
import { useSettings } from "@/context/SettingsContext";
import type { Book, BookStatus } from "@/types/book";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import BookBadge from "../../components/books/bookBadge";
import BookActions from "../../components/books/detail/bookActions";
import BookDescription from "../../components/books/detail/bookDescription";
import BookHead from "../../components/books/detail/bookHead";
import BookInfo from "../../components/books/detail/bookInfo";
import ScreenTitleWithBack from "../../components/navigation/screenTitleWithBack";

export default function CollectieBookDetail() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const { theme } = useSettings();
	const { books, loading: libraryLoading, changeBookStatus, confirmAndRemoveBook, fetchBookById } = useLibrary();

	const contextBook = books.find((item) => item.id === id) ?? null;
	const [fallbackBook, setFallbackBook] = useState<Book | null>(null);
	const [fetchingSingle, setFetchingSingle] = useState<boolean>(false);

	useEffect(() => {
		if (!id || contextBook || libraryLoading) return;

		let isMounted = true;
		setFetchingSingle(true);

		fetchBookById(id)
			.then((found) => {
				if (isMounted) setFallbackBook(found);
			})
			.finally(() => {
				if (isMounted) setFetchingSingle(false);
			});

		return () => {
			isMounted = false;
		};
	}, [id, contextBook, libraryLoading, fetchBookById]);

	const book = contextBook ?? fallbackBook;

	const handleStatusChange = async (newStatus: BookStatus) => {
		if (!book || book.status === newStatus) return;
		await changeBookStatus(book.id, newStatus);
	};

	if (libraryLoading || fetchingSingle) {
		return <LoadingState />;
	}

	if (!book) {
		return (
			<View style={[styles.container, { backgroundColor: theme.background }]}>
				<ScreenTitleWithBack />
				<EmptyState message={ERROR_MESSAGES.BOOK.NOT_FOUND} fullScreen />
			</View>
		);
	}

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />

			<ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
				<BookHead title={book.title} subtitle={book.subtitle} authors={book.authors} coverUrl={book.coverUrl} />

				<BookBadge selectedStatus={book.status} onSelectStatus={handleStatusChange} />

				<BookInfo
					publisher={book.publisher}
					publishedDate={book.publishedDate}
					pageCount={book.pageCount}
					isbn={book.isbn}
					language={book.language}
					categories={book.categories}
				/>

				<BookDescription description={book.description} />
			</ScrollView>

			<BookActions book={book} onDelete={() => confirmAndRemoveBook(book)} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
	},
	scrollView: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		paddingHorizontal: 24,
		paddingBottom: 30,
	},
});
