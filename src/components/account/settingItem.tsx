import { View, Text, StyleSheet } from "react-native";
import SettingsButton from "../buttons/settingsButton";
import { useSettings } from "@/context/SettingsContext";

interface SettingItemProp {
	text: string;
	value: boolean;
	onToggle: () => void;
	disabled?: boolean;
}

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
