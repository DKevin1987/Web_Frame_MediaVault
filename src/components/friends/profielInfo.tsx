import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import { getAvatarSource } from "@/constants/avatars";

interface ProfielInfoProps {
	userName?: string;
	userId?: string;
	avatarId?: string;
	onPress?: () => void;
}

export default function ProfielInfo({
	userName = "Gebruikersnaam",
	userId = "User_Id",
	avatarId,
	onPress,
}: ProfielInfoProps) {
	const { theme, settings } = useSettings();

	// Gebruik meegegeven avatarId (bijv. van een vriend), anders je eigen avatar uit SettingsContext
	const activeAvatar = avatarId ?? settings.avatarId;

	const handlePress = () => {
		if (onPress) {
			onPress();
		} else {
			router.push("/friendProfiel");
		}
	};

	return (
		<Pressable style={styles.profielContainer} onPress={handlePress}>
			<Image
				style={[styles.profielPic, { borderColor: theme.border }]}
				source={getAvatarSource(activeAvatar)}
			/>
			<View style={styles.profielIdContainer}>
				<Text style={[styles.profielName, { color: theme.text }]} numberOfLines={1}>
					{userName}
				</Text>
				<Text style={[styles.profielId, { color: theme.textSecondary }]} numberOfLines={1}>
					{userId}
				</Text>
			</View>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	profielContainer: {
		width: "100%",
		maxWidth: "100%",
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
		height: 100,
		justifyContent: "space-evenly",
		alignItems: "flex-start",
		paddingLeft: 10,
	},
	profielName: {
		width: "100%",
		fontSize: 18,
		fontWeight: "600",
	},
	profielId: {
		width: "100%",
		fontSize: 14,
	},
});