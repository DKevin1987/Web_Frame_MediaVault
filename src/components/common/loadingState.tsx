import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `LoadingState`-component. */
interface LoadingStateProps {
	/** Optionele toelichtende tekst die onder de laadindicator wordt weergegeven. */
	message?: string;
	/** Geeft aan of de laadindicator schermvullend (`true`, standaard) of compact tussen andere inhoud (`false`) wordt getoond. */
	fullScreen?: boolean;
}

/**
 * Laadindicatorcomponent met een `ActivityIndicator` en een optionele begeleidende tekst.
 * Ondersteunt zowel een schermvullende weergave als een compacte inline-variant en past zich aan het actieve thema aan.
 *
 * @param {LoadingStateProps} props - De component-props.
 * @param {string} [props.message] - Optionele laadtekst onder de indicator.
 * @param {boolean} [props.fullScreen=true] - Of de component de volledige schermhoogte inneemt.
 * @returns {React.JSX.Element} De gecentreerde laadindicator met eventuele tekst.
 */
export default function LoadingState({ message, fullScreen = true }: LoadingStateProps) {
	const { theme } = useSettings();

	return (
		<View style={[styles.container, fullScreen ? styles.fullScreen : styles.inline]}>
			<ActivityIndicator size={fullScreen ? "large" : "small"} color={theme.text} />
			{message ? (
				<Text style={[styles.messageText, { color: theme.textSecondary }]}>
					{message}
				</Text>
			) : null}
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
		marginVertical: 12,
	},
	messageText: {
		marginTop: 12,
		fontSize: 14,
		textAlign: "center",
	},
});