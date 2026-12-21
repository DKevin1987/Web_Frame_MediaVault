import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import BigButton from "@/components/buttons/bigButton";
import { useSettings } from "@/context/SettingsContext";
import { useAuth } from "@/context/AuthContext";
import { shareWishlistLink } from "@/utils/share";

/**
 * Overzichtscomponent op het startscherm met snelle actieknoppen voor veelgebruikte functies:
 * barcodes scannen, boeken zoeken, handmatig toevoegen, en (afhankelijk van de privacy-instellingen)
 * de verlanglijst delen of een vriend toevoegen.
 *
 * @returns {React.JSX.Element} Een sectie met snelkoppelingsknoppen afgestemd op de actieve instellingen.
 */
export default function FastAction() {
	const router = useRouter();
	const { theme, settings } = useSettings();
	const { session } = useAuth();

	const handleShareWishlist = async () => {
		const userId = session?.user.id;
		if (!userId) return;

		try {
			await shareWishlistLink(userId);
		} catch (error) {
			console.error("Fout bij delen van verlanglijst:", error);
		}
	};

	return (
		<View style={styles.acties}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Snelle acties</Text>

			<View style={styles.buttonContainer}>
				<BigButton
					text="Barcode scannen"
					variant="dark"
					onPress={() => router.push("/scan")}
				/>

				<BigButton
					text="Zoeken"
					variant="dark"
					onPress={() => router.push("/search")}
				/>

				<BigButton
					text="Handmatig toevoegen"
					variant="light"
					onPress={() => router.push("/addSelfBook")}
				/>

				{settings.showWishlist && (
					<BigButton
						text="Verlanglijst delen"
						variant="light"
						onPress={handleShareWishlist}
					/>
				)}

				{settings.showFriends && (
					<BigButton
						text="Voeg vriend toe"
						variant="light"
						onPress={() => router.push("/addFriend")}
					/>
				)}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	sectionTitle: {
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 12,
	},
	acties: {
		width: "100%",
	},
	buttonContainer: {
		width: "100%",
		gap: 12,
	},
});