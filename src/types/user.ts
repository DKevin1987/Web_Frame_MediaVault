/**
 * Vertegenwoordigt een geregistreerde gebruiker binnen de applicatie,
 * inclusief basisgegevens, gekozen avatar en privacy-instellingen voor het profiel.
 *
 */
export default interface User {
	id: string; 				// Aangepast van number naar string (Supabase Auth UUID)
	userName: string;
	email: string;
	avatarId?: string; 			// Bijv. "avatar_01" t/m "avatar_18"
	showWishlist: boolean; 		// Privacy-instelling: mag verlanglijst gezien worden?
	showStatistics: boolean; 	// Privacy-instelling: mogen statistieken gezien worden?
	showFriends: boolean; 		// Privacy-instelling: mag vriendenlijst gezien worden?
}