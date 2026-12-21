import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import { getAvatarSource } from "@/constants/avatars";

/** De props voor de `ProfielInfo`-component. */
interface ProfielInfoProps {
	/** De weergegeven gebruikersnaam (standaard `"Gebruikersnaam"`). */
	userName?: string;
	/** De weergegeven gebruikers-ID of subtekst (standaard `"User_Id"`). */
	userId?: string;
	/** Optionele avatar-ID; valt terug op de eigen avatar uit `SettingsContext` als deze ontbreekt. */
	avatarId?: string;
	/** Optionele klik-handler; navigeert standaard naar `/friendProfiel` als deze niet is opgegeven. */
	onPress?: () => void;
}

/**
 * Klikbare profielkaart met avatar, gebruikersnaam en gebruikers-ID.
 * Gebruikt de opgegeven `avatarId` (bijvoorbeeld bij het tonen van een vriend) of anders de eigen avatar uit de instellingen,
 * en voert bij indrukken een aangepaste `onPress`-actie uit of navigeert naar `/friendProfiel`.
 *
 * @param {ProfielInfoProps} props - De component-props.
 * @param {string} [props.userName="Gebruikersnaam"] - De naam van de gebruiker.
 * @param {string} [props.userId="User_Id"] - De ID van de gebruiker.
 * @param {string} [props.avatarId] - Optionele specifieke avatar-ID.
 * @param {() => void} [props.onPress] - Optionele callback bij het indrukken van de profielkaart.
 * @returns {React.JSX.Element} Een klikbare rij met profielfoto, naam en ID.
 */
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