import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `BookDescription`-component. */
interface BookDescriptionProps {
	/** De ruwe boekbeschrijving (mag HTML-tags bevatten; valt terug op een standaardmelding als deze ontbreekt). */
	description?: string;
}

/**
 * Detailsectiecomponent die de samenvatting of beschrijving van een boek weergeeft.
 * Verwijdert eventuele HTML-tags (zoals `<p>` en `<br>`) en overtollige witruimte uit de tekst
 * en toont een standaardmelding wanneer er geen beschrijving beschikbaar is.
 *
 * @param {BookDescriptionProps} props - De component-props.
 * @param {string} [props.description] - De ruwe beschrijvingstekst van het boek.
 * @returns {React.JSX.Element} Een sectie met de kop "Beschrijving" en de opgeschoonde tekst.
 */
export default function BookDescription({ description }: BookDescriptionProps) {
	const { theme } = useSettings();

	const cleanDescription = description
		? description
				// Haalt HTML-tags (<p>, <br>) weg die Google Books in beschrijvingen stuurt.
				.replace(/<[^>]+>/g, " ")
				// Maakt van meerdere spaties en regeleinden één spatie.
				.replace(/\s+/g, " ")
				.trim()
		: "Geen beschrijving beschikbaar voor dit boek.";

	return (
		<View style={styles.section}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Beschrijving</Text>
			<View style={styles.textBlock}>
				<Text style={[styles.descriptionText, { color: theme.text }]}>{cleanDescription}</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		marginBottom: 20,
		width: "100%",
		gap: 10,
	},
	sectionTitle: {
		fontSize: 15,
		fontWeight: "700",
		marginBottom: 6,
	},
	textBlock: {
		gap: 8,
	},
	descriptionText: {
		fontSize: 14,
		lineHeight: 20,
	},
});
