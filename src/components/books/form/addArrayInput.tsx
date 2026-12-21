import { useSettings } from "@/context/SettingsContext";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import AddSelfTitle from "./addSelfTitle";

/** De props voor de `AddArrayInput`-component. */
interface AddArrayInputProps {
	/** Het veldlabel dat boven de lijst met invoervelden wordt getoond via `AddSelfTitle`. */
	title: string;
	/** De lijst met huidige tekstwaarden voor elk invoerveld. */
	values: string[];
	/** De basis-placeholdertekst voor elk invoerveld (wordt bij meerdere velden aangevuld met een volgnummer). */
	placeholder: string;
	/**
	 * Callback die wordt aangeroepen wanneer een waarde wijzigt, of wanneer een veld wordt toegevoegd of verwijderd.
	 *
	 * @param {string[]} updated - De bijgewerkte lijst met tekstwaarden.
	 */
	onChangeValues: (updated: string[]) => void;
}

/**
 * Dynamische formuliercomponent voor het invoeren van een lijst met tekstwaarden (zoals meerdere auteurs of categorieën).
 * Toont een veldlabel en een lijst met tekstvelden, waarbij de eerste rij een `+`-knop heeft om extra velden toe te voegen
 * en vervolgrijen een `-`-knop hebben om het veld te verwijderen (er blijft altijd minimaal één veld over).
 *
 * @param {AddArrayInputProps} props - De component-props.
 * @param {string} props.title - De labeltekst boven de invoervelden.
 * @param {string[]} props.values - De huidige array van invoerwaarden.
 * @param {string} props.placeholder - De placeholdertekst per invoerveld.
 * @param {(updated: string[]) => void} props.onChangeValues - Handler bij wijzigingen in de lijst van waarden.
 * @returns {React.JSX.Element} Een veldlabel gevolgd door één of meer invoervelden met toevoeg-/verwijderknoppen.
 */
export default function AddArrayInput({ title, values, placeholder, onChangeValues }: AddArrayInputProps) {
	const { theme } = useSettings();

	const handleUpdateItem = (text: string, index: number) => {
		const copy = [...values];
		copy[index] = text;
		onChangeValues(copy);
	};

	const handleAddField = () => {
		onChangeValues([...values, ""]);
	};

	const handleRemoveField = (index: number) => {
		const copy = values.filter((_, i) => i !== index);
		onChangeValues(copy.length > 0 ? copy : [""]);
	};

	return (
		<View style={styles.wrapper}>
			<AddSelfTitle title={title} />

			{values.map((item, index) => (
				<View key={index} style={styles.row}>
					<TextInput
						style={[
							styles.textinput,
							{
								borderColor: theme.border,
								backgroundColor: theme.background,
								color: theme.text,
							},
						]}
						placeholder={`${placeholder}${values.length > 1 ? ` ${index + 1}` : ""}`}
						placeholderTextColor={theme.textSecondary}
						value={item}
						onChangeText={(text) => handleUpdateItem(text, index)}
					/>

					{/* Eerste rij heeft een '+' knop, extra rijen hebben een '-' knop */}
					{index === 0 ? (
						<Pressable
							style={[
								styles.actionButton,
								{
									backgroundColor: theme.primaryButtonBg,
									borderColor: theme.primaryButtonBg,
								},
							]}
							onPress={handleAddField}
						>
							<Text style={[styles.actionText, { color: theme.primaryButtonText }]}>+</Text>
						</Pressable>
					) : (
						<Pressable
							style={[
								styles.actionButton,
								{
									backgroundColor: theme.surface,
									borderColor: theme.border,
								},
							]}
							onPress={() => handleRemoveField(index)}
						>
							<Text style={[styles.actionText, { color: theme.danger }]}>-</Text>
						</Pressable>
					)}
				</View>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		width: "100%",
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		marginBottom: 8,
	},
	textinput: {
		flex: 1,
		borderRadius: 8,
		borderWidth: 1.5,
		height: 44,
		paddingHorizontal: 12,
		fontSize: 15,
	},
	actionButton: {
		width: 44,
		height: 44,
		borderRadius: 8,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	actionText: {
		fontSize: 22,
		fontWeight: "700",
		lineHeight: 24,
	},
});
