import { View, Text, StyleSheet } from "react-native";
import BigButton from "@/components/buttons/bigButton";
import { useSettings } from "@/context/SettingsContext";
import { buildWishlistShareUrl, shareWishlistLink } from "@/utils/share";

/** De props voor de `WishlistShareBox`-component. */
interface WishlistShareBoxProps {
	/** De unieke gebruikers-ID waarmee de persoonlijke verlanglijst-URL wordt opgebouwd. */
	userId: string;
}

/**
 * Component die de persoonlijke deep link van de gebruikersverlanglijst toont in een tekstvak
 * en een deelknop biedt om deze link via het systeem-deelmenu te versturen.
 *
 * @param {WishlistShareBoxProps} props - De component-props.
 * @param {string} props.userId - De unieke gebruikers-ID van de eigenaar van de verlanglijst.
 * @returns {React.JSX.Element} Een weergave met de gegenereerde verlanglijst-URL en deelknop.
 * @throws {Error} Gooit een fout vanuit `shareWishlistLink` (React Native `Share`-API) als het openen van het deelmenu mislukt.
 */
export default function WishlistShareBox({ userId }: WishlistShareBoxProps) {
	const { theme } = useSettings();
	const wishlistLink = userId ? buildWishlistShareUrl(userId) : "mediavault://wishlist";

	const handleShareLink = async () => {
		if (!userId) return;
		await shareWishlistLink(userId);
	};

	return (
		<View style={styles.linkContainer}>
			<View style={[styles.linkBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
				<Text style={[styles.linkText, { color: theme.text }]} numberOfLines={1}>
					{wishlistLink}
				</Text>
			</View>
			<BigButton text="Link delen" variant="dark" onPress={handleShareLink} />
		</View>
	);
}

const styles = StyleSheet.create({
	linkContainer: {
		gap: 10,
	},
	linkBox: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		paddingHorizontal: 12,
	},
	linkText: {
		fontSize: 14,
	},
});