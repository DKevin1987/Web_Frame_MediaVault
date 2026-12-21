import { Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `SettingsButton`-component. */
interface SettingsButtonProps {
	/** De huidige schakelstatus (`true` voor `"On"`, `false` voor `"Off"`). */
	value: boolean;
	/** Callback die wordt aangeroepen wanneer de gebruiker op de schakelknop drukt. */
	onToggle: () => void;
	/** Geeft aan of de knop uitgeschakeld is (`false` als standaardwaarde). */
	disabled?: boolean;
}

/**
 * Schakelknopcomponent voor het instellingenscherm die wisselt tussen `"On"` en `"Off"`.
 * Past de achtergrond-, rand- en tekstkleuren aan op de actieve status en het huidige kleurthema.
 *
 * @param {SettingsButtonProps} props - De component-props.
 * @param {boolean} props.value - De huidige aan/uit-status van de instelling.
 * @param {() => void} props.onToggle - Handler die wordt uitgevoerd bij het indrukken van de knop.
 * @param {boolean} [props.disabled=false] - Of de knop niet interactief is.
 * @returns {React.JSX.Element} Een gestileerde aan/uit-schakelknop.
 */
export default function SettingsButton({
	value,
	onToggle,
	disabled = false,
}: SettingsButtonProps) {
	const { theme } = useSettings();

	const buttonStyle = [
		styles.settingsButton,
		{
			backgroundColor: value ? theme.primaryButtonBg : theme.secondaryButtonBg,
			borderColor: value ? theme.primaryButtonBg : theme.border,
		},
		disabled && styles.buttonDisabled,
	];

	const textStyle = [
		styles.buttonText,
		{
			color: value ? theme.primaryButtonText : theme.secondaryButtonText,
		},
	];

	return (
		<Pressable style={buttonStyle} onPress={onToggle} disabled={disabled}>
			<Text style={textStyle}>{value ? "On" : "Off"}</Text>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	settingsButton: {
		width: 50,
		height: 30,
		borderWidth: 1.5,
		borderRadius: 15,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonDisabled: {
		opacity: 0.4,
	},
	buttonText: {
		fontWeight: "600",
		fontSize: 13,
	},
});