import { ERROR_MESSAGES } from "@/constants/error-constants";


/**
 * Haalt veilig een leesbare foutmelding op uit een onbekend foutobject (bijv. vanuit een try-catch blok).
 * Controleert achtereenvolgens of het om een Error-instantie, een object met een 'message'-eigenschap of een tekststring gaat,
 * en valt anders terug op een standaard foutmelding.
 *
 * @param {unknown} error - De opgevangen fout waarvan de melding uitgelezen moet worden.
 * @param {string} [fallback=ERROR_MESSAGES.GENERAL.UNKNOWN] - De standaard foutmelding als er geen leesbaar bericht uit de fout gehaald kan worden.
 * @returns {string} De gevonden foutmelding of de opgegeven fallback-tekst.
 */
export function getErrorMessage(error: unknown, fallback: string = ERROR_MESSAGES.GENERAL.UNKNOWN): string {
	if (error instanceof Error && error.message) {
		return error.message;
	}
	if (typeof error === "object" && error !== null && "message" in error && typeof (error as { message: unknown }).message === "string") {
		return (error as { message: string }).message;
	}
	if (typeof error === "string" && error.trim().length > 0) {
		return error;
	}
	return fallback;
}