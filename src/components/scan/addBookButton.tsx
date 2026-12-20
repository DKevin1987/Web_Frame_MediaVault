import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";

export default function AddBookButton() {
	const { theme } = useSettings();

	return (
		<View style={styles.actionContainer}>
			<Pressable
				style={[
					styles.button,
					{
						backgroundColor: theme.secondaryButtonBg,
						borderColor: theme.border,
					},
				]}
				onPress={() => router.push("/addSelfBook")}
			>
				<Text style={[styles.buttonText, { color: theme.secondaryButtonText }]}>
					Handmatig toevoegen
				</Text>
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	actionContainer: {
		width: "100%",
		gap: 10,
		marginBottom: 20,
	},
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