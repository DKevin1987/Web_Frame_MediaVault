import { View, Text, TextInput, StyleSheet, type TextInputProps } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `AuthInput`-component (breidt standaard React Native `TextInputProps` uit). */
interface AuthInputProps extends TextInputProps {
	/** Het veldlabel dat boven het invoerveld wordt weergegeven. */
	label: string;
	/** Geeft aan of het invoerveld in een foutstatus verkeert (kleurt de rand rood, standaard `false`). */
	hasError?: boolean;
	/** Optionele hulptekst of validatiemelding onder het invoerveld. */
	helperText?: string;
	/** Geeft aan of de `helperText` als foutmelding (rood) getoond moet worden (standaard `false`). */
	helperIsError?: boolean;
}

/**
 * Formulier-invoercomponent voor authenticatieschermen (zoals inloggen en registreren) met label,
 * gestileerde `TextInput` en optionele hulptekst of validatiemelding.
 * Past de rand- en tekstkleuren automatisch aan op de foutstatus (`hasError`, `helperIsError`) en het actieve thema.
 *
 * @param {AuthInputProps} props - De component-props inclusief eventuele aanvullende `TextInputProps`.
 * @param {string} props.label - Het label boven het invoerveld.
 * @param {boolean} [props.hasError=false] - Of het invoerveld een foutieve invoer markeert.
 * @param {string} [props.helperText] - Optionele toelichting of foutbericht onder het veld.
 * @param {boolean} [props.helperIsError=false] - Of de hulptekst in de waarschuwingskleur wordt getoond.
 * @returns {React.JSX.Element} Een invoerveld met bovenstaand label en optionele onderstaande hulptekst.
 */
export function AuthInput({
	label,
	hasError = false,
	helperText,
	helperIsError = false,
	...inputProps
}: AuthInputProps) {
	const { theme } = useSettings();

	return (
		<View style={styles.wrapper}>
			<Text style={[styles.label, { color: theme.text }]}>{label}</Text>
			<TextInput
				style={[
					styles.input,
					{
						borderColor: hasError ? theme.danger : theme.border,
						backgroundColor: theme.background,
						color: theme.text,
					},
				]}
				placeholderTextColor={theme.textSecondary}
				{...inputProps}
			/>
			{helperText && (
				<Text
					style={[
						styles.helperText,
						{ color: helperIsError ? theme.danger : theme.textSecondary },
					]}
				>
					{helperText}
				</Text>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		width: "100%",
	},
	label: {
		fontSize: 14,
		fontWeight: "600",
		marginBottom: 6,
		marginTop: 14,
	},
	input: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		paddingHorizontal: 12,
		fontSize: 15,
	},
	helperText: {
		fontSize: 11,
		marginTop: 4,
	},
});