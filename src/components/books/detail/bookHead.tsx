import { View, Text, Image, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { formatCoverUrl } from "@/utils/format";

interface BookHeadProps {
	title?: string;
	subtitle?: string;
	authors?: string[];
	coverUrl?: string | null;
}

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