export const MIN_PASSWORD_LENGTH = 6;

export function isValidEmail(email: string): boolean {
	return email.trim().includes("@");
}

export function validateLoginForm(email: string, password: string): string | null {
	if (!email.trim() || !password.trim()) {
		return "Vul zowel je e-mailadres als wachtwoord in.";
	}
	if (!isValidEmail(email)) {
		return "Voer een geldig e-mailadres in.";
	}
	return null;
}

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