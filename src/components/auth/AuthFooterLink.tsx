import { Pressable, Text, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `AuthFooterLink`-component. */
interface AuthFooterLinkProps {
	/** De onderstreepte linktekst die onderaan het authenticatiescherm wordt getoond. */
	text: string;
	/** Callback die wordt aangeroepen wanneer de gebruiker op de link drukt. */
	onPress: () => void;
}

/**
 * Gecentreerde, onderstreepte tekstlink onderaan authenticatieschermen
 * (bijv. om te wisselen tussen het inlog- en registratiescherm).
 *
 * @param {AuthFooterLinkProps} props - De component-props.
 * @param {string} props.text - De tekst van de link.
 * @param {() => void} props.onPress - Handler bij het indrukken van de link.
 * @returns {React.JSX.Element} Een klikbare, gecentreerde tekstlink.
 */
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