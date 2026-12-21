/**
 * Definieert alle kleurtokens voor het uiterlijk van de applicatie (achtergronden, tekstkleuren, randen en knoppen).
 *
 * @export
 * @interface AppTheme
 * @typedef {AppTheme}
 */
export interface AppTheme {
	background: string;
	surface: string;
	text: string;
	textSecondary: string;
	border: string;
	primaryButtonBg: string;
	primaryButtonText: string;
	secondaryButtonBg: string;
	secondaryButtonText: string;
	danger: string;
}

/**
 * Kleurenpalet voor het lichte thema (Light Mode) van de applicatie.
 *
 * @type {AppTheme}
 */
export const LIGHT_THEME: AppTheme = {
	background: "#ffffff",
	surface: "#f5f5f5",
	text: "#000000",
	textSecondary: "#555555",
	border: "#000000",
	primaryButtonBg: "#1a1a1a",
	primaryButtonText: "#ffffff",
	secondaryButtonBg: "#ffffff",
	secondaryButtonText: "#000000",
	danger: "#8a0101",
};

/**
 * Kleurenpalet voor het donkere thema (Dark Mode) van de applicatie.
 *
 * @type {AppTheme}
 */
export const DARK_THEME: AppTheme = {
	background: "#121212",
	surface: "#1e1e1e",
	text: "#ffffff",
	textSecondary: "#d4d4d4",
	border: "#ffffff",
	primaryButtonBg: "#ffffff",
	primaryButtonText: "#000000",
	secondaryButtonBg: "#121212",
	secondaryButtonText: "#ffffff",
	danger: "#cf2e2e",
};

/**
 * Structuur van alle gebruikersvoorkeuren en app-instellingen, zoals weergave,
 * beveiliging (biometrie/pincode), dataverbruik, meldingen en privacy-opties.
 *
 * @export
 * @interface AppSettings
 * @typedef {AppSettings}
 */
export interface AppSettings {
	avatarId: string;
	followSystemTheme: boolean;
	darkMode: boolean;
	biometricLogin: boolean;
	pincodeLogin: boolean;
	useMobileData: boolean;
	notifications: boolean;
	showWishlist: boolean;
	showStatistics: boolean;
	showFriends: boolean;
}

/**
 * De standaardwaarden voor alle app-instellingen wanneer een gebruiker de app voor het eerst opent
 * of wanneer de instellingen worden gereset.
 *
 * @type {AppSettings}
 */
export const DEFAULT_SETTINGS: AppSettings = {
	avatarId: "avatar_01",
	followSystemTheme: true,
	darkMode: false,
	biometricLogin: false,
	pincodeLogin: false,
	useMobileData: true,
	notifications: true,
	showWishlist: true,
	showStatistics: true,
	showFriends: true,
};

/**
 * De unieke opslagsleutel waarmee de app-instellingen in `AsyncStorage` worden bewaard.
 *
 * @type {"@app_settings_v1"}
 */
export const SETTINGS_STORAGE_KEY = "@app_settings_v1";

/**
 * De unieke opslagsleutel waarmee het gecachete gebruikersprofiel lokaal in `AsyncStorage` wordt bewaard.
 *
 * @type {"@user_profile_v1"}
 */
export const USER_PROFILE_STORAGE_KEY = "@user_profile_v1";