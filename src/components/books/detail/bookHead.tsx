import { View, Text, Image, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { formatCoverUrl } from "@/utils/format";

/** De props voor de `BookHead`-component. */
interface BookHeadProps {
	/** De hoofdtitel van het boek (valt terug op `"Onbekende titel"`). */
	title?: string;
	/** De optionele ondertitel van het boek. */
	subtitle?: string;
	/** De lijst met auteurs van het boek (valt terug op `"Onbekende auteur"`). */
	authors?: string[];
	/** De optionele afbeeldings-URL van de boekomslag (wordt automatisch omgezet naar HTTPS). */
	coverUrl?: string | null;
}

/**
 * Kopcomponent voor een boekdetailpagina die de boekomslag (of een `"Geen cover"`-placeholder)
 * links weergeeft en de titel, optionele ondertitel en auteur(s) rechts daarvan toont.
 *
 * @param {BookHeadProps} props - De component-props met de basisgegevens van het boek.
 * @param {string} [props.title] - De titel van het boek.
 * @param {string} [props.subtitle] - De ondertitel van het boek.
 * @param {string[]} [props.authors] - De lijst met auteurs.
 * @param {string | null} [props.coverUrl] - De URL van de boekomslag.
 * @returns {React.JSX.Element} Een rij met de boekomslag en de belangrijkste titelgegevens.
 */
export default function BookHead({ title, subtitle, authors, coverUrl }: BookHeadProps) {
	const { theme } = useSettings();

	const secureImageUrl = formatCoverUrl(coverUrl);

	const displayTitle = title ?? "Onbekende titel";
	const displayAuthors =
		authors && authors.length > 0 ? authors.join(", ") : "Onbekende auteur";

	return (
		<View style={styles.topSection}>
			<View
				style={[
					styles.coverBox,
					{
						backgroundColor: theme.surface,
						borderColor: theme.border,
					},
				]}
			>
				{secureImageUrl ? (
					<Image
						source={{ uri: secureImageUrl }}
						style={styles.coverImage}
						resizeMode="cover"
					/>
				) : (
					<Text style={[styles.coverText, { color: theme.textSecondary }]}>
						Geen cover
					</Text>
				)}
			</View>

			<View style={styles.mainMeta}>
				<Text style={[styles.itemTitle, { color: theme.text }]}>{displayTitle}</Text>
				{subtitle ? (
					<Text style={[styles.itemSubtitle, { color: theme.textSecondary }]}>
						{subtitle}
					</Text>
				) : null}
				<Text style={[styles.itemAuthor, { color: theme.textSecondary }]}>
					{displayAuthors}
				</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	topSection: {
		flexDirection: "row",
		gap: 20,
		marginBottom: 20,
		alignItems: "flex-start",
		marginTop: 10,
	},
	coverBox: {
		width: 110,
		height: 160,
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
	coverText: {
		fontSize: 13,
		textAlign: "center",
	},
	mainMeta: {
		flex: 1,
		gap: 4,
	},
	itemTitle: {
		fontSize: 16,
		fontWeight: "700",
	},
	itemSubtitle: {
		fontSize: 13,
	},
	itemAuthor: {
		fontSize: 13,
		marginTop: 4,
	},
});