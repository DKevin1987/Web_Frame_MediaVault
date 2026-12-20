import BookListItem from "@/components/books/bookListItem";
import EmptyState from "@/components/common/emptyState";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import { useBookSearch } from "@/context/BookSearchContext";
import { useSettings } from "@/context/SettingsContext";
import { mapVolumeInfoToListItem } from "@/utils/bookMapper";
import { FlatList, StyleSheet, View } from "react-native";

export default function SearchResult() {
	const { theme } = useSettings();
	const { books, selectBook } = useBookSearch();

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />

			<FlatList
				data={books}
				keyExtractor={(item) => item.id}
				renderItem={({ item }) => <BookListItem book={mapVolumeInfoToListItem(item.volumeInfo)} onPress={() => selectBook(item)} />}
				style={styles.mainScroll}
				contentContainerStyle={styles.scrollContent}
				showsVerticalScrollIndicator={false}
				ListEmptyComponent={<EmptyState message="Geen zoekresultaten gevonden." />}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	mainScroll: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		gap: 10,
		width: "100%",
		paddingBottom: 30,
	},
});
