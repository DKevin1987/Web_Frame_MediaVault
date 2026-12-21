import { View, Text, StyleSheet } from "react-native";
import SettingsButton from "../buttons/settingsButton";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `SettingItem`-component. */
interface SettingItemProp {
	/** De beschrijvende labeltekst aan de linkerkant van de instellingenrij. */
	text: string;
	/** De huidige schakelstatus van de instelling (`true` voor aan, `false` voor uit). */
	value: boolean;
	/** Callback die wordt aangeroepen wanneer de gebruiker op de bijbehorende schakelknop drukt. */
	onToggle: () => void;
	/** Geeft aan of de instelling en de schakelknop zijn uitgeschakeld (`false` als standaardwaarde). */
	disabled?: boolean;
}

/**
 * Rijcomponent voor het instellingenscherm die een labeltekst aan de linkerkant combineert
 * met een `SettingsButton`-schakelknop aan de rechterkant.
 * Past de tekstkleur automatisch aan op de donkere modus (`isDarkMode`) en de uitgeschakelde status (`disabled`).
 *
 * @param {SettingItemProp} props - De component-props.
 * @param {string} props.text - Het label van de instelling.
 * @param {boolean} props.value - De huidige aan/uit-status.
 * @param {() => void} props.onToggle - Handler die wordt uitgevoerd bij het omschakelen.
 * @param {boolean} [props.disabled=false] - Of de instellingenrij is uitgeschakeld.
 * @returns {React.JSX.Element} Een horizontale rij met instellingslabel en schakelknop.
 */
export default function SettingItem({ text, value, onToggle, disabled = false }: SettingItemProp) {
	const { isDarkMode } = useSettings();

	const textStyle = [styles.label, isDarkMode && styles.labelDark, disabled && styles.labelDisabled];

	return (
		<View style={styles.settingsItem}>
			<Text style={textStyle}>{text}</Text>
			<SettingsButton value={value} onToggle={onToggle} disabled={disabled} />
		</View>
	);
}

const styles = StyleSheet.create({
	settingsItem: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		height: 40,
	},
	label: {
		fontSize: 15,
		color: "#000000",
	},
	labelDark: {
		color: "#ffffff",
	},
	labelDisabled: {
		color: "#888888",
	},
});
