import { getAvatarSource } from "@/constants/avatars";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { Image, StyleSheet, Text, View } from "react-native";

/** De props voor de `ProfielInfo`-component. */
interface ProfielInfoProps {
	/** Optionele gebruikersnaam; valt terug op `user.userName` uit `AuthContext`. */
	userName?: string;
	/** Optionele gebruikers-ID; valt terug op `user.id` uit `AuthContext`. */
	userId?: string;
	/** Optionele avatar-ID; valt terug op `user.avatarId` of `settings.avatarId`. */
	avatarId?: string;
}

/**
 * Profielkaart met avatar, gebruikersnaam en gebruikers-ID van de ingelogde accounteigenaar.
 */
export default function ProfielInfo({ userName, userId, avatarId }: ProfielInfoProps) {
	const { theme, settings } = useSettings();
	const { user } = useAuth();

	const activeUserName = userName || user?.userName || "Gebruikersnaam";
	const activeUserId = userId || user?.id || "User_Id";
	const activeAvatar = avatarId ?? user?.avatarId ?? settings.avatarId;

	return (
		<View style={styles.profielContainer}>
			<Image style={[styles.profielPic, { borderColor: theme.border }]} source={getAvatarSource(activeAvatar)} />
			<View style={styles.profielIdContainer}>
				<Text style={[styles.profielName, { color: theme.text }]} numberOfLines={1}>
					{activeUserName}
				</Text>
				<Text style={[styles.profielId, { color: theme.textSecondary }]} numberOfLines={1}>
					{activeUserId}
				</Text>
			</View>
		</View>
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