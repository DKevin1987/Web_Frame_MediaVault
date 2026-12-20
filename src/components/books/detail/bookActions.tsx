import { useSettings } from "@/context/SettingsContext";
import { exportSingleBookToPdf } from "@/services/device/pdfExportService";
import type { Book } from "@/types/book";
import { getErrorMessage } from "@/utils/error";
import { shareBook } from "@/utils/share";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

interface BookActionsProps {
	book?: Book;
	onDelete?: () => void;
	onPrint?: () => void;
}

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
