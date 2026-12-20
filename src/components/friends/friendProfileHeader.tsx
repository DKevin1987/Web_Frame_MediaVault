import { View, Text, Image, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { getAvatarSource } from "@/constants/avatars";
import type Friend from "@/types/friend";

interface FriendProfileHeaderProps {
	friend: Friend;
}

export default function FriendProfileHeader({ friend }: FriendProfileHeaderProps) {
	const { theme } = useSettings();

	return (
		<View style={styles.profielContainer}>
			<Image
				style={[styles.profielPic, { borderColor: theme.border }]}
				source={getAvatarSource(friend.avatarId ?? "avatar_01")}
			/>
			<View style={styles.profielIdContainer}>
				<Text style={[styles.profielName, { color: theme.text }]}>{friend.userName}</Text>
				<Text style={[styles.profielId, { color: theme.textSecondary }]} numberOfLines={1}>
					{friend.id}
				</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	profielContainer: {
		width: "100%",
		height: 100,
		flexDirection: "row",
		alignItems: "center",
		gap: 25,
	},
	profielPic: {
		width: 80,
		height: 80,
		borderRadius: 40,
		borderWidth: 1.5,
	},
	profielIdContainer: {
		flex: 1,
		flexDirection: "column",
		height: 80,
		justifyContent: "center",
		alignItems: "flex-start",
		gap: 6,
	},
	profielName: {
		fontSize: 18,
		fontWeight: "700",
	},
	profielId: {
		fontSize: 14,
	},
});