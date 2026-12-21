/** De minimaal vereiste lengte voor een wachtwoord. */
export const MIN_PASSWORD_LENGTH = 6;

/**
 * Controleert globaal of een tekstveld een geldig e-mailadres lijkt te zijn
 * door te checken op de aanwezigheid van een apenstaartje (@).
 *
 * @param {string} email - Het te controleren e-mailadres.
 * @returns {boolean} `true` als het e-mailadres een '@' bevat, anders `false`.
 */
export function isValidEmail(email: string): boolean {
	return email.trim().includes("@");
}

/**
 * Valideert de invoervelden van het inlogformulier.
 * Controleert of beide velden zijn ingevuld en of het e-mailadres geldig is.
 *
 * @param {string} email - Het ingevoerde e-mailadres.
 * @param {string} password - Het ingevoerde wachtwoord.
 * @returns {string | null} Een Nederlandse foutmelding als de validatie faalt, of `null` als alles geldig is.
 */
export function validateLoginForm(email: string, password: string): string | null {
	if (!email.trim() || !password.trim()) {
		return "Vul zowel je e-mailadres als wachtwoord in.";
	}
	if (!isValidEmail(email)) {
		return "Voer een geldig e-mailadres in.";
	}
	return null;
}

/**
 * Valideert alle invoervelden van het registratieformulier.
 * Controleert de gebruikersnaam, het e-mailadres, de wachtwoordlengte en of de wachtwoorden overeenkomen.
 *
 * @param {string} userName - De gekozen gebruikersnaam.
 * @param {string} email - Het ingevoerde e-mailadres.
 * @param {string} password - Het gekozen wachtwoord.
 * @param {string} confirmPassword - De herhaling van het wachtwoord ter bevestiging.
 * @returns {string | null} Een Nederlandse foutmelding bij ongeldige invoer, of `null` als het formulier geldig is.
 */
export function validateRegisterForm(
	userName: string,
	email: string,
	password: string,
	confirmPassword: string
): string | null {
	if (!userName.trim()) {
		return "Kies een gebruikersnaam.";
	}
	if (!email.trim() || !isValidEmail(email)) {
		return "Voer een geldig e-mailadres in.";
	}
	if (password.length < MIN_PASSWORD_LENGTH) {
		return `Je wachtwoord moet minimaal ${MIN_PASSWORD_LENGTH} tekens bevatten.`;
	}
	if (password !== confirmPassword) {
		return "De ingevoerde wachtwoorden komen niet overeen.";
	}
	return null;
}