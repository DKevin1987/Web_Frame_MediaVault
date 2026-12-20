import BookListItem from "@/components/books/bookListItem";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import ShortCuts from "@/components/navigation/shortCuts";
import { useBookSearch } from "@/context/BookSearchContext";
import { useSettings } from "@/context/SettingsContext";
import { GoogleBookVolume } from "@/types/GoogleBooksResponse";
import { mapVolumeInfoToListItem } from "@/utils/bookMapper";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";

export default function SearchList() {
	const { books, totalItems, lastQuery, selectBook, loadMoreBooks, loadingMore, hasMore } = useBookSearch();
	const { theme } = useSettings();

	const renderBookItem = ({ item }: { item: GoogleBookVolume }) => (
		<BookListItem book={mapVolumeInfoToListItem(item.volumeInfo)} onPress={() => selectBook(item)} />
	);

	const renderFooter = () => {
		if (loadingMore) {
			return <ActivityIndicator size="small" color={theme.text} style={styles.footerLoader} />;
		}
		if (!hasMore && books.length > 0) {
			return <Text style={[styles.endText, { color: theme.textSecondary }]}>Geen verdere resultaten</Text>;
		}
		return null;
	};

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />

			{lastQuery !== "" && (
				<Text style={[styles.subtitle, { color: theme.textSecondary }]}>
					{totalItems} resultaten voor: "{lastQuery}"
				</Text>
			)}

			<FlatList
				data={books}
				keyExtractor={(item, index) => `${item.id}-${index}`}
				renderItem={renderBookItem}
				showsVerticalScrollIndicator={false}
				style={styles.mainScroll}
				contentContainerStyle={styles.scrollContent}
				onEndReached={loadMoreBooks}
				onEndReachedThreshold={0.2}
				ListFooterComponent={renderFooter}
				ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.textSecondary }]}>Geen boeken om weer te geven.</Text>}
			/>

			<ShortCuts activeScreen={"scan"} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	subtitle: {
		fontSize: 14,
		marginTop: 8,
		marginBottom: 4,
	},
	mainScroll: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		paddingTop: 10,
		paddingBottom: 30,
	},
	emptyText: {
		fontSize: 14,
		textAlign: "center",
		marginVertical: 20,
	},
	footerLoader: {
		marginVertical: 16,
	},
	endText: {
		fontSize: 13,
		textAlign: "center",
		marginVertical: 16,
	},
});
