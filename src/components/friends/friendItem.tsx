import { Text, Pressable, StyleSheet, Image } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import type Friend from "@/types/friend";
import { getAvatarSource } from "@/constants/avatars";

interface FriendItemProps {
	friend: Friend;
	onPress?: () => void;
}

export default function FriendItem({ friend, onPress }: FriendItemProps) {
	const { theme } = useSettings();

	const handlePress = () => {
		if (onPress) {
			onPress();
		} else {
			router.push({ pathname: "/friendProfiel", params: { id: friend.id } });
		}
	};

	return (
		<Pressable style={styles.friendContainer} onPress={handlePress}>
			<Image
				style={[styles.friendpic, { borderColor: theme.border }]}
				source={getAvatarSource(friend.avatarId ?? "avatar_01")}
			/>
			<Text style={[styles.friendName, { color: theme.text }]}>{friend.userName}</Text>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	friendContainer: {
		width: "100%",
		height: 60,
		flexDirection: "row",
		gap: 15,
		alignItems: "center",
	},
	friendpic: {
		width: 50,
		height: 50,
		borderRadius: 30,
		borderWidth: 1.5,
	},
	friendName: {
		alignSelf: "center",
		fontSize: 14,
		fontWeight: "600",
	},
});