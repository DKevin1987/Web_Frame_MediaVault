/**
 * Zet een JSON-gecodeerde tekststring veilig om naar een array van strings.
 * Geeft een lege array terug als de invoer leeg is, ongeldige JSON bevat of geen array oplevert.
 *
 * @param {string | null} [value] - De optionele JSON-string die omgezet moet worden.
 * @returns {string[]} De geparste array van strings, of een lege array bij foutieve of lege invoer.
 */
export function parseJsonArray(value?: string | null): string[] {
	if (!value) return [];

	try {
		const parsed = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}