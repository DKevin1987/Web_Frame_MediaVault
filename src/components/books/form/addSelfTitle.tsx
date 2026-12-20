import { Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface AddSelfTitleProps {
	title: string;
}

export default function AddSelfTitle({ title }: AddSelfTitleProps) {
	const { theme } = useSettings();

	return <Text style={[styles.titelInput, { color: theme.text }]}>{title}</Text>;
}

const styles = StyleSheet.create({
	titelInput: {
		fontSize: 14,
		fontWeight: "700",
		marginBottom: 6,
		marginTop: 10,
	},
});