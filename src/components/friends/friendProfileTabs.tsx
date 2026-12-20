import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

export type ProfileTab = "Vrienden" | "Verlanglijst";

interface FriendProfileTabsProps {
	activeTab: ProfileTab;
	onSelectTab: (tab: ProfileTab) => void;
	showFriends: boolean;
	showWishlist: boolean;
}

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