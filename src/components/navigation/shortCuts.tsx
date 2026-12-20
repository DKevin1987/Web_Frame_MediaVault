import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";

interface ShortCutsProps {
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