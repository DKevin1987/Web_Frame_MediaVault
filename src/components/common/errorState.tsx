import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `ErrorState`-component. */
interface ErrorStateProps {
	/** De foutmelding die aan de gebruiker wordt getoond. */
	message: string;
	/** Optionele callback die wordt uitgevoerd wanneer de gebruiker op de herhaal-knop drukt. */
	onRetry?: () => void;
	/** Het label op de herhaal-knop (standaard `"Opnieuw proberen"`). */
	retryLabel?: string;
	/** Geeft aan of de foutmelding schermvullend (`true`, standaard) of compact tussen andere inhoud (`false`) wordt getoond. */
	fullScreen?: boolean;
}

/**
 * Foutweergavecomponent die een foutmelding toont met een optionele knop om de mislukte actie opnieuw te proberen.
 * Ondersteunt zowel een schermvullende weergave als een compacte inline-variant en past zijn kleuren aan op het actieve thema.
 *
 * @param {ErrorStateProps} props - De component-props.
 * @param {string} props.message - De weer te geven foutmelding.
 * @param {() => void} [props.onRetry] - Optionele handler voor het opnieuw proberen van de actie.
 * @param {string} [props.retryLabel="Opnieuw proberen"] - De tekst op de herhaal-knop.
 * @param {boolean} [props.fullScreen=true] - Of de component de volledige schermhoogte inneemt.
 * @returns {React.JSX.Element} De gecentreerde foutmelding met optionele actieknop.
 */
export default function ErrorState({
	message,
	onRetry,
	retryLabel = "Opnieuw proberen",
	fullScreen = true,
}: ErrorStateProps) {
	const { theme } = useSettings();

	return (
		<View style={[styles.container, fullScreen ? styles.fullScreen : styles.inline]}>
			<Text style={[styles.errorText, { color: theme.danger }]}>{message}</Text>

			{onRetry ? (
				<Pressable
					style={[styles.retryButton, { backgroundColor: theme.primaryButtonBg }]}
					onPress={onRetry}
				>
					<Text style={[styles.buttonText, { color: theme.primaryButtonText }]}>
						{retryLabel}
					</Text>
				</Pressable>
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
	errorText: {
		marginBottom: 14,
		textAlign: "center",
		fontSize: 14,
		fontWeight: "500",
	},
	retryButton: {
		paddingHorizontal: 20,
		paddingVertical: 10,
		borderRadius: 20,
	},
	buttonText: {
		fontSize: 15,
		fontWeight: "600",
	},
});