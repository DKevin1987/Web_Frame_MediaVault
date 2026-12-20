import { Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface BigButtonProps {
	text: string;
	variant?: "light" | "dark" | "red";
	onPress?: () => void;
}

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