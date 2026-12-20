import { Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface SettingsButtonProps {
	value: boolean;
	onToggle: () => void;
	disabled?: boolean;
}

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