import { View, Text, Pressable, Image, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { getAvatarSource } from "@/constants/avatars";
import type Friend from "@/types/friend";

/** De props voor de `UserSearchResults`-component. */
interface UserSearchResultsProps {
	/** De lijst met gevonden gebruikersprofielen uit de zoekopdracht. */
	results: Friend[];
	/** Een verzameling gebruikers-ID's van mensen met wie de gebruiker al bevriend is. */
	existingFriendIds: Set<string>;
	/** De gebruikers-ID waarnaar momenteel een vriendschapsverzoek wordt verstuurd, of `null`. */
	sendingToId: string | null;
	/**
	 * Callback die wordt aangeroepen wanneer de gebruiker op "+ Toevoegen" klikt bij een zoekresultaat.
	 *
	 * @param {Friend} targetUser - Het geselecteerde gebruikersprofiel aan wie het verzoek wordt gestuurd.
	 */
	onSendRequest: (targetUser: Friend) => void;
}

/**
 * Lijstcomponent die de zoekresultaten van andere gebruikers toont met avatar, gebruikersnaam
 * en een actieknop om een vriendschapsverzoek te versturen (of een `"Bevriend"`-label als de vriendschap al bestaat).
 * Geeft `null` terug wanneer de resultatenlijst leeg is.
 *
 * @param {UserSearchResultsProps} props - De component-props.
 * @param {Friend[]} props.results - De gevonden gebruikersprofielen.
 * @param {Set<string>} props.existingFriendIds - De set met ID's van bestaande vrienden.
 * @param {string | null} props.sendingToId - De ID van de gebruiker waarnaar momenteel een verzoek loopt.
 * @param {(targetUser: Friend) => void} props.onSendRequest - Handler voor het versturen van een vriendschapsverzoek.
 * @returns {React.JSX.Element | null} De lijst met gebruikerskaarten, of `null` als er geen resultaten zijn.
 */
export default function UserSearchResults({
	results,
	existingFriendIds,
	sendingToId,
	onSendRequest,
}: UserSearchResultsProps) {
	const { theme } = useSettings();

	if (results.length === 0) return null;

	return (
		<View style={styles.resultsList}>
			{results.map((item) => {
				const isAlreadyFriend = existingFriendIds.has(item.id);
				const isSending = sendingToId === item.id;

				return (
					<View
						key={item.id}
						style={[styles.resultRow, { borderColor: theme.border, backgroundColor: theme.surface }]}
					>
						<View style={styles.userInfo}>
							<Image
								style={[styles.avatar, { borderColor: theme.border }]}
								source={getAvatarSource(item.avatarId ?? "avatar_01")}
							/>
							<Text style={[styles.userName, { color: theme.text }]}>{item.userName}</Text>
						</View>

						{isAlreadyFriend ? (
							<Text style={[styles.statusBadge, { color: theme.textSecondary }]}>Bevriend</Text>
						) : (
							<Pressable
								style={[
									styles.addBtn,
									{
										backgroundColor: theme.primaryButtonBg,
										opacity: isSending ? 0.7 : 1,
									},
								]}
								onPress={() => onSendRequest(item)}
								disabled={isSending}
							>
								<Text style={[styles.addBtnText, { color: theme.primaryButtonText }]}>
									{isSending ? "..." : "+ Toevoegen"}
								</Text>
							</Pressable>
						)}
					</View>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	resultsList: {
		gap: 10,
	},
	resultRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 12,
		borderWidth: 1.5,
		borderRadius: 8,
	},
	userInfo: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
	},
	avatar: {
		width: 42,
		height: 42,
		borderRadius: 21,
		borderWidth: 1.5,
	},
	userName: {
		fontSize: 15,
		fontWeight: "600",
	},
	statusBadge: {
		fontSize: 13,
		fontWeight: "600",
	},
	addBtn: {
		paddingHorizontal: 14,
		paddingVertical: 8,
		borderRadius: 6,
	},
	addBtnText: {
		fontSize: 13,
		fontWeight: "600",
	},
});