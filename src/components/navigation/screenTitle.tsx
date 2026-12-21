import { Text, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `ScreenTitle`-component. */
interface ScreenTitleProps {
	/** De ID van het actieve scherm (`"home"`, `"scan"`, `"search"`, `"collectie"`, `"vrienden"` of `"account"`) waarmee de bijbehorende paginatitel wordt bepaald. */
	activeScreen: string;
}

const TABS = [
	{ id: "home", label: "Home" },
	{ id: "scan", label: "Scannen" },
	{ id: "search", label: "Zoeken" },
	{ id: "collectie", label: "Collecties" },
	{ id: "vrienden", label: "Vrienden" },
	{ id: "account", label: "Account" },
];

/**
 * Paginakopcomponent die de schermtitel weergeeft op basis van het actieve tabblad (met `"MediaVault"` als terugvalwaarde)
 * en de `StatusBar` automatisch afstemt op de donkere of lichte modus.
 *
 * @param {ScreenTitleProps} props - De component-props.
 * @param {string} props.activeScreen - De ID van het actieve scherm.
 * @returns {React.JSX.Element} De gestileerde paginatitel inclusief de statusbalkconfiguratie.
 */
export default function ScreenTitle({ activeScreen }: ScreenTitleProps) {
	const { isDarkMode, theme, screenWidth } = useSettings();

	const currentTab = TABS.find((tab) => tab.id === activeScreen);
	const displayTitle = currentTab ? currentTab.label : "MediaVault";

	return (
		<>
			<StatusBar style={isDarkMode ? "light" : "dark"} />
			<Text
				style={[
					styles.pageTitle,
					{
						width: screenWidth,
						maxWidth: screenWidth,
						color: theme.text,
						borderBottomColor: theme.border,
					},
				]}
			>
				{displayTitle}
			</Text>
		</>
	);
}

const styles = StyleSheet.create({
	pageTitle: {
		marginLeft: -24,
		paddingLeft: 24,
		fontSize: 28,
		fontWeight: "700",
		marginBottom: 10,
		borderBottomWidth: 1.5,
	},
});