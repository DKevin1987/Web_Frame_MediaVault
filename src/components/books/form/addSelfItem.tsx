import { useSettings } from "@/context/SettingsContext";
import { StyleSheet, TextInput, type TextInputProps } from "react-native";
import AddSelfTitle from "./addSelfTitle";

/** De props voor de `AddSelfItem`-component (breidt standaard React Native `TextInputProps` uit). */
interface AddSelfItemProps extends TextInputProps {
	/** Het veldlabel dat boven het invoerveld wordt getoond via `AddSelfTitle`. */
	title: string;
	/** De huidige tekstwaarde van het invoerveld. */
	value: string;
	/**
	 * Callback die wordt aangeroepen wanneer de tekst in het invoerveld wijzigt.
	 *
	 * @param {string} text - De nieuw ingevoerde tekst.
	 */
	onChangeText: (text: string) => void;
}

/**
 * Formulier-invoercomponent bestaande uit een veldlabel (`AddSelfTitle`) en een gestileerde `TextInput`.
 * Ondersteunt zowel enkelregelige als meerregelige tekstinvoer (`multiline`) en past de kleuren aan op het actieve thema.
 *
 * @param {AddSelfItemProps} props - De component-props inclusief eventuele aanvullende `TextInputProps`.
 * @param {string} props.title - De labeltekst boven het invoerveld.
 * @param {string} props.value - De actuele waarde van het veld.
 * @param {(text: string) => void} props.onChangeText - Handler bij tekstwijzigingen.
 * @param {boolean} [props.multiline=false] - Geeft aan of het invoerveld meerdere regels ondersteunt (met grotere hoogte).
 * @returns {React.JSX.Element} Een veldlabel gecombineerd met een gestileerd tekstinvoerveld.
 */
export default function AddSelfItem({ title, value, onChangeText, multiline = false, ...rest }: AddSelfItemProps) {
	const { theme } = useSettings();

	return (
		<>
			<AddSelfTitle title={title} />
			<TextInput
				style={[
					styles.textinput,
					multiline && styles.multilineInput,
					{
						borderColor: theme.border,
						backgroundColor: theme.background,
						color: theme.text,
					},
				]}
				placeholderTextColor={theme.textSecondary}
				value={value}
				onChangeText={onChangeText}
				multiline={multiline}
				textAlignVertical={multiline ? "top" : "center"}
				{...rest}
			/>
		</>
	);
}

const styles = StyleSheet.create({
	textinput: {
		width: "100%",
		borderRadius: 8,
		borderWidth: 1.5,
		height: 44,
		paddingHorizontal: 12,
		fontSize: 15,
	},
	multilineInput: {
		height: 110,
		paddingVertical: 10,
	},
});
