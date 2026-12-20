import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface AuthButtonProps {
	title: string;
	onPress?: () => void;
	loading?: boolean;
	variant?: "primary" | "secondary";
}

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