import { useState } from "react";
import { View, Text, Pressable, StyleSheet, TextInput } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de `Search`-component. */
interface SearchProps {
	/**
	 * Optionele callback die wordt aangeroepen wanneer de gebruiker op de zoekknop drukt of op het toetsenbord bevestigt.
	 *
	 * @param {string} text - De ingevoerde zoekterm.
	 */
	onSearch?: (text: string) => void;
	/**
	 * Optionele callback die direct bij elke tekstwijziging wordt aangeroepen (bijv. voor live filteren).
	 *
	 * @param {string} text - De actuele tekst in het invoerveld.
	 */
	onChangeText?: (text: string) => void;
	/** De placeholdertekst in het zoekveld (standaard `"Zoek op titel, auteur of ISBN"`). */
	placeholder?: string;
	/** Geeft aan of de grote zoekknop onder het invoerveld getoond wordt (standaard `true`). */
	showButton?: boolean;
}

/**
 * Herbruikbare zoekbalkcomponent met een tekstveld en een optionele zoekknop.
 * Ondersteunt zowel directe tekstupdates (`onChangeText`) als expliciete zoekacties via de knop of het toetsenbord (`onSearch`).
 *
 * @param {SearchProps} props - De component-props.
 * @param {(text: string) => void} [props.onSearch] - Optionele handler bij het bevestigen van de zoekopdracht.
 * @param {(text: string) => void} [props.onChangeText] - Optionele handler bij elke tekstwijziging.
 * @param {string} [props.placeholder="Zoek op titel, auteur of ISBN"] - De placeholdertekst van het invoerveld.
 * @param {boolean} [props.showButton=true] - Of de zoekknop onder het invoerveld wordt weergegeven.
 * @returns {React.JSX.Element} Een zoekinvoerveld met optionele zoekknop.
 */
export default function Search({
	onSearch,
	onChangeText,
	placeholder = "Zoek op titel, auteur of ISBN",
	showButton = true,
}: SearchProps) {
	const { theme } = useSettings();
	const [inputText, setInputText] = useState<string>("");

	const handleTextChange = (text: string) => {
		setInputText(text);
		if (onChangeText) {
			onChangeText(text);
		}
	};

	const handlePress = () => {
		if (onSearch) {
			onSearch(inputText);
		}
	};

	return (
		<View style={[styles.searchContainer, !showButton && styles.compactContainer]}>
			<TextInput
				style={[
					styles.searchBar,
					!showButton && styles.compactSearchBar,
					{
						borderColor: theme.border,
						backgroundColor: theme.background,
						color: theme.text,
					},
				]}
				placeholder={placeholder}
				placeholderTextColor={theme.textSecondary}
				autoCapitalize="none"
				value={inputText}
				onChangeText={handleTextChange}
				onSubmitEditing={handlePress}
				returnKeyType="search"
			/>

			{showButton && (
				<Pressable
					style={[
						styles.button,
						{
							backgroundColor: theme.primaryButtonBg,
							borderColor: theme.primaryButtonBg,
						},
					]}
					onPress={handlePress}
				>
					<Text style={[styles.buttonTextLight, { color: theme.primaryButtonText }]}>
						Zoek
					</Text>
				</Pressable>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	searchContainer: {
		marginBottom: 30,
		width: "100%",
		flexDirection: "column",
	},
	compactContainer: {
		marginBottom: 8,
	},
	searchBar: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 6,
		paddingHorizontal: 12,
		fontSize: 15,
		marginBottom: 16,
	},
	compactSearchBar: {
		marginBottom: 0,
	},
	button: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonTextLight: {
		fontSize: 15,
		fontWeight: "600",
	},
});