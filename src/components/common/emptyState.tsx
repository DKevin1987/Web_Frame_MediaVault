import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `EmptyState`-component. */
interface EmptyStateProps {
	/** De informatieve tekst die getoond wordt wanneer er geen gegevens beschikbaar zijn. */
	message: string;
	/** Geeft aan of de lege status schermvullend (`true`) of compact tussen andere inhoud (`false`, standaard) wordt getoond. */
	fullScreen?: boolean;
}

/**
 * Component voor een lege status (empty state) die een toelichtende melding toont wanneer een lijst of sectie geen items bevat.
 * Ondersteunt zowel een compacte inline-variant als een schermvullende weergave en past de tekstkleur aan op het actieve thema.
 *
 * @param {EmptyStateProps} props - De component-props.
 * @param {string} props.message - De weer te geven melding.
 * @param {boolean} [props.fullScreen=false] - Of de component de volledige schermhoogte inneemt.
 * @returns {React.JSX.Element} Een gecentreerde weergave met de melding voor een lege lijst.
 */
export default function EmptyState({ message, fullScreen = false }: EmptyStateProps) {
	const { theme } = useSettings();

	return (
		<View style={[styles.container, fullScreen ? styles.fullScreen : styles.inline]}>
			<Text style={[styles.emptyText, { color: theme.textSecondary }]}>{message}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
	},
	fullScreen: {
		flex: 1,
		paddingHorizontal: 24,
	},
	inline: {
		marginVertical: 16,
	},
	emptyText: {
		fontSize: 14,
		textAlign: "center",
	},
});