import { Alert } from "react-native";

export function showFeatureUnavailable(featureName?: string): void {
	const message = featureName
		? `${featureName} is momenteel nog niet beschikbaar.`
		: "Deze functie is momenteel nog niet beschikbaar.";

	Alert.alert("Niet beschikbaar", message, [{ text: "OK" }]);
}