import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { useColorScheme, useWindowDimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppSettings, AppTheme, DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, DARK_THEME, LIGHT_THEME } from "@/constants/theme";

/** De vorm van de waarde die via de `SettingsContext` beschikbaar wordt gesteld aan onderliggende componenten. */
interface SettingsContextType {
	settings: AppSettings;
	isDarkMode: boolean;
	theme: AppTheme;
	screenWidth: number;
	screenHeight: number;
	isLoadingSettings: boolean;
	updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<void>;
	toggleSetting: (key: keyof AppSettings) => Promise<void>;
	resetSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);


/**
 * React Context Provider die de app-instellingen, het actieve kleurthema (licht/donker)
 * en de huidige schermdimensies beheert en beschikbaar maakt voor alle onderliggende componenten.
 * Laadt opgeslagen voorkeuren automatisch uit `AsyncStorage` en slaat wijzigingen direct op.
 *
 * @param {{ children: React.ReactNode }} props - De component-props met de onderliggende React-elementen.
 * @param {React.ReactNode} props.children - De child-componenten die toegang krijgen tot de instellingencontext.
 * @returns {React.JSX.Element} De `SettingsContext.Provider` met de huidige instellingen en hulpfuncties.
 */
export function SettingsProvider({ children }: { children: React.ReactNode }) {
	const systemColorScheme = useColorScheme();
	const { width: screenWidth, height: screenHeight } = useWindowDimensions();

	const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
	const [isLoadingSettings, setIsLoadingSettings] = useState<boolean>(true);

	// 1. Laad opgeslagen instellingen uit AsyncStorage bij opstarten
	useEffect(() => {
		const loadSettings = async () => {
			try {
				const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
				if (stored) {
					const parsed = JSON.parse(stored);
					setSettings({ ...DEFAULT_SETTINGS, ...parsed });
				}
			} catch (error) {
				console.error("Fout bij laden van instellingen:", error);
			} finally {
				setIsLoadingSettings(false);
			}
		};

		loadSettings();
	}, []);

	// 2. Helper om instellingen weg te schrijven naar AsyncStorage
	const persistSettings = useCallback(async (newSettings: AppSettings) => {
		try {
			await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
		} catch (error) {
			console.error("Fout bij opslaan van instellingen:", error);
		}
	}, []);

	// Functionele update voorkomt stale closures bij snelle opeenvolgende wijzigingen
	/**
	 * Werkt één specifieke app-instelling bij in de state en slaat de bijgewerkte instellingen direct op in `AsyncStorage`.
	 *
	 * @template K
	 * @param {K} key - De sleutel van de instelling die gewijzigd moet worden.
	 * @param {AppSettings[K]} value - De nieuwe waarde voor de gekozen instelling.
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de instelling is opgeslagen.
	 */
	const updateSetting = useCallback(
		async <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
			let updatedSettings!: AppSettings;
			setSettings((prev) => {
				updatedSettings = { ...prev, [key]: value };
				return updatedSettings;
			});
			await persistSettings(updatedSettings);
		},
		[persistSettings],
	);

	/**
	 * Schakelt een booleaanse app-instelling om (`true` naar `false` of andersom) en slaat deze direct op in `AsyncStorage`.
	 *
	 * @param {keyof AppSettings} key - De sleutel van de booleaanse instelling die omgeschakeld moet worden.
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de wijziging is opgeslagen.
	 */
	const toggleSetting = useCallback(
		async (key: keyof AppSettings) => {
			let updatedSettings!: AppSettings;
			setSettings((prev) => {
				updatedSettings = { ...prev, [key]: !prev[key] };
				return updatedSettings;
			});
			await persistSettings(updatedSettings);
		},
		[persistSettings],
	);

	/**
	 * Zet alle app-instellingen terug naar de standaardwaarden (`DEFAULT_SETTINGS`) en slaat deze op in `AsyncStorage`.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de standaardinstellingen zijn hersteld.
	 */
	const resetSettings = useCallback(async () => {
		setSettings(DEFAULT_SETTINGS);
		await persistSettings(DEFAULT_SETTINGS);
	}, [persistSettings]);

	const isDarkMode = settings.followSystemTheme ? systemColorScheme === "dark" : settings.darkMode;

	const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;

	const value = useMemo(
		() => ({
			settings,
			isDarkMode,
			theme,
			screenWidth,
			screenHeight,
			isLoadingSettings,
			updateSetting,
			toggleSetting,
			resetSettings,
		}),
		[settings, isDarkMode, theme, screenWidth, screenHeight, isLoadingSettings, updateSetting, toggleSetting, resetSettings],
	);

	return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

/**
 * Custom React hook om toegang te krijgen tot de `SettingsContext` (instellingen, thema en schermmaten).
 * Gooit een foutmelding als deze hook buiten een `SettingsProvider` wordt aangeroepen.
 *
 * @returns {SettingsContextType} De contextwaarde met de huidige app-instellingen, het actieve thema, de schermdimensies en hulpfuncties.
 * @throws {Error} Gooit een foutmelding (`"useSettings moet binnen een SettingsProvider gebruikt worden."`) als de hook buiten een `SettingsProvider` wordt gebruikt.
 */
export function useSettings() {
	const context = useContext(SettingsContext);
	if (!context) {
		throw new Error("useSettings moet binnen een SettingsProvider gebruikt worden.");
	}
	return context;
}