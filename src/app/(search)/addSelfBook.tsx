import BookBadge from "@/components/books/bookBadge";
import AddArrayInput from "@/components/books/form/addArrayInput";
import AddSelfItem from "@/components/books/form/addSelfItem";
import BigButton from "@/components/buttons/bigButton";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import { useSettings } from "@/context/SettingsContext";
import { useAddBookForm } from "@/hooks/useAddBookForm";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

export default function AddSelfScreen() {
	const { theme, isDarkMode } = useSettings();
	const { form, updateField, saving, saveBook } = useAddBookForm();

	const handleSave = async () => {
		const result = await saveBook();
		if (!result) return;

		if (!result.success) {
			Alert.alert(result.errorTitle, result.message);
			return;
		}

		Alert.alert("Opgeslagen!", `"${result.title}" is toegevoegd aan je collectie.`, [{ text: "OK", onPress: () => router.back() }]);
	};

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<StatusBar style={isDarkMode ? "light" : "dark"} />
			<ScreenTitleWithBack />

			<ScrollView
				showsVerticalScrollIndicator={false}
				style={styles.mainScroll}
				contentContainerStyle={styles.scrollContent}
				keyboardShouldPersistTaps="handled"
			>
				{/* Titel & Ondertitel */}
				<AddSelfItem
					title="Titel *"
					placeholder="Bijv. De Avonden"
					value={form.title}
					onChangeText={(val) => updateField("title", val)}
				/>
				<AddSelfItem
					title="Ondertitel"
					placeholder="Optionele ondertitel"
					value={form.subtitle}
					onChangeText={(val) => updateField("subtitle", val)}
				/>

				{/* Dynamische Auteurs Array (+ knop) */}
				<AddArrayInput
					title="Auteur(s)"
					placeholder="Naam van auteur"
					values={form.authors}
					onChangeValues={(val) => updateField("authors", val)}
				/>

				{/* Uitgever & Datum */}
				<AddSelfItem
					title="Uitgever"
					placeholder="Bijv. De Bezige Bij"
					value={form.publisher}
					onChangeText={(val) => updateField("publisher", val)}
				/>
				<AddSelfItem
					title="Uitgeefdatum"
					placeholder="Bijv. 2023 of 2023-05-12"
					value={form.publishedDate}
					onChangeText={(val) => updateField("publishedDate", val)}
				/>

				{/* ISBN, Pagina's & Taal */}
				<AddSelfItem
					title="ISBN"
					placeholder="ISBN-10 of ISBN-13"
					keyboardType="numeric"
					value={form.isbn}
					onChangeText={(val) => updateField("isbn", val)}
				/>
				<AddSelfItem
					title="Aantal pagina's"
					placeholder="Bijv. 320"
					keyboardType="numeric"
					value={form.pageCount}
					onChangeText={(val) => updateField("pageCount", val)}
				/>
				<AddSelfItem
					title="Taal"
					placeholder="Bijv. NL of EN"
					autoCapitalize="characters"
					maxLength={5}
					value={form.language}
					onChangeText={(val) => updateField("language", val)}
				/>

				{/* Dynamische Genres Array (+ knop) */}
				<AddArrayInput
					title="Genre(s)"
					placeholder="Bijv. Roman, Thriller"
					values={form.categories}
					onChangeValues={(val) => updateField("categories", val)}
				/>

				{/* Beschrijving */}
				<AddSelfItem
					title="Beschrijving"
					placeholder="Korte samenvatting of notities..."
					value={form.description}
					onChangeText={(val) => updateField("description", val)}
					multiline
				/>

				{/* Hergebruikte Status Selectie */}
				<View style={styles.statusWrapper}>
					<Text style={[styles.titelInput, { color: theme.text }]}>Status</Text>
					<BookBadge selectedStatus={form.status} onSelectStatus={(val) => updateField("status", val)} />
				</View>

				{/* Actieknoppen */}
				<View style={styles.buttonGroup}>
					<BigButton text={saving ? "Opslaan..." : "Opslaan"} variant="dark" onPress={handleSave} />
					<BigButton text="Annuleren" variant="light" onPress={() => router.back()} />
				</View>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	mainScroll: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		paddingBottom: 40,
	},
	statusWrapper: {
		marginTop: 10,
	},
	titelInput: {
		fontSize: 14,
		fontWeight: "700",
		marginBottom: 8,
	},
	buttonGroup: {
		marginTop: 20,
		gap: 12,
	},
});
