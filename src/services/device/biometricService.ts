import * as LocalAuthentication from "expo-local-authentication";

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