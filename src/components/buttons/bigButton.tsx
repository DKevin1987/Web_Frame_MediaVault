import { Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `BigButton`-component. */
interface BigButtonProps {
	/** De tekst die gecentreerd op de knop wordt weergegeven. */
	text: string;
	/** De visuele stijlvariant van de knop (`"light"` als standaard, `"dark"` voor primaire acties, of `"red"` voor waarschuwingen/verwijderen). */
	variant?: "light" | "dark" | "red";
	/** Optionele callback die wordt uitgevoerd wanneer de gebruiker op de knop drukt. */
	onPress?: () => void;
}

/**
 * Volledige breedte actieknopcomponent met drie kleurvarianten (`"light"`, `"dark"` en `"red"`).
 * Past de achtergrond-, rand- en tekstkleuren automatisch aan op het actieve kleurthema uit `SettingsContext`.
 *
 * @param {BigButtonProps} props - De component-props.
 * @param {string} props.text - Het label op de knop.
 * @param {"light" | "dark" | "red"} [props.variant="light"] - De gekozen kleurvariant van de knop.
 * @param {() => void} [props.onPress] - Optionele handler bij het indrukken van de knop.
 * @returns {React.JSX.Element} Een gestileerde actieknop over de volledige breedte.
 */
export default function BigButton({ text, variant = "light", onPress }: BigButtonProps) {
	const { theme } = useSettings();

	const buttonStyle = [
		styles.button,
		{
			backgroundColor: theme.secondaryButtonBg,
			borderColor: theme.border,
		},
		variant === "dark" && {
			backgroundColor: theme.primaryButtonBg,
			borderColor: theme.primaryButtonBg,
		},
		variant === "red" && {
			backgroundColor: theme.danger,
			borderColor: theme.danger,
		},
	];

	const textStyle = [
		styles.buttonText,
		{ color: theme.secondaryButtonText },
		variant === "dark" && { color: theme.primaryButtonText },
		variant === "red" && { color: "#ffffff" },
	];

	return (
		<Pressable style={buttonStyle} onPress={onPress}>
			<Text style={textStyle}>{text}</Text>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	button: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonText: {
		fontSize: 15,
		fontWeight: "600",
	},
});