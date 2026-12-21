import { Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `AddSelfTitle`-component. */
interface AddSelfTitleProps {
	/** De labeltekst die boven het invoerveld wordt weergegeven. */
	title: string;
}

/**
 * Veldlabelcomponent voor het formulier waarmee handmatig een boek wordt toegevoegd.
 * Toont een gestileerde titel boven een invoerveld en past de tekstkleur aan op het actieve kleurthema.
 *
 * @param {AddSelfTitleProps} props - De component-props.
 * @param {string} props.title - De tekst van het veldlabel.
 * @returns {React.JSX.Element} Een gestileerde `Text`-component als veldlabel.
 */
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