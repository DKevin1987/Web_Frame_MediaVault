import { View, Text, StyleSheet, ScrollView } from "react-native";
import ShortCuts from "@/components/navigation/shortCuts";
import ScreenTitle from "@/components/navigation/screenTitle";
import AccountInfo from "@/components/account/accountInfo";
import SettingItem from "@/components/account/settingItem";
import AccountButtons from "@/components/account/accountButtons";
import { useSettings } from "@/context/SettingsContext";
import { useBiometricUnlock } from "@/hooks/useBiometricUnlock";
import { showFeatureUnavailable } from "@/utils/notAvailable";

export default function AccountScreen() {
	const { settings, toggleSetting, theme } = useSettings();
	const { toggleBiometricSetting } = useBiometricUnlock();

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitle activeScreen={"account"} />

			<ScrollView showsVerticalScrollIndicator={false} style={styles.mainScroll} contentContainerStyle={styles.scrollContent}>
				<AccountInfo />

				<View style={styles.settingMain}>
					<Text style={[styles.sectionTitle, { color: theme.text }]}>Instellingen</Text>
					<View style={styles.settingsListContainer}>
						<SettingItem
							text={"Thema volgen systeem"}
							value={settings.followSystemTheme}
							onToggle={() => toggleSetting("followSystemTheme")}
						/>
						<SettingItem
							text={"Light / Dark mode"}
							value={settings.darkMode}
							disabled={settings.followSystemTheme}
							onToggle={() => toggleSetting("darkMode")}
						/>
						<SettingItem
							text={"Biometrisch inloggen"}
							value={settings.biometricLogin}
							onToggle={toggleBiometricSetting}
						/>
						<SettingItem
							text={"Pincode inloggen"}
							value={false}
							onToggle={() => showFeatureUnavailable("Pincode inloggen")}
						/>
						<SettingItem
							text={"4G / 5G gebruiken"}
							value={settings.useMobileData}
							onToggle={() => toggleSetting("useMobileData")}
						/>
						<SettingItem
							text={"Meldingen"}
							value={false}
							onToggle={() => showFeatureUnavailable("Meldingen")}
						/>

						<Text style={[styles.sectionTitle, { color: theme.text, marginTop: 10 }]}>Instellingen Profiel</Text>

						<SettingItem
							text={"Toon verlanglijst"}
							value={settings.showWishlist}
							onToggle={() => toggleSetting("showWishlist")}
						/>
						<SettingItem
							text={"Toon statistieken"}
							value={settings.showStatistics}
							onToggle={() => toggleSetting("showStatistics")}
						/>
						<SettingItem
							text={"Toon vrienden"}
							value={settings.showFriends}
							onToggle={() => toggleSetting("showFriends")}
						/>
					</View>
				</View>

				<AccountButtons />
			</ScrollView>

			<ShortCuts activeScreen={"account"} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	mainScroll: {
		flex: 1,
		width: "100%",
	},
	scrollContent: {
		gap: 25,
		paddingBottom: 30,
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 5,
	},
	settingMain: {
		width: "100%",
	},
	settingsListContainer: {
		gap: 12,
		width: "100%",
	},
});