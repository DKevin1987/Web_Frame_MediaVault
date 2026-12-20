import { useSettings } from "@/context/SettingsContext";
import { StyleSheet, Text, View } from "react-native";
import InfoRow from "../infoRow";

interface BookInfoProps {
	publisher?: string;
	publishedDate?: string;
	pageCount?: number;
	isbn?: string;
	language?: string;
	categories?: string[];
}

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
