
/**
 * Gecentraliseerde verzameling van alle Nederlandstalige foutmeldingen in de applicatie,
 * gegroepeerd per domein (`BOOK`, `DATABASE`, `AUTH`, `GENERAL`, `SEARCH` en `FRIENDS`).
 * Bevat zowel vaste meldingen als hulpfuncties voor dynamische foutberichten (zoals API-statuscodes en wachtwoordlengtes).
 *
 * @type {{ readonly BOOK: { readonly ALREADY_EXISTS: "Dit boek staat al in je collectie."; readonly SAVE_FAILED: "Kon het boek niet opslaan in je collectie."; readonly TITLE_REQUIRED: "Vul minstens de titel van het boek in."; ... 5 more ...; readonly DELETE_FAILED: "Kon boek niet verwijderen."; }; ... 4 more ...; readonly FR...}
 */
export const ERROR_MESSAGES = {
	BOOK: {
		ALREADY_EXISTS: "Dit boek staat al in je collectie.",
		SAVE_FAILED: "Kon het boek niet opslaan in je collectie.",
		TITLE_REQUIRED: "Vul minstens de titel van het boek in.",
		NOT_SELECTED: "Geen boek geselecteerd.",
		NOT_FOUND: "Boek niet gevonden.",
		FETCH_FAILED: "Kon boeken niet ophalen.",
		SEARCH_FAILED: "Fout tijdens zoeken in collectie.",
		UPDATE_STATUS_FAILED: "Kon boekstatus niet bijwerken.",
		DELETE_FAILED: "Kon boek niet verwijderen.",
	},
	DATABASE: {
		INIT_FAILED: "Database kon niet worden gestart.",
	},
	AUTH: {
		NOT_LOGGED_IN: "Je moet ingelogd zijn om deze actie uit te voeren.",
		MISSING_CREDENTIALS: "Vul zowel je e-mailadres als wachtwoord in.",
		INVALID_EMAIL: "Voer een geldig e-mailadres in.",
		USERNAME_REQUIRED: "Kies een gebruikersnaam.",
		PASSWORD_TOO_SHORT: (min: number) =>
			`Je wachtwoord moet minimaal ${min} tekens bevatten.`,
		PASSWORD_MISMATCH: "De ingevoerde wachtwoorden komen niet overeen.",
		CONTEXT_MISSING: "useAuth moet binnen een AuthProvider worden gebruikt.",
	},
	GENERAL: {
		UNKNOWN: "Er is een onbekende fout opgetreden.",
	},
	SEARCH: {
		API_ERROR: (status: number) => `API fout (${status})`,
		FAILED: "Er ging iets mis bij het zoeken.",
		CONTEXT_MISSING: "useBookSearch moet binnen een BookSearchProvider gebruikt worden.",
	},
	FRIENDS: {
		FETCH_FAILED: "Kon vriendenlijst niet ophalen.",
		RESPOND_FAILED: "Kon het vriendschapsverzoek niet verwerken.",
		SEARCH_FAILED: "Kon geen gebruikers zoeken.",
		REQUEST_FAILED: "Kon het vriendschapsverzoek niet versturen.",
		ALREADY_EXISTS: "Je hebt al een verzoek gestuurd of bent al bevriend.",
		INVALID_QR: "Ongeldige vriendcode of link gescand.",
		SELF_ADD: "Je kunt jezelf niet als vriend toevoegen.",
		CONTEXT_MISSING: "useFriends moet binnen een FriendsProvider worden gebruikt.",
	},
} as const;