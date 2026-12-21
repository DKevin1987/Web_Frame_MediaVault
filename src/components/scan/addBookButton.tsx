import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";

/**
 * Knopcomponent waarmee de gebruiker naar het scherm navigeert om handmatig een boek aan de collectie toe te voegen (`/addSelfBook`).
 * Past zijn kleuren automatisch aan op het actieve kleurthema uit `SettingsContext`.
 *
 * @returns {React.JSX.Element} Een gestileerde knop voor het handmatig toevoegen van een boek.
 */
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