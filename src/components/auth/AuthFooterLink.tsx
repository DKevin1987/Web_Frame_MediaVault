import { Pressable, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface AuthFooterLinkProps {
	text: string;
	onPress: () => void;
}

export function AuthFooterLink({ text, onPress }: AuthFooterLinkProps) {
	const { theme } = useSettings();

	return (
		<Pressable style={styles.link} onPress={onPress}>
			<Text style={[styles.linkText, { color: theme.textSecondary }]}>{text}</Text>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	link: {
		marginTop: 24,
		alignItems: "center",
		width: "100%",
	},
	linkText: {
		fontSize: 13,
		textDecorationLine: "underline",
	},
});