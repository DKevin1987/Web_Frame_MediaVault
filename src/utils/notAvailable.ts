import { Alert } from "react-native";


/**
 * Toont een standaard melding (alert) aan de gebruiker dat een specifieke of algemene functie
 * momenteel nog niet beschikbaar is in de app.
 *
 * @param {string} [featureName] - De optionele naam van de functie die niet beschikbaar is.
 */
export function showFeatureUnavailable(featureName?: string): void {
	const message = featureName
		? `${featureName} is momenteel nog niet beschikbaar.`
		: "Deze functie is momenteel nog niet beschikbaar.";

	Alert.alert("Niet beschikbaar", message, [{ text: "OK" }]);
}