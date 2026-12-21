import { Text, Pressable, StyleSheet, Image } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import type Friend from "@/types/friend";
import { getAvatarSource } from "@/constants/avatars";

/** De props voor de `FriendItem`-component. */
interface FriendItemProps {
	/** Het vriendobject waarvan de avatar en gebruikersnaam worden getoond. */
	friend: Friend;
	/** Optionele klik-handler; navigeert standaard naar `/friendProfiel` met het vriend-ID als deze ontbreekt. */
	onPress?: () => void;
}

/**
 * Lijstitemcomponent die een bevriende gebruiker weergeeft met avatar (met `"avatar_01"` als terugvalwaarde) en gebruikersnaam.
 * Voert bij indrukken een aangepaste `onPress`-actie uit of navigeert naar het profielscherm van de vriend (`/friendProfiel`).
 *
 * @param {FriendItemProps} props - De component-props.
 * @param {Friend} props.friend - De gegevens van de vriend.
 * @param {() => void} [props.onPress] - Optionele callback bij het indrukken van het lijstitem.
 * @returns {React.JSX.Element} Een klikbare rij met profielfoto en gebruikersnaam.
 */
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