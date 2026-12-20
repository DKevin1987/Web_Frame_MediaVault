import { useState, useMemo } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { useRouter } from "expo-router";
import ShortCuts from "@/components/navigation/shortCuts";
import ScreenTitle from "@/components/navigation/screenTitle";
import BookListItem from "@/components/books/bookListItem";
import Search from "@/components/common/searchBar";
import FilterTabs from "@/components/common/filterTabs";
import { useSettings } from "@/context/SettingsContext";
import { useLibrary } from "@/context/LibraryContext";
import { BookStatus } from "@/types/book";
import EmptyState from "@/components/common/emptyState";
import ErrorState from "@/components/common/errorState";
import LoadingState from "@/components/common/loadingState";

const FILTER_TABS: BookStatus[] = ["Verlanglijst", "In bezit", "Gelezen"];

export default function CollectionScreen() {
	const router = useRouter();
	const { theme, settings } = useSettings();
	const { books, loading, error, refreshBooks } = useLibrary();

	const [selectedTab, setSelectedTab] = useState<BookStatus>("In bezit");
	const [searchQuery, setSearchQuery] = useState<string>("");

	const visibleTabs = settings.showWishlist ? FILTER_TABS : FILTER_TABS.filter((tab) => tab !== "Verlanglijst");

	const filteredBooks = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();

		return books.filter((book) => {
			if (book.status !== selectedTab) return false;
			if (!query) return true;

			const matchesTitle = book.title.toLowerCase().includes(query);
			const matchesAuthor = book.authors.some((author) => author.toLowerCase().includes(query));
			const matchesIsbn = book.isbn?.toLowerCase().includes(query) ?? false;

			return matchesTitle || matchesAuthor || matchesIsbn;
		});
	}, [books, selectedTab, searchQuery]);

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitle activeScreen={"collectie"} />

			<Search onChangeText={setSearchQuery} onSearch={setSearchQuery} />

			<FilterTabs tabs={visibleTabs} selected={selectedTab} onSelect={setSelectedTab} />

			{loading ? (
				<LoadingState />
			) : error ? (
				<ErrorState message={`Fout bij ophalen: ${error}`} onRetry={refreshBooks} />
			) : (
				<FlatList
					data={filteredBooks}
					keyExtractor={(item) => item.id}
					renderItem={({ item }) => (
						<BookListItem book={item} onPress={() => router.push({ pathname: "/collectie/[id]", params: { id: item.id } })} />
					)}
					style={styles.mainScroll}
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					ListEmptyComponent={<EmptyState message={`Geen boeken gevonden in "${selectedTab}".`} />}
				/>
			)}

			<ShortCuts activeScreen={"collectie"} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "flex-start",
		justifyContent: "flex-start",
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
