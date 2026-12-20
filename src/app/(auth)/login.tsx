import { AuthButton } from "@/components/auth/AuthButton";
import { AuthErrorMessage } from "@/components/auth/AuthErrorMessage";
import { AuthFooterLink } from "@/components/auth/AuthFooterLink";
import { AuthInput } from "@/components/auth/AuthInput";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useAuthForm } from "@/hooks/useAuthForm";
import { useBiometricUnlock } from "@/hooks/useBiometricUnlock";
import { validateLoginForm } from "@/utils/validation";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function LoginScreen() {
	const router = useRouter();
	const { theme, isDarkMode, settings } = useSettings();
	const { signIn } = useAuth();
	const { isLocked, unlockSession } = useBiometricUnlock();
	const { errorMessage, setErrorMessage, submitting, executeSubmit } = useAuthForm();

	const [email, setEmail] = useState<string>("");
	const [password, setPassword] = useState<string>("");

	const handleLogin = async () => {
		const validationError = validateLoginForm(email, password);

		await executeSubmit(validationError, async () => {
			const error = await signIn(email.trim(), password);
			if (error) {
				setErrorMessage(error);
				return false;
			}
			return true;
		});
	};

	const handleBiometricLogin = useCallback(async () => {
		setErrorMessage(null);
		await unlockSession((errMsg) => setErrorMessage(errMsg));
	}, [setErrorMessage, unlockSession]);

	useEffect(() => {
		if (isLocked) {
			handleBiometricLogin();
		}
	}, [isLocked, handleBiometricLogin]);

	const showAlternativeLogin = settings.biometricLogin || settings.pincodeLogin;

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<StatusBar style={isDarkMode ? "light" : "dark"} />

			<ScrollView
				showsVerticalScrollIndicator={false}
				style={styles.mainScroll}
				contentContainerStyle={styles.scrollContent}
				keyboardShouldPersistTaps="handled"
			>
				<View style={styles.logoContainer}>
					<View style={[styles.logoBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
						<Text style={[styles.logoText, { color: theme.textSecondary }]}>Logo</Text>
					</View>
					<Text style={[styles.appName, { color: theme.text }]}>MediaVault</Text>
				</View>

				<View style={styles.formContainer}>
					<AuthInput
						label="E-mailadres"
						placeholder="naam@voorbeeld.nl"
						keyboardType="email-address"
						autoCapitalize="none"
						editable={!submitting}
						value={email}
						onChangeText={setEmail}
					/>

					<AuthInput
						label="Wachtwoord"
						placeholder="••••••••"
						secureTextEntry
						editable={!submitting}
						value={password}
						onChangeText={setPassword}
						onSubmitEditing={handleLogin}
					/>

					<AuthErrorMessage message={errorMessage} />

					<AuthButton title="Inloggen" onPress={handleLogin} loading={submitting} />
				</View>

				{showAlternativeLogin && (
					<>
						<Text style={[styles.orText, { color: theme.textSecondary }]}>of</Text>
						<View style={styles.biometricContainer}>
							{settings.biometricLogin && (
								<AuthButton title="Vingerafdruk / Face ID" variant="secondary" onPress={handleBiometricLogin} />
							)}
							{settings.pincodeLogin && <AuthButton title="Pincode gebruiken" variant="secondary" />}
						</View>
					</>
				)}

				<AuthFooterLink text="Nog geen account? Registreren" onPress={() => router.push("/register")} />
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, paddingHorizontal: 24 },
	mainScroll: { flex: 1, width: "100%" },
	scrollContent: { flexGrow: 1, justifyContent: "center", paddingVertical: 40 },
	logoContainer: { alignItems: "center", marginBottom: 30 },
	logoBox: {
		width: 80,
		height: 80,
		borderWidth: 2,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: 12,
	},
	logoText: { fontSize: 14 },
	appName: { fontSize: 26, fontWeight: "700" },
	formContainer: { width: "100%" },
	orText: { textAlign: "center", marginVertical: 16, fontSize: 14 },
	biometricContainer: { width: "100%", gap: 10 },
});
