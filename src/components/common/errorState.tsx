import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface ErrorStateProps {
	message: string;
	onRetry?: () => void;
	retryLabel?: string;
	fullScreen?: boolean;
}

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