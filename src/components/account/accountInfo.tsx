import { useState } from "react";
import { View, Text, Pressable, StyleSheet, Image } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { getAvatarSource } from "@/constants/avatars";
import SelectAvatar from "./selectAvatar";

/** De props voor de `AccountInfo`-component. */
interface AccountInfoProps {
	/** De weergegeven gebruikersnaam van het account (standaard `"Gebruikersnaam"`). */
	username?: string;
	/** Het weergegeven e-mailadres van het account (standaard `"E-mailadres"`). */
	email?: string;
	/**
	 * Optionele callback die wordt aangeroepen nadat de gebruiker een nieuwe avatar heeft gekozen.
	 *
	 * @param {string} newAvatarId - De unieke ID van de nieuw geselecteerde avatar.
	 */
	onSelectAvatar?: (newAvatarId: string) => void;
}

/**
 * Overzichtscomponent op het accountscherm die de huidige profielfoto, gebruikersnaam en het e-mailadres toont.
 * Biedt een knop om via de `SelectAvatar`-modal een nieuwe profielfoto te kiezen en slaat deze direct op in `SettingsContext`.
 *
 * @param {AccountInfoProps} props - De component-props.
 * @param {string} [props.username="Gebruikersnaam"] - De gebruikersnaam van het account.
 * @param {string} [props.email="E-mailadres"] - Het e-mailadres van het account.
 * @param {(newAvatarId: string) => void} [props.onSelectAvatar] - Optionele handler die wordt uitgevoerd bij het wijzigen van de avatar.
 * @returns {React.JSX.Element} Een sectie met accountgegevens, profielfoto en de modal voor avatarselectie.
 */
export default function AccountInfo({
	username = "Gebruikersnaam",
	email = "E-mailadres",
	onSelectAvatar,
}: AccountInfoProps) {
	const { theme, settings, updateSetting } = useSettings();
	const [modalVisible, setModalVisible] = useState(false);

	const handleAvatarChange = async (newId: string) => {
		await updateSetting("avatarId", newId);
		onSelectAvatar?.(newId);
	};

	return (
		<View style={styles.accountgegevensContainer}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Accountgegevens:</Text>

			<View style={styles.avatarRow}>
				<Image
					source={getAvatarSource(settings.avatarId)}
					style={[styles.avatarPreview, { borderColor: theme.border }]}
				/>
			</View>

			<View style={[styles.infoBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
				<Text style={[styles.infoText, { color: theme.text }]}>{username}</Text>
			</View>

			<View style={[styles.infoBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
				<Text style={[styles.infoText, { color: theme.text }]}>{email}</Text>
			</View>

			<Pressable
				style={[
					styles.button,
					{
						borderColor: theme.border,
						backgroundColor: theme.secondaryButtonBg,
					},
				]}
				onPress={() => setModalVisible(true)}
			>
				<Text style={[styles.buttonText, { color: theme.secondaryButtonText }]}>
					Profiel foto wijzigen
				</Text>
			</Pressable>

			<SelectAvatar
				visible={modalVisible}
				selectedAvatarId={settings.avatarId}
				onSelect={handleAvatarChange}
				onClose={() => setModalVisible(false)}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	accountgegevensContainer: {
		gap: 15,
		width: "100%",
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 5,
	},
	avatarRow: {
		alignItems: "center",
		marginBottom: 4,
	},
	avatarPreview: {
		width: 84,
		height: 84,
		borderRadius: 42,
		borderWidth: 2,
	},
	infoBox: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		paddingHorizontal: 12,
	},
	infoText: {
		fontSize: 14,
	},
	button: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonText: {
		fontSize: 15,
		fontWeight: "600",
	},
});