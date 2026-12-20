import { useState } from "react";
import { View, Text, Pressable, StyleSheet, TextInput } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface SearchProps {
	onSearch?: (text: string) => void;
	onChangeText?: (text: string) => void;
	placeholder?: string;
	showButton?: boolean;
}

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