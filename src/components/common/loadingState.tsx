import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface LoadingStateProps {
	message?: string;
	fullScreen?: boolean;
}

export default function LoadingState({ message, fullScreen = true }: LoadingStateProps) {
	const { theme } = useSettings();

	return (
		<View style={[styles.container, fullScreen ? styles.fullScreen : styles.inline]}>
			<ActivityIndicator size={fullScreen ? "large" : "small"} color={theme.text} />
			{message ? (
				<Text style={[styles.messageText, { color: theme.textSecondary }]}>
					{message}
				</Text>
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
	messageText: {
		marginTop: 12,
		fontSize: 14,
		textAlign: "center",
	},
});