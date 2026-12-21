import * as LocalAuthentication from "expo-local-authentication";


/**
 * Voert biometrische verificatie uit (zoals vingerafdruk- of gezichtsherkenning) om de app te ontgrendelen.
 * Controleert vooraf of het apparaat geschikte hardware heeft en of er biometrische gegevens zijn geregistreerd,
 * en start daarna de systeem-authenticatieprompt.
 *
 * @returns {Promise<{
 * 	success: boolean;
 * 	error?: string;
 * }>} Een promise met een object dat aangeeft of de verificatie is geslaagd (`success`), met bij falen een Nederlandse foutmelding (`error`).
 */
export async function authenticateWithBiometrics(): Promise<{
	success: boolean;
	error?: string;
}> {
	const hasHardware = await LocalAuthentication.hasHardwareAsync();
	if (!hasHardware) {
		return {
			success: false,
			error: "Dit apparaat ondersteunt geen vingerafdruk- of gezichtsherkenning.",
		};
	}

	const isEnrolled = await LocalAuthentication.isEnrolledAsync();
	if (!isEnrolled) {
		return {
			success: false,
			error: "Er is nog geen vingerafdruk of gezicht ingesteld op dit apparaat.",
		};
	}

	const result = await LocalAuthentication.authenticateAsync({
		promptMessage: "Ontgrendel MediaVault",
		cancelLabel: "Annuleren",
		fallbackLabel: "Gebruik toegangscode",
	});

	if (!result.success) {
		return {
			success: false,
			error: "Biometrische verificatie geannuleerd of mislukt.",
		};
	}

	return { success: true };
}