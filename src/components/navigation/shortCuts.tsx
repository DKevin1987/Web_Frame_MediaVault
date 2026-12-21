import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `ShortCuts`-navigatiebalk. */
interface ShortCutsProps {
	/** De ID van het momenteel actieve scherm (`"home"`, `"scan"`, `"search"`, `"collectie"`, `"vrienden"` of `"account"`) om dit tabblad visueel te markeren. */
	activeScreen: string;
}

const TABS = [
	{ id: "home", label: "Home", path: "/" as const },
	{ id: "scan", label: "Scannen", path: "/scan" as const },
	{ id: "search", label: "Zoeken", path: "/search" as const },
	{ id: "collectie", label: "Collectie", path: "/collectie" as const },
	{ id: "vrienden", label: "Vrienden", path: "/friends" as const },
	{ id: "account", label: "Settings", path: "/account" as const },
];

/**
 * Navigatiebalk onderaan het scherm met snelkoppelingen naar alle hoofdschermen van de applicatie
 * (Home, Scannen, Zoeken, Collectie, Vrienden en Settings).
 * Markeert het actieve tabblad en past zijn breedte en kleuren aan op de huidige instellingen.
 *
 * @param {ShortCutsProps} props - De component-props.
 * @param {string} props.activeScreen - De ID van het huidige actieve scherm.
 * @returns {React.JSX.Element} Een horizontale balk met klikbare navigatie-items.
 */
export default function ShortCuts({ activeScreen }: ShortCutsProps) {
	const { theme, screenWidth } = useSettings();

	return (
		<View
			style={[
				styles.shortCuts,
				{
					width: screenWidth,
					maxWidth: screenWidth,
					backgroundColor: theme.background,
					borderColor: theme.border,
				},
			]}
		>
			{TABS.map((tab) => {
				const isActive = activeScreen === tab.id;

				return (
					<Pressable
						key={tab.id}
						style={styles.shortCutItem}
						onPress={() => router.push(tab.path)}
					>
						<View
							style={[
								styles.shortCutIcon,
								{
									borderColor: theme.border,
									backgroundColor: isActive ? theme.primaryButtonBg : theme.background,
								},
							]}
						/>
						<Text
							style={[
								styles.shortCutText,
								{
									color: theme.text,
									fontWeight: isActive ? "700" : "500",
								},
							]}
						>
							{tab.label}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	shortCuts: {
		flexDirection: "row",
		justifyContent: "space-around",
		alignItems: "center",
		marginLeft: -24,
		height: 75,
		borderTopWidth: 1.5,
		paddingBottom: 15,
		marginTop: "auto",
	},
	shortCutItem: {
		alignItems: "center",
		justifyContent: "center",
		flex: 1,
	},
	shortCutIcon: {
		width: 20,
		height: 20,
		borderWidth: 1.5,
		borderRadius: 4,
		marginBottom: 4,
	},
	shortCutText: {
		fontSize: 10,
	},
});