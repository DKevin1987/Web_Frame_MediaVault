import EmptyState from "@/components/common/emptyState";
import ErrorState from "@/components/common/errorState";
import LoadingState from "@/components/common/loadingState";
import Search from "@/components/common/searchBar";
import ScreenTitle from "@/components/navigation/screenTitle";
import ShortCuts from "@/components/navigation/shortCuts";
import AddBookButton from "@/components/scan/addBookButton";
import { SearchField, useBookSearch } from "@/context/BookSearchContext";
import { useSettings } from "@/context/SettingsContext";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface FilterOption {
	label: string;
	value: SearchField;
}

const FILTER_OPTIONS: FilterOption[] = [
	{ label: "Alles", value: "all" },
	{ label: "Titel", value: "intitle" },
	{ label: "Auteur", value: "inauthor" },
	{ label: "Uitgever", value: "inpublisher" },
	{ label: "ISBN", value: "isbn" },
];

export default function SearchScreen() {
	const { searchBooks, loading, error, books, lastQuery } = useBookSearch();
	const { theme } = useSettings();
	const [selectedField, setSelectedField] = useState<SearchField>("all");

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitle activeScreen={"search"} />

			<View style={styles.content}>
				{/* 1. Filter-chips voor gericht zoeken */}
				<Text style={[styles.filterLabel, { color: theme.text }]}>Zoek op:</Text>
				<View style={styles.filterContainer}>
					{FILTER_OPTIONS.map((option) => {
						const isActive = selectedField === option.value;
						return (
							<Pressable
								key={option.value}
								style={[
									styles.filterChip,
									{
										borderColor: isActive ? theme.primaryButtonBg : theme.border,
										backgroundColor: isActive ? theme.primaryButtonBg : theme.secondaryButtonBg,
									},
								]}
								onPress={() => setSelectedField(option.value)}
							>
								<Text
									style={[
										styles.filterText,
										{
											color: isActive ? theme.primaryButtonText : theme.secondaryButtonText,
										},
									]}
								>
									{option.label}
								</Text>
							</Pressable>
						);
					})}
				</View>

				{/* 2. Bestaande Search-component */}
				<Search onSearch={(text) => searchBooks(text, selectedField)} />

				{/* 3. Status & foutmeldingen */}
				{loading && <LoadingState fullScreen={false} />}
				{error && <ErrorState fullScreen={false} message={`Fout bij ophalen: ${error}`} />}

				{!loading && lastQuery !== "" && books.length === 0 && !error && (
					<EmptyState message={`Geen boeken gevonden in "${lastQuery}".`} />
				)}

				<AddBookButton />
			</View>

			<ShortCuts activeScreen={"search"} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	content: {
		flex: 1,
		width: "100%",
		justifyContent: "center",
	},
	filterLabel: {
		fontSize: 14,
		fontWeight: "600",
		marginBottom: 8,
	},
	filterContainer: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 15,
		marginBottom: 16,
		justifyContent: "space-around",
	},
	filterChip: {
		paddingVertical: 6,
		paddingHorizontal: 14,
		borderWidth: 1.5,
		borderRadius: 20,
	},
	filterText: {
		fontSize: 13,
		fontWeight: "500",
	},
	emptyText: {
		fontSize: 14,
		textAlign: "center",
		marginVertical: 12,
	},
});
