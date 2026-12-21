import { supabase } from "@/services/supabase/supabase";

/**
 * Verstuurt een e-mail via Supabase Auth waarmee de gebruiker zijn of haar wachtwoord kan herstellen.
 *
 * @param {string} email - Het e-mailadres van het account waarvoor het wachtwoord hersteld moet worden.
 * @returns {Promise<void>} Een promise die wordt afgerond zodra de herstel-e-mail succesvol is verzonden.
 * @throws {AuthError} Gooit een fout vanuit Supabase Auth als het verzenden van de herstel-e-mail mislukt (bijv. door een ongeldig e-mailadres of rate-limiting).
 */
export async function requestPasswordResetEmail(email: string): Promise<void> {
	const { error } = await supabase.auth.resetPasswordForEmail(email);
	if (error) throw error;
}

/**
 * Verwijdert het account en de bijbehorende gegevens van de momenteel ingelogde gebruiker
 * door de `delete_user` RPC-functie in Supabase aan te roepen.
 *
 * @returns {Promise<void>} Een promise die wordt afgerond zodra het gebruikersaccount is verwijderd.
 * @throws {PostgrestError} Gooit een fout vanuit Supabase als het uitvoeren van de `delete_user` RPC-functie mislukt.
 */
export async function deleteCurrentUserAccount(): Promise<void> {
	const { error } = await supabase.rpc("delete_user");
	if (error) throw error;
}