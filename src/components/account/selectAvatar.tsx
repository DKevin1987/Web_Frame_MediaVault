import { View, Text, Pressable, StyleSheet, Image, Modal, FlatList } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { AVATAR_OPTIONS } from "@/constants/avatars";

interface SelectAvatarProps {
	visible: boolean;
	selectedAvatarId?: string;
	onSelect: (avatarId: string) => void;
	onClose: () => void;
}

const SelectAvatar = ({
	visible,
	selectedAvatarId = "avatar_01",
	onSelect,
	onClose,
}: SelectAvatarProps) => {
	const { theme } = useSettings();

	const handlePick = (id: string) => {
		onSelect(id);
		onClose();
	};

	return (
		<Modal
			visible={visible}
			transparent={true}
			animationType="slide"
			onRequestClose={onClose}
		>
			<View style={styles.modalOverlay}>
				<View
					style={[
						styles.modalContent,
						{ backgroundColor: theme.background, borderColor: theme.border },
					]}
				>
					<Text style={[styles.modalTitle, { color: theme.text }]}>
						Kies een profielfoto
					</Text>

					<FlatList
						data={AVATAR_OPTIONS}
						keyExtractor={(item) => item.id}
						numColumns={3}
						showsVerticalScrollIndicator={false}
						contentContainerStyle={styles.avatarGrid}
						renderItem={({ item }) => {
							const isSelected = item.id === selectedAvatarId;
							return (
								<Pressable
									style={[
										styles.avatarOption,
										{
											borderColor: isSelected ? theme.primaryButtonBg : theme.border,
											borderWidth: isSelected ? 3 : 1.5,
										},
									]}
									onPress={() => handlePick(item.id)}
								>
									<Image source={item.source} style={styles.avatarOptionImage} />
								</Pressable>
							);
						}}
					/>

					<Pressable
						style={[styles.closeButton, { backgroundColor: theme.primaryButtonBg }]}
						onPress={onClose}
					>
						<Text style={[styles.buttonText, { color: theme.primaryButtonText }]}>
							Sluiten
						</Text>
					</Pressable>
				</View>
			</View>
		</Modal>
	);
};

export default SelectAvatar;

const styles = StyleSheet.create({
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.6)",
		justifyContent: "center",
		alignItems: "center",
		padding: 24,
	},
	modalContent: {
		width: "100%",
		maxHeight: "75%",
		borderWidth: 2,
		borderRadius: 12,
		padding: 20,
		gap: 16,
	},
	modalTitle: {
		fontSize: 18,
		fontWeight: "700",
		textAlign: "center",
	},
	avatarGrid: {
		alignItems: "center",
		gap: 12,
	},
	avatarOption: {
		width: 76,
		height: 76,
		borderRadius: 38,
		margin: 8,
		overflow: "hidden",
	},
	avatarOptionImage: {
		width: "100%",
		height: "100%",
	},
	closeButton: {
		width: "100%",
		height: 44,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonText: {
		fontSize: 15,
		fontWeight: "600",
	},
});