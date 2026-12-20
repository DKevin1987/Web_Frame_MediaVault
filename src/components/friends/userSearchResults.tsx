import { View, Text, Pressable, Image, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { getAvatarSource } from "@/constants/avatars";
import type Friend from "@/types/friend";

interface UserSearchResultsProps {
	results: Friend[];
	existingFriendIds: Set<string>;
	sendingToId: string | null;
	onSendRequest: (targetUser: Friend) => void;
}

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