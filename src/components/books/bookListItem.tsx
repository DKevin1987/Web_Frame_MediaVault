import React from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { formatCoverUrl } from "@/utils/format";
import type { BookListItemData } from "@/types/book";

/** De props voor de `BookListItem`-component. */
interface BookListItemProps {
	/** De gestandaardiseerde boekgegevens die in de lijstrij worden weergegeven. */
	book: BookListItemData;
	/** Callback die wordt aangeroepen wanneer de gebruiker op het boekitem drukt. */
	onPress: () => void;
}

/**
 * Klikbare lijstrijcomponent voor het weergeven van een boek in de collectie of zoekresultaten.
 * Toont de beveiligde boekomslag (of een `"Geen cover"`-placeholder) samen met de titel, auteur(s) en uitgever.
 *
 * @param {BookListItemProps} props - De component-props.
 * @param {BookListItemData} props.book - De weer te geven boekgegevens.
 * @param {() => void} props.onPress - Handler bij het indrukken van het boekitem.
 * @returns {React.JSX.Element} Een klikbare boekkaart met omslag en metadata.
 */
function BookListItemComponent({ book, onPress }: BookListItemProps) {
	const { theme } = useSettings();
	const secureImageUrl = formatCoverUrl(book.coverUrl);

	return (
		<Pressable
			style={[styles.collectieContainer, { borderColor: theme.border }]}
			onPress={onPress}
		>
			<View
				style={[
					styles.collectieCover,
					{
						backgroundColor: theme.surface,
						borderColor: theme.border,
					},
				]}
			>
				{secureImageUrl ? (
					<Image source={{ uri: secureImageUrl }} style={styles.coverImage} resizeMode="cover" />
				) : (
					<Text style={[styles.coverLabelText, { color: theme.textSecondary }]}>
						Geen cover
					</Text>
				)}
			</View>

			<View style={styles.collectieTextContainer}>
				<Text style={[styles.metaLabel, { color: theme.text }]}>Titel:</Text>
				<Text style={[styles.searchText, { color: theme.textSecondary }]}>{book.title}</Text>

				<Text style={[styles.metaLabel, { color: theme.text }]}>Auteur:</Text>
				{book.authors && book.authors.length > 0 ? (
					book.authors.map((author, index) => (
						<Text key={index} style={[styles.searchText, { color: theme.textSecondary }]}>
							{author}
						</Text>
					))
				) : (
					<Text style={[styles.searchText, { color: theme.textSecondary }]}>Onbekend</Text>
				)}

				<Text style={[styles.metaLabel, { color: theme.text }]}>Publisher:</Text>
				<Text style={[styles.searchText, { color: theme.textSecondary }]}>
					{book.publisher ?? "Onbekend"}
				</Text>
			</View>
		</Pressable>
	);
}

const BookListItem = React.memo(BookListItemComponent);
export default BookListItem;

const styles = StyleSheet.create({
	collectieContainer: {
		width: "100%",
		flexDirection: "row",
		gap: 16,
		borderBottomWidth: 1.5,
		paddingBottom: 10,
		marginBottom: 12,
	},
	collectieCover: {
		width: 90,
		height: 140,
		borderWidth: 2,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
	},
	coverImage: {
		width: "100%",
		height: "100%",
	},
	coverLabelText: {
		fontSize: 12,
		textAlign: "center",
	},
	collectieTextContainer: {
		flex: 1,
		flexDirection: "column",
		gap: 2,
	},
	metaLabel: {
		fontSize: 18,
		fontWeight: "600",
		marginTop: 2,
	},
	searchText: {
		fontSize: 14,
		marginBottom: 4,
	},
});