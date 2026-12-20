import { Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

export function AuthErrorMessage({ message }: { message: string | null }) {
	const { theme } = useSettings();
	if (!message) return null;

	return <Text style={[styles.errorText, { color: theme.danger }]}>{message}</Text>;
}

const styles = StyleSheet.create({
	errorText: {
		fontSize: 13,
		fontWeight: "500",
		marginTop: 12,
	},
});