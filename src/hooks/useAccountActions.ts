import { useAuth } from "@/context/AuthContext";
import { useLibrary } from "@/context/LibraryContext";
import { exportBooksToPdf } from "@/services/device/pdfExportService";
import { deleteCurrentUserAccount, requestPasswordResetEmail } from "@/services/supabase/accountService";
import { getErrorMessage } from "@/utils/error";
import { useCallback, useState } from "react";
import { Alert } from "react-native";


/**
 * Custom React hook die alle account-gerelateerde gebruikersacties en bevestigingsdialogen beheert.
 * Biedt functies voor het exporteren van de boekencollectie naar PDF, het aanvragen van een wachtwoordherstel-e-mail,
 * uitloggen en het definitief verwijderen van het gebruikersaccount, en houdt ondertussen een gezamenlijke laadstatus (`busy`) bij.
 *
 * @returns {{
 *   busy: boolean;
 *   handleExport: () => Promise<void>;
 *   handleChangePassword: () => void;
 *   handleLogout: () => void;
 *   handleDeleteAccount: () => void;
 * }} Een object met de laadstatus (`busy`) en de handlerfuncties `handleExport`, `handleChangePassword`, `handleLogout` en `handleDeleteAccount`.
 */
export function useAccountActions() {
	const { user, session, signOut } = useAuth();
	const { books, clearLibraryData  } = useLibrary();
	const [busy, setBusy] = useState(false);

	const handleExport = useCallback(async () => {
		if (busy) return;

		if (books.length === 0) {
			Alert.alert("Geen boeken", "Je collectie is nog leeg om te exporteren.");
			return;
		}

		setBusy(true);
		try {
			await exportBooksToPdf(books);
		} catch (err: unknown) {
			Alert.alert("Export mislukt", getErrorMessage(err));
		} finally {
			setBusy(false);
		}
	}, [books, busy]);

	const handleChangePassword = useCallback(() => {
		const email = user?.email ?? session?.user.email;
		if (!email) {
			Alert.alert("Niet beschikbaar", "Geen e-mailadres gevonden voor dit account.");
			return;
		}

		Alert.alert("Wachtwoord wijzigen", `Wil je een e-mail ontvangen op ${email} om je wachtwoord opnieuw in te stellen?`, [
			{ text: "Annuleren", style: "cancel" },
			{
				text: "Verstuur e-mail",
				onPress: async () => {
					if (busy) return;
					setBusy(true);
					try {
						await requestPasswordResetEmail(email);
						Alert.alert("E-mail verstuurd", `Controleer je inbox (${email}) om je wachtwoord te wijzigen.`);
					} catch (err: unknown) {
						Alert.alert("Fout", getErrorMessage(err));
					} finally {
						setBusy(false);
					}
				},
			},
		]);
	}, [user?.email, session?.user.email, busy]);

	const handleLogout = useCallback(() => {
		Alert.alert("Uitloggen", "Weet je zeker dat je wilt uitloggen?", [
			{ text: "Annuleren", style: "cancel" },
			{
				text: "Uitloggen",
				style: "destructive",
				onPress: async () => {
					await signOut();
				},
			},
		]);
	}, [signOut]);

	const handleDeleteAccount = useCallback(() => {
	if (!session?.user.id) return;

	Alert.alert(
		"Account verwijderen",
		"Weet je zeker dat je je account en al je lokale en cloudgegevens definitief wilt verwijderen? Dit kan niet ongedaan worden gemaakt.",
		[
			{ text: "Annuleren", style: "cancel" },
			{
				text: "Definitief verwijderen",
				style: "destructive",
				onPress: async () => {
					if (busy) return;
					setBusy(true);
					try {
						await deleteCurrentUserAccount();
						await clearLibraryData();
						await signOut();
					} catch (err: unknown) {
						Alert.alert(
							"Verwijderen mislukt",
							getErrorMessage(
								err,
								"Zorg dat de RPC-functie 'delete_user' is ingesteld in Supabase."
							)
						);
					} finally {
						setBusy(false);
					}
				},
			},
		]
	);
}, [session?.user.id, busy, clearLibraryData, signOut]);

	return {
		busy,
		handleExport,
		handleChangePassword,
		handleLogout,
		handleDeleteAccount,
	};
}

function clearLibraryData() {
	throw new Error("Function not implemented.");
}
