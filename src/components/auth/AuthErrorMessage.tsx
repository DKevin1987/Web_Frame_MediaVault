import { Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/**
 * Foutmeldingscomponent voor authenticatieformulieren die een waarschuwingstekst in de foutkleur van het thema toont.
 * Geeft `null` terug wanneer `message` leeg of `null` is.
 *
 * @param {{ message: string | null }} props - De component-props.
 * @param {string | null} props.message - De weer te geven foutmelding, of `null` als er geen fout is.
 * @returns {React.JSX.Element | null} De gestileerde foutmeldingstekst, of `null` wanneer er geen bericht is.
 */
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