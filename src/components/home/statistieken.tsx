import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface StatistiekenProps {
	readCount?: number;
	ownedCount?: number;
	wishlistCount?: number;
}

export default function Statistieken({
	readCount = 0,
	ownedCount = 0,
	wishlistCount = 0,
}: StatistiekenProps) {
	const { theme } = useSettings();

	// .padStart(2, "0"): Controleert of de tekst minstens 2 tekens lang is. Zo niet, dan plakt JavaScript er aan de voorkant (Start) een "0" bij.
	const formatCount = (num: number) => num.toString().padStart(2, "0");

	const items = [
		{ label: "Gelezen", value: formatCount(readCount) },
		{ label: "In bezit", value: formatCount(ownedCount) },
		{ label: "Verlanglijst", value: formatCount(wishlistCount) },
	];

	return (
		<View style={styles.statistieken}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Statistieken</Text>
			<View style={styles.statContainer}>
				{items.map((item) => (
					<View
						key={item.label}
						style={[
							styles.statItem,
							{
								borderColor: theme.border,
								backgroundColor: theme.surface,
							},
						]}
					>
						<Text style={[styles.statLabel, { color: theme.textSecondary }]}>
							{item.label}
						</Text>
						<Text style={[styles.statValue, { color: theme.text }]}>
							{item.value}
						</Text>
					</View>
				))}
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
	statistieken: {
		width: "100%",
	},
	statContainer: {
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},
	statItem: {
		flex: 1,
		height: 70,
		marginHorizontal: 4,
		borderWidth: 1.5,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	statLabel: {
		fontSize: 12,
	},
	statValue: {
		fontSize: 14,
		fontWeight: "600",
		marginTop: 2,
	},
});