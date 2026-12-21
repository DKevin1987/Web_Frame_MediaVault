import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `InfoRow`-component. */
interface InfoRowProps {
	/** Het label aan de linkerkant van de rij (bijv. `"ISBN"` of `"Uitgever"`). */
	label: string;
	/** De bijbehorende waarde die rechts uitgelijnd wordt weergegeven. */
	value: string;
}

/**
 * Detailrijcomponent die een eigenschap-waarde-paar (zoals boekmetadata) naast elkaar toont,
 * gescheiden door een subtiele onderlijn en gestileerd volgens het actieve kleurthema.
 *
 * @param {InfoRowProps} props - De component-props.
 * @param {string} props.label - De naam van het gegeven.
 * @param {string} props.value - De waarde van het gegeven.
 * @returns {React.JSX.Element} Een horizontale detailrij met label en waarde.
 */
export default function InfoRow({ label, value }: InfoRowProps) {
	const { theme } = useSettings();

	return (
		<View style={[styles.infoRow, { borderColor: theme.surface }]}>
			<Text style={[styles.infoLabel, { color: theme.text }]}>{label}:</Text>
			<Text style={[styles.infoValue, { color: theme.textSecondary }]}>{value}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	infoRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		borderBottomWidth: 1,
		paddingVertical: 6,
	},
	infoLabel: {
		fontSize: 14,
		fontWeight: "600",
	},
	infoValue: {
		fontSize: 14,
		maxWidth: "60%",
		textAlign: "right",
	},
});