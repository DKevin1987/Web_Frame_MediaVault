import BookBadge from "@/components/books/bookBadge";
import BookDescription from "@/components/books/detail/bookDescription";
import BookHead from "@/components/books/detail/bookHead";
import BookInfo from "@/components/books/detail/bookInfo";
import BigButton from "@/components/buttons/bigButton";
import EmptyState from "@/components/common/emptyState";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useBookSearch } from "@/context/BookSearchContext";
import { useSettings } from "@/context/SettingsContext";
import { useAddToCollection } from "@/hooks/useAddToCollection";
import { BookStatus } from "@/types/book";
import { extractIsbn } from "@/utils/format";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";

export default function SearchDetail() {
	const { selectedBook } = useBookSearch();
	const { theme, screenWidth } = useSettings();
	const [status, setStatus] = useState<BookStatus>("In bezit");
	const { addToCollection, isAdding } = useAddToCollection();

	if (!selectedBook) {
		return (
			<View style={[styles.container, { backgroundColor: theme.background }]}>
				<ScreenTitleWithBack />
				<EmptyState message={ERROR_MESSAGES.BOOK.NOT_SELECTED} fullScreen />
			</View>
		);
	}

	const info = selectedBook.volumeInfo;
	const isbn = extractIsbn(info.industryIdentifiers);

	const onAddPress = async () => {
		if (isAdding) return;
		const result = await addToCollection(selectedBook, status);
		Alert.alert(result.success ? "Toegevoegd!" : "Let op", result.message);
	};

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />

			<ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
				<BookHead
					title={info.title}
					subtitle={info.subtitle}
					authors={info.authors}
					coverUrl={info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail}
				/>

				<BookBadge selectedStatus={status} onSelectStatus={setStatus} />

				<BookInfo
					publisher={info.publisher}
					publishedDate={info.publishedDate}
					pageCount={info.pageCount}
					isbn={isbn}
					language={info.language}
					categories={info.categories}
				/>

				<BookDescription description={info.description} />
			</ScrollView>

			<View
				style={[
					styles.bottomBar,
					{
						width: screenWidth,
						maxWidth: screenWidth,
						backgroundColor: theme.background,
						borderColor: theme.border,
					},
				]}
			>
				<BigButton text={isAdding ? "Opslaan..." : "+ Toevoegen aan collectie"} variant="dark" onPress={onAddPress} />
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	scrollView: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		paddingBottom: 30,
	},
	bottomBar: {
		marginLeft: -24,
		paddingHorizontal: 24,
		paddingVertical: 14,
		borderTopWidth: 1.5,
	},
});
