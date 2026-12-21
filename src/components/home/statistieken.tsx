import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `Statistieken`-component. */
interface StatistiekenProps {
	/** Het aantal gelezen boeken (standaard `0`). */
	readCount?: number;
	/** Het aantal boeken in bezit (standaard `0`). */
	ownedCount?: number;
	/** Het aantal boeken op de verlanglijst (standaard `0`). */
	wishlistCount?: number;
}

/**
 * Overzichtscomponent die de boekaantallen voor "Gelezen", "In bezit" en "Verlanglijst"
 * weergeeft in drie naast elkaar geplaatste kaarten (geformatteerd met voorloopnul, bijv. `05`).
 *
 * @param {StatistiekenProps} props - De component-props met de optionele tellingen.
 * @param {number} [props.readCount=0] - Het aantal gelezen boeken.
 * @param {number} [props.ownedCount=0] - Het aantal boeken in bezit.
 * @param {number} [props.wishlistCount=0] - Het aantal boeken op de verlanglijst.
 * @returns {React.JSX.Element} Een sectie met de drie statistiekkaarten.
 */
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