import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface InfoRowProps {
	label: string;
	value: string;
}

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