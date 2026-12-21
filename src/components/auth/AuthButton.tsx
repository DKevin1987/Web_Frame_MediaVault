import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `AuthButton`-component. */
interface AuthButtonProps {
	/** De tekst die op de knop wordt weergegeven wanneer deze niet aan het laden is. */
	title: string;
	/** Optionele callback die wordt uitgevoerd wanneer de gebruiker op de knop drukt. */
	onPress?: () => void;
	/** Geeft aan of de knop een laadindicator (`ActivityIndicator`) toont en tijdelijk is uitgeschakeld (standaard `false`). */
	loading?: boolean;
	/** De visuele stijlvariant van de knop (`"primary"` als standaard, of `"secondary"`). */
	variant?: "primary" | "secondary";
}

/**
 * Actieknopcomponent voor authenticatieschermen (zoals inloggen, registreren of biometrisch ontgrendelen).
 * Ondersteunt een primaire en secundaire variant, past zijn kleuren aan op het actieve thema
 * en vervangt de tekst automatisch door een laadindicator wanneer `loading` actief is.
 *
 * @param {AuthButtonProps} props - De component-props.
 * @param {string} props.title - Het label op de knop.
 * @param {() => void} [props.onPress] - Optionele handler bij het indrukken van de knop.
 * @param {boolean} [props.loading=false] - Of de laadstatus actief is.
 * @param {"primary" | "secondary"} [props.variant="primary"] - De gekozen stijlvariant van de knop.
 * @returns {React.JSX.Element} Een gestileerde authenticatieknop met optionele laadindicator.
 */
export function AuthButton({
	title,
	onPress,
	loading = false,
	variant = "primary",
}: AuthButtonProps) {
	const { theme } = useSettings();
	const isPrimary = variant === "primary";

	return (
		<Pressable
			style={[
				styles.button,
				isPrimary
					? {
							backgroundColor: theme.primaryButtonBg,
							borderColor: theme.primaryButtonBg,
							marginTop: 24,
							opacity: loading ? 0.7 : 1,
						}
					: {
							backgroundColor: theme.secondaryButtonBg,
							borderColor: theme.border,
							height: 46,
						},
			]}
			onPress={onPress}
			disabled={loading}
		>
			{loading ? (
				<ActivityIndicator color={theme.primaryButtonText} />
			) : (
				<Text
					style={[
						styles.text,
						{
							color: isPrimary ? theme.primaryButtonText : theme.secondaryButtonText,
							fontSize: isPrimary ? 16 : 15,
						},
					]}
				>
					{title}
				</Text>
			)}
		</Pressable>
	);
}

const styles = StyleSheet.create({
	button: {
		width: "100%",
		height: 48,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 2,
	},
	text: {
		fontWeight: "600",
	},
});