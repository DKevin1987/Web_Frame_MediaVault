import { getAvatarSource } from "@/constants/avatars";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { supabase } from "@/services/supabase/supabase";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import SelectAvatar from "./selectAvatar";

/** De props voor de `AccountInfo`-component. */
interface AccountInfoProps {
	/** Optionele gebruikersnaam; valt terug op `user.userName` uit `AuthContext`. */
	username?: string;
	/** Optionele e-mailadres; valt terug op `user.email` uit `AuthContext`. */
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
 * Biedt een knop om via de `SelectAvatar`-modal een nieuwe profielfoto te kiezen en slaat deze op in Supabase en `SettingsContext`.
 */
export default function AccountInfo({ username, email, onSelectAvatar }: AccountInfoProps) {
	const { theme, settings, updateSetting } = useSettings();
	const { user, refreshProfile } = useAuth();
	const [modalVisible, setModalVisible] = useState(false);

	// Gebruik meegegeven props of val terug op de gegevens van de ingelogde gebruiker
	const activeUsername = username || user?.userName || "Gebruikersnaam";
	const activeEmail = email || user?.email || "E-mailadres";
	const activeAvatar = user?.avatarId ?? settings.avatarId;

	const handleAvatarChange = async (newId: string) => {
		// 1. Update lokaal in SettingsContext voor directe feedback
		await updateSetting("avatarId", newId);

		// 2. Sla op in Supabase zodat het profiel & vriendenlijst ook up-to-date zijn
		if (user?.id) {
			const { error } = await supabase.from("profiles").update({ avatar_id: newId }).eq("id", user.id);

			if (!error) {
				await refreshProfile();
			} else {
				console.error("Fout bij opslaan avatar in Supabase:", error.message);
			}
		}

		onSelectAvatar?.(newId);
	};

	return (
		<View style={styles.accountgegevensContainer}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Accountgegevens:</Text>

			<View style={styles.avatarRow}>
				<Image source={getAvatarSource(activeAvatar)} style={[styles.avatarPreview, { borderColor: theme.border }]} />
			</View>

			<View style={[styles.infoBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
				<Text style={[styles.infoText, { color: theme.text }]}>{activeUsername}</Text>
			</View>

			<View style={[styles.infoBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
				<Text style={[styles.infoText, { color: theme.text }]}>{activeEmail}</Text>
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
				<Text style={[styles.buttonText, { color: theme.secondaryButtonText }]}>Profiel foto wijzigen</Text>
			</Pressable>

			<SelectAvatar
				visible={modalVisible}
				selectedAvatarId={activeAvatar}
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