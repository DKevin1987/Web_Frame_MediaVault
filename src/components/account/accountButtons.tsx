import { View, StyleSheet } from "react-native";
import BigButton from "../buttons/bigButton";
import { useAccountActions } from "@/hooks/useAccountActions";
import { router } from "expo-router";

/**
 * Knoppengroep op het accountscherm voor accountbeheer en navigatie.
 * Biedt knoppen om de boekencollectie te exporteren naar PDF, een wachtwoordherstel-e-mail aan te vragen,
 * uit te loggen, het account definitief te verwijderen en het licentiescherm (`/license`) te openen.
 *
 * @returns {React.JSX.Element} Een verticale lijst met actieknoppen voor het gebruikersaccount.
 */
export default function AccountButtons() {
	const {
		handleExport,
		handleChangePassword,
		handleLogout,
		handleDeleteAccount,
	} = useAccountActions();
	
	const handleLicense = () => {
		router.push("/license");
	};

	return (
		<View style={styles.accountbuttonsContainer}>
			<BigButton text="Afdrukken (PDF)" onPress={handleExport} />
			<BigButton text="Pincode/wachtwoord wijzigen" onPress={handleChangePassword} />
			<BigButton text="Uitloggen" variant="dark" onPress={handleLogout} />
			<BigButton text="Account verwijderen" variant="red" onPress={handleDeleteAccount} />
			<BigButton text="LICENSE" onPress={handleLicense} />
		</View>
	);
}

const styles = StyleSheet.create({
	accountbuttonsContainer: {
		gap: 10,
		width: "100%",
		marginTop: 10,
	},
});