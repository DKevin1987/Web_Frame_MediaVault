import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { useColorScheme, useWindowDimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppSettings, AppTheme, DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, DARK_THEME, LIGHT_THEME } from "@/constants/theme";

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

export function useSettings() {
	const context = useContext(SettingsContext);
	if (!context) {
		throw new Error("useSettings moet binnen een SettingsProvider gebruikt worden.");
	}
	return context;
}
