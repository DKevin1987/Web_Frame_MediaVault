import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De beschikbare tabbladen op het profielscherm van een vriend. */
export type ProfileTab = "Vrienden" | "Verlanglijst";

/** De props voor de `FriendProfileTabs`-component. */
interface FriendProfileTabsProps {
	/** Het momenteel geselecteerde tabblad (`"Vrienden"` of `"Verlanglijst"`). */
	activeTab: ProfileTab;
	/**
	 * Callback die wordt aangeroepen wanneer de gebruiker op een van de tabbladen klikt.
	 *
	 * @param {ProfileTab} tab - Het nieuw geselecteerde tabblad.
	 */
	onSelectTab: (tab: ProfileTab) => void;
	/** Geeft aan of het tabblad "Vrienden" zichtbaar mag zijn (op basis van de privacy-instellingen van de vriend). */
	showFriends: boolean;
	/** Geeft aan of het tabblad "Verlanglijst" zichtbaar mag zijn (op basis van de privacy-instellingen van de vriend). */
	showWishlist: boolean;
}

/**
 * Tabbladcomponent op het profiel van een vriend waarmee gewisseld kan worden tussen "Vrienden" en "Verlanglijst".
 * Toont alleen de tabbladen die volgens de privacy-instellingen van de vriend zichtbaar zijn,
 * en geeft `null` terug als beide opties verborgen zijn.
 *
 * @param {FriendProfileTabsProps} props - De component-props.
 * @param {ProfileTab} props.activeTab - Het momenteel actieve tabblad.
 * @param {(tab: ProfileTab) => void} props.onSelectTab - Handler bij het wisselen van tabblad.
 * @param {boolean} props.showFriends - Of het vrienden-tabblad getoond wordt.
 * @param {boolean} props.showWishlist - Of het verlanglijst-tabblad getoond wordt.
 * @returns {React.JSX.Element | null} De balk met tabbladknoppen, of `null` wanneer geen enkel tabblad zichtbaar is.
 */
export default function FriendProfileTabs({
	activeTab,
	onSelectTab,
	showFriends,
	showWishlist,
}: FriendProfileTabsProps) {
	const { theme } = useSettings();

	if (!showFriends && !showWishlist) return null;

	return (
		<View style={[styles.choiseContainer, { borderColor: theme.border }]}>
			{showFriends && (
				<Pressable
					style={[
						styles.choiceButton,
						{
							borderColor: activeTab === "Vrienden" ? theme.primaryButtonBg : theme.border,
							backgroundColor: activeTab === "Vrienden" ? theme.primaryButtonBg : theme.secondaryButtonBg,
						},
					]}
					onPress={() => onSelectTab("Vrienden")}
				>
					<Text
						style={[
							styles.choiceText,
							{
								color: activeTab === "Vrienden" ? theme.primaryButtonText : theme.secondaryButtonText,
							},
						]}
					>
						Vrienden
					</Text>
				</Pressable>
			)}

			{showWishlist && (
				<Pressable
					style={[
						styles.choiceButton,
						{
							borderColor: activeTab === "Verlanglijst" ? theme.primaryButtonBg : theme.border,
							backgroundColor: activeTab === "Verlanglijst" ? theme.primaryButtonBg : theme.secondaryButtonBg,
						},
					]}
					onPress={() => onSelectTab("Verlanglijst")}
				>
					<Text
						style={[
							styles.choiceText,
							{
								color: activeTab === "Verlanglijst" ? theme.primaryButtonText : theme.secondaryButtonText,
							},
						]}
					>
						Verlanglijst
					</Text>
				</Pressable>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	choiseContainer: {
		width: "100%",
		height: 56,
		flexDirection: "row",
		justifyContent: "space-evenly",
		alignItems: "center",
		borderWidth: 2,
		borderRadius: 8,
	},
	choiceButton: {
		width: 110,
		height: 34,
		borderWidth: 1.5,
		borderRadius: 17,
		alignItems: "center",
		justifyContent: "center",
	},
	choiceText: {
		fontSize: 14,
		fontWeight: "600",
	},
});