import { useSettings } from "@/context/SettingsContext";
import { exportSingleBookToPdf } from "@/services/device/pdfExportService";
import type { Book } from "@/types/book";
import { getErrorMessage } from "@/utils/error";
import { shareBook } from "@/utils/share";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

/** De props voor de `BookActions`-component. */
interface BookActionsProps {
	/** Het boekobject waarop de deel- en afdrukacties worden uitgevoerd. */
	book?: Book;
	/** Optionele callback die wordt aangeroepen wanneer de gebruiker op "Verwijderen uit collectie" drukt. */
	onDelete?: () => void;
	/** Optionele aangepaste handler voor het afdrukken; overschrijft de standaard PDF-export als deze is meegegeven. */
	onPrint?: () => void;
}

/**
 * Actiebalk onderaan een boekdetailpagina met knoppen om het boek te delen, af te drukken als PDF
 * of uit de collectie te verwijderen.
 * Handelt PDF-exportfouten zelf af via een `Alert`, terwijl fouten bij het delen via `shareBook` worden doorgegeven.
 *
 * @param {BookActionsProps} props - De component-props.
 * @param {Book} [props.book] - Het boek waarop de acties betrekking hebben.
 * @param {() => void} [props.onDelete] - Optionele handler voor het verwijderen van het boek.
 * @param {() => void} [props.onPrint] - Optionele aangepaste afdruk-handler.
 * @returns {React.JSX.Element} Een verticale rij met drie actieknoppen (`Delen`, `Afdrukken` en `Verwijderen uit collectie`).
 * @throws {Error} Gooit een fout vanuit `shareBook` (React Native `Share`-API) als het openen van het deelmenu mislukt.
 */
export default function BookActions({ book, onDelete, onPrint }: BookActionsProps) {
	const { theme, screenWidth } = useSettings();
	const [printing, setPrinting] = useState(false);

	const handleShare = async () => {
		if (!book) return;
		await shareBook(book);
	};

	const handlePrint = async () => {
		if (onPrint) {
			onPrint();
			return;
		}
		if (!book || printing) return;

		setPrinting(true);
		try {
			await exportSingleBookToPdf(book);
		} catch (err: unknown) {
			Alert.alert("Afdrukken mislukt", getErrorMessage(err));
		} finally {
			setPrinting(false);
		}
	};

	return (
		<View
			style={[
				styles.actionContainer,
				{
					width: screenWidth,
					maxWidth: screenWidth,
					backgroundColor: theme.background,
				},
			]}
		>
			<Pressable
				style={[
					styles.button,
					{
						backgroundColor: theme.primaryButtonBg,
						borderColor: theme.primaryButtonBg,
					},
				]}
				onPress={handleShare}
			>
				<Text style={[styles.buttonText, { color: theme.primaryButtonText }]}>Delen</Text>
			</Pressable>

			<Pressable
				style={[
					styles.button,
					{
						backgroundColor: theme.secondaryButtonBg,
						borderColor: theme.border,
						opacity: printing ? 0.7 : 1,
					},
				]}
				onPress={handlePrint}
				disabled={printing}
			>
				<Text style={[styles.buttonText, { color: theme.secondaryButtonText }]}>{printing ? "PDF maken..." : "Afdrukken"}</Text>
			</Pressable>

			<Pressable
				style={[
					styles.button,
					{
						backgroundColor: theme.secondaryButtonBg,
						borderColor: theme.danger,
					},
				]}
				onPress={onDelete}
			>
				<Text style={[styles.buttonText, { color: theme.danger }]}>Verwijderen uit collectie</Text>
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	actionContainer: {
		gap: 12,
		paddingHorizontal: 24,
		paddingBottom: 30,
		marginTop: "auto",
	},
	button: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonText: {
		fontSize: 15,
		fontWeight: "600",
	},
});
