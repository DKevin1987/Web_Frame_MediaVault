import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { authenticateWithBiometrics } from "@/services/device/biometricService";
import { useCallback } from "react";
import { Alert } from "react-native";

export function useBiometricUnlock() {
	const { session, isBiometricUnlocked, unlockWithBiometrics } = useAuth();
	const { settings, updateSetting } = useSettings();

	const isLocked = Boolean(session) && settings.biometricLogin && !isBiometricUnlocked;

	// Voor login.tsx: ontgrendel bestaande sessie met vingerafdruk / Face ID
	const unlockSession = useCallback(
		async (onError?: (message: string) => void): Promise<boolean> => {
			if (!session) {
				Alert.alert("Eerst handmatig inloggen", "Log eerst één keer in met je e-mailadres en wachtwoord om je sessie te koppelen.");
				return false;
			}

			const result = await authenticateWithBiometrics();
			if (!result.success) {
				if (result.error && onError) {
					onError(result.error);
				}
				return false;
			}

			unlockWithBiometrics();
			return true;
		},
		[session, unlockWithBiometrics],
	);

	// Voor account.tsx: schakel biometrische login aan (met test) of uit
	const toggleBiometricSetting = useCallback(async () => {
		const nextValue = !settings.biometricLogin;

		if (!nextValue) {
			await updateSetting("biometricLogin", false);
			return;
		}

		const result = await authenticateWithBiometrics();
		if (!result.success) {
			Alert.alert("Biometrie niet beschikbaar", result.error ?? "Biometrische verificatie is mislukt.");
			return;
		}

		unlockWithBiometrics();
		await updateSetting("biometricLogin", true);
		Alert.alert("Ingeschakeld", "Biometrisch inloggen is geactiveerd.");
	}, [settings.biometricLogin, updateSetting, unlockWithBiometrics]);

	return {
		isLocked,
		unlockSession,
		toggleBiometricSetting,
	};
}
