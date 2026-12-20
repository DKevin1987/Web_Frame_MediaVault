import BigButton from "@/components/buttons/bigButton";
import EmptyState from "@/components/common/emptyState";
import ErrorState from "@/components/common/errorState";
import LoadingState from "@/components/common/loadingState";
import { useBookSearch } from "@/context/BookSearchContext";
import { useSettings } from "@/context/SettingsContext";
import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import ScreenTitle from "../components/navigation/screenTitle";
import ShortCuts from "../components/navigation/shortCuts";
import AddBookButton from "../components/scan/addBookButton";
import Camera from "../components/scan/camera";

export default function ScanScreen() {
	const { searchBooks, loading, error, books, lastQuery } = useBookSearch();
	const { theme } = useSettings();

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitle activeScreen={"scan"} />

			<ScrollView
				showsVerticalScrollIndicator={false}
				style={styles.mainScroll}
				contentContainerStyle={styles.scrollContent}
				keyboardShouldPersistTaps="handled"
			>
				{/* 1. Zoeken via camera ("isbn") */}
				<Camera onScan={(isbn) => searchBooks(isbn, "isbn")} />

				{/* 2. Status & foutmeldingen */}
				{loading && <LoadingState fullScreen={false} />}
				{error && <ErrorState fullScreen={false} message={`Fout bij ophalen: ${error}`} />}

				{!loading && lastQuery !== "" && books.length === 0 && !error && (
					<EmptyState message={`Geen boeken gevonden in "${lastQuery}".`} />
				)}

				<BigButton text="Zoek op andere manier" variant="light" onPress={() => router.push("/search")} />

				<AddBookButton />
			</ScrollView>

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
	mainScroll: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		flexGrow: 1,
		justifyContent: "center",
		gap: 15,
		paddingVertical: 15,
	},
	emptyText: {
		fontSize: 14,
		textAlign: "center",
		marginVertical: 12,
	},
});
