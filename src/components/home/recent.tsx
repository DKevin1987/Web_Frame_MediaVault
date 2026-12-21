import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import { Book } from "@/types/book";
import { formatCoverUrl } from "@/utils/format";

/** De props voor de `Recent`-component. */
interface RecentProps {
	/** De lijst met recent toegevoegde boeken (maximaal de eerste 3 worden getoond, standaard `[]`). */
	books?: Book[];
}

/**
 * Overzichtscomponent op het startscherm die altijd drie boekomslagvakjes toont voor recent toegevoegde boeken.
 * Vult ontbrekende posities aan met lege placeholders en navigeert bij klikken op een boek naar de bijbehorende detailpagina (`/collectie/[id]`).
 *
 * @param {RecentProps} props - De component-props.
 * @param {Book[]} [props.books=[]] - De lijst met recent toegevoegde boeken.
 * @returns {React.JSX.Element} Een sectie met drie klikbare boekomslagvakjes of placeholders.
 */
export default function Recent({ books = [] }: RecentProps) {
	const router = useRouter();
	const { theme } = useSettings();

	// Toon altijd 3 vakjes (gevuld met recente boeken of placeholders)
	const slots = [0, 1, 2].map((index) => books[index] ?? null);

	return (
		<View style={styles.recent}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Recent toegevoegd</Text>

			<View style={styles.recentImageContainer}>
				{slots.map((book, index) => {
					const secureCover = formatCoverUrl(book?.coverUrl);

					return (
						<Pressable
							key={book?.id ?? `placeholder-${index}`}
							style={[
								styles.recentImagePlaceholder,
								{
									borderColor: theme.border,
									backgroundColor: theme.surface,
								},
							]}
							onPress={() => {
								if (book) {
									router.push({ pathname: "/collectie/[id]", params: { id: book.id } });
								}
							}}
							disabled={!book}
						>
							{secureCover ? (
								<Image
									source={{ uri: secureCover }}
									style={styles.coverImage}
									resizeMode="cover"
								/>
							) : (
								<Text style={[styles.placeholderText, { color: theme.textSecondary }]}>
									{book ? book.title : "Cover"}
								</Text>
							)}
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	sectionTitle: {
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 12,
	},
	recent: {
		width: "100%",
	},
	recentImageContainer: {
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},
	recentImagePlaceholder: {
		flex: 1,
		aspectRatio: 0.7,
		marginHorizontal: 6,
		borderWidth: 1.5,
		borderRadius: 6,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		padding: 4,
	},
	coverImage: {
		width: "100%",
		height: "100%",
	},
	placeholderText: {
		fontSize: 12,
		textAlign: "center",
	},
});