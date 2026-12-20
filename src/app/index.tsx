import { useLibrary } from "@/context/LibraryContext";
import { useSystemNavigationBar } from "@/context/NavigationBarContext";
import { useSettings } from "@/context/SettingsContext";
import { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import FastAction from "../components/home/fastAction";
import Recent from "../components/home/recent";
import Statistieken from "../components/home/statistieken";
import ScreenTitle from "../components/navigation/screenTitle";
import ShortCuts from "../components/navigation/shortCuts";

export default function Index() {
	const { hideBar } = useSystemNavigationBar();
	const { theme, settings } = useSettings();
	const { recentBooks, counts } = useLibrary();

	// Verbergt de onderste smartphone-knoppen direct zodra het startscherm laadt
	useEffect(() => {
		hideBar();
	}, [hideBar]);

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitle activeScreen={"home"} />

			<ScrollView showsVerticalScrollIndicator={false} style={styles.mainScroll} contentContainerStyle={styles.scrollContent}>
				{/* Toon statistieken alleen als deze instelling aanstaat */}
				{settings.showStatistics && (
					<Statistieken readCount={counts.read} ownedCount={counts.owned} wishlistCount={counts.wishlist} />
				)}

				{/* Recent Sectie */}
				<Recent books={recentBooks} />

				{/* Snelle Sectie */}
				<FastAction />
			</ScrollView>

			<ShortCuts activeScreen={"home"} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	mainScroll: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		gap: 20,
		paddingBottom: 30,
	},
});
