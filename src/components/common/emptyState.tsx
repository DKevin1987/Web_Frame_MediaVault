import { View, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface EmptyStateProps {
	message: string;
	fullScreen?: boolean;
}

export default function EmptyState({ message, fullScreen = false }: EmptyStateProps) {
	const { theme } = useSettings();

	return (
		<View style={[styles.container, fullScreen ? styles.fullScreen : styles.inline]}>
			<Text style={[styles.emptyText, { color: theme.textSecondary }]}>{message}</Text>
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
		marginVertical: 16,
	},
	emptyText: {
		fontSize: 14,
		textAlign: "center",
	},
});