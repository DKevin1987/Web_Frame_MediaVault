import { AuthButton } from "@/components/auth/AuthButton";
import { AuthErrorMessage } from "@/components/auth/AuthErrorMessage";
import { AuthFooterLink } from "@/components/auth/AuthFooterLink";
import { AuthInput } from "@/components/auth/AuthInput";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useAuthForm } from "@/hooks/useAuthForm";
import { isValidEmail, MIN_PASSWORD_LENGTH, validateRegisterForm } from "@/utils/validation";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function RegisterScreen() {
	const router = useRouter();
	const { theme, isDarkMode, screenWidth } = useSettings();
	const { signUp } = useAuth();
	const { errorMessage, setErrorMessage, submitting, executeSubmit } = useAuthForm();

	const [userName, setUserName] = useState<string>("");
	const [email, setEmail] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const [confirmPassword, setConfirmPassword] = useState<string>("");
	const [confirmationSent, setConfirmationSent] = useState<boolean>(false);

	const isEmailInvalid = email.length > 0 && !isValidEmail(email);
	const isPasswordTooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
	const isPasswordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

	const handleRegister = async () => {
		const validationError = validateRegisterForm(userName, email, password, confirmPassword);

		await executeSubmit(validationError, async () => {
			const { error, needsConfirmation } = await signUp(email.trim(), password, userName.trim());

			if (error) {
				setErrorMessage(error);
				return false;
			}

			if (needsConfirmation) {
				setConfirmationSent(true);
				return true;
			}

			// Geen router.replace("/") nodig: RootNavigator in _layout.tsx stuurt je
			// automatisch naar de bewaarde deep link of naar "/".
			return true;
		});
	};

	if (confirmationSent) {
		return (
			<View style={[styles.container, styles.centered, { backgroundColor: theme.background }]}>
				<StatusBar style={isDarkMode ? "light" : "dark"} />
				<Text style={[styles.confirmationTitle, { color: theme.text }]}>Controleer je e-mail</Text>
				<Text style={[styles.confirmationText, { color: theme.textSecondary }]}>
					We hebben een bevestigingslink gestuurd naar <Text style={{ fontWeight: "700", color: theme.text }}>{email}</Text>. Klik
					op de link in de e-mail om je account te activeren.
				</Text>
				<AuthButton title="Terug naar inloggen" onPress={() => router.replace("/login")} />
			</View>
		);
	}

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<StatusBar style={isDarkMode ? "light" : "dark"} />

			{/* Terug-knop en Schermtitel */}
			<View
				style={[
					styles.header,
					{
						width: screenWidth,
						maxWidth: screenWidth,
						borderColor: theme.border,
					},
				]}
			>
				<Pressable style={styles.backButton} onPress={() => router.back()}>
					<Text style={[styles.backButtonText, { color: theme.text }]}>‹ Account aanmaken</Text>
				</Pressable>
			</View>

			<ScrollView
				showsVerticalScrollIndicator={false}
				style={styles.mainScroll}
				contentContainerStyle={styles.scrollContent}
				keyboardShouldPersistTaps="handled"
			>
				<View style={styles.formContainer}>
					<AuthInput
						label="Gebruikersnaam"
						placeholder="Kies een gebruikersnaam"
						autoCapitalize="none"
						editable={!submitting}
						value={userName}
						onChangeText={setUserName}
					/>

					<AuthInput
						label="E-mailadres"
						placeholder="naam@voorbeeld.nl"
						keyboardType="email-address"
						autoCapitalize="none"
						editable={!submitting}
						value={email}
						onChangeText={setEmail}
						hasError={isEmailInvalid}
						helperText={isEmailInvalid ? "Voer een geldig e-mailadres in" : undefined}
						helperIsError={isEmailInvalid}
					/>

					<AuthInput
						label="Wachtwoord"
						placeholder="••••••••"
						secureTextEntry
						editable={!submitting}
						value={password}
						onChangeText={setPassword}
						hasError={isPasswordTooShort}
						helperText={`Minimaal ${MIN_PASSWORD_LENGTH} tekens`}
						helperIsError={isPasswordTooShort}
					/>

					<AuthInput
						label="Wachtwoord herhalen"
						placeholder="••••••••"
						secureTextEntry
						editable={!submitting}
						value={confirmPassword}
						onChangeText={setConfirmPassword}
						onSubmitEditing={handleRegister}
						hasError={isPasswordMismatch}
						helperText={isPasswordMismatch ? "Wachtwoorden komen niet overeen" : undefined}
						helperIsError={isPasswordMismatch}
					/>

					<AuthErrorMessage message={errorMessage} />

					<AuthButton title="Registreren" onPress={handleRegister} loading={submitting} />
				</View>

				<AuthFooterLink text="Al een account? Inloggen" onPress={() => router.push("/login")} />
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, paddingTop: 10, paddingHorizontal: 24 },
	centered: { justifyContent: "center" },
	header: {
		marginLeft: -24,
		marginBottom: 20,
		alignItems: "flex-start",
		borderBottomWidth: 1.5,
	},
	backButton: { paddingVertical: 8, width: "100%" },
	backButtonText: { fontSize: 20, fontWeight: "700", paddingLeft: 24 },
	mainScroll: { flex: 1, width: "100%" },
	scrollContent: { paddingBottom: 40 },
	formContainer: { width: "100%" },
	confirmationTitle: { fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 12 },
	confirmationText: { fontSize: 15, textAlign: "center", lineHeight: 22 },
});
