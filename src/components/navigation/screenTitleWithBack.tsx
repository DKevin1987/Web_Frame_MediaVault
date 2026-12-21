import { View, Text, Pressable, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";

/**
 * Kopbalkcomponent bovenaan een scherm met een terugknop (`‹ Terug`) om naar het vorige scherm te navigeren
 * en een `StatusBar` die zich automatisch aanpast aan de donkere of lichte modus.
 *
 * @returns {React.JSX.Element} Een headerbalk met de terugknop en statusbalkconfiguratie.
 */
export default function ScreenTitleWithBack() {
	const { isDarkMode, theme, screenWidth } = useSettings();

	return (
		<>
			<StatusBar style={isDarkMode ? "light" : "dark"} />

			{/* Terug-knop bovenaan */}
			<View
				style={[
					styles.header,
					{
						width: screenWidth,
						maxWidth: screenWidth,
						borderColor: theme.border,
					},
				]}
			>
				<Pressable style={styles.backButton} onPress={() => router.back()}>
					<Text style={[styles.backButtonText, { color: theme.text }]}>‹ Terug</Text>
				</Pressable>
			</View>
		</>
	);
}

const styles = StyleSheet.create({
	header: {
		marginLeft: -24,
		marginBottom: 10,
		borderBottomWidth: 2,
	},
	backButton: {
		paddingVertical: 8,
	},
	backButtonText: {
		paddingHorizontal: 24,
		fontSize: 20,
		fontWeight: "700",
	},
});