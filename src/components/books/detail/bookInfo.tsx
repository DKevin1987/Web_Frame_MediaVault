import { useSettings } from "@/context/SettingsContext";
import { StyleSheet, Text, View } from "react-native";
import InfoRow from "../infoRow";

/** De props voor de `BookInfo`-component. */
interface BookInfoProps {
	/** De naam van de uitgever van het boek. */
	publisher?: string;
	/** De publicatiedatum van het boek. */
	publishedDate?: string;
	/** Het totale aantal pagina's van het boek. */
	pageCount?: number;
	/** Het ISBN-nummer van het boek. */
	isbn?: string;
	/** De taalcode van het boek (bijv. `"nl"` of `"en"`, wordt in hoofdletters getoond). */
	language?: string;
	/** De lijst met categorieën of genres waartoe het boek behoort. */
	categories?: string[];
}

/**
 * Detailsectiecomponent die de metadata van een boek (uitgever, publicatiedatum, aantal pagina's,
 * ISBN, taal en optionele categorieën) overzichtelijk weergeeft via `InfoRow`-regels.
 * Vult ontbrekende gegevens automatisch aan met `"Onbekend"`.
 *
 * @param {BookInfoProps} props - De component-props met de optionele boekmetadata.
 * @param {string} [props.publisher] - De uitgever van het boek.
 * @param {string} [props.publishedDate] - De publicatiedatum.
 * @param {number} [props.pageCount] - Het aantal pagina's.
 * @param {string} [props.isbn] - Het ISBN-nummer.
 * @param {string} [props.language] - De taalcode van het boek.
 * @param {string[]} [props.categories] - De lijst met categorieën.
 * @returns {React.JSX.Element} Een sectie met de geformatteerde boekgegevens.
 */
export default function BookInfo({ publisher, publishedDate, pageCount, isbn, language, categories }: BookInfoProps) {
	const { theme } = useSettings();

	return (
		<View style={styles.infoSection}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Boekgegevens</Text>

			<InfoRow label="Uitgever" value={publisher || "Onbekend"} />
			<InfoRow label="Publicatiedatum" value={publishedDate || "Onbekend"} />
			<InfoRow label="Pagina's" value={pageCount ? `${pageCount}` : "Onbekend"} />
			<InfoRow label="ISBN" value={isbn || "Onbekend"} />
			<InfoRow label="Taal" value={language ? language.toUpperCase() : "Onbekend"} />

			{categories && categories.length > 0 && <InfoRow label="Categorie" value={categories.join(", ")} />}
		</View>
	);
}

const styles = StyleSheet.create({
	infoSection: {
		marginBottom: 20,
		gap: 8,
	},
	sectionTitle: {
		fontSize: 15,
		fontWeight: "700",
		marginBottom: 4,
	},
});
