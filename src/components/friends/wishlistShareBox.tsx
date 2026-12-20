import { View, Text, StyleSheet } from "react-native";
import BigButton from "@/components/buttons/bigButton";
import { useSettings } from "@/context/SettingsContext";
import { buildWishlistShareUrl, shareWishlistLink } from "@/utils/share";

interface WishlistShareBoxProps {
	userId: string;
}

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