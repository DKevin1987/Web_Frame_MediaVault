import { ERROR_MESSAGES } from "@/constants/error-constants";
import { USER_PROFILE_STORAGE_KEY } from "@/constants/theme";
import { supabase } from "@/services/supabase/supabase";
import type User from "@/types/user";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface CachedUserProfile {
	id: string;
	userName: string;
	email: string;
	avatarId?: string;
}

interface IAuthContext {
	session: Session | null;
	user: User | null;
	loading: boolean;
	signIn: (email: string, password: string) => Promise<string | null>;
	signUp: (
		email: string,
		password: string,
		userName: string,
		avatarId?: string,
	) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
	signOut: () => Promise<void>;
	refreshProfile: () => Promise<void>;
	isBiometricUnlocked: boolean;
	unlockWithBiometrics: () => void;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [session, setSession] = useState<Session | null>(null);
	const [user, setUser] = useState<User | null>(null);
	const [authLoading, setAuthLoading] = useState<boolean>(true);
	const [profileLoading, setProfileLoading] = useState<boolean>(false);
	const [isBiometricUnlocked, setIsBiometricUnlocked] = useState<boolean>(false);

	const unlockWithBiometrics = useCallback(() => {
		setIsBiometricUnlocked(true);
	}, []);

	// Helper: bewaar alleen de basisgegevens offline
	const saveUserToCache = useCallback(async (profile: User) => {
		try {
			const toCache: CachedUserProfile = {
				id: profile.id,
				userName: profile.userName,
				email: profile.email,
				avatarId: profile.avatarId,
			};
			await AsyncStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(toCache));
		} catch (err) {
			console.error("Fout bij opslaan gebruikerscache:", err);
		}
	}, []);

	// Helper: laad gecachete gebruiker bij offline start
	const loadUserFromCache = useCallback(async (userId: string) => {
		try {
			const stored = await AsyncStorage.getItem(USER_PROFILE_STORAGE_KEY);
			if (!stored) return;

			const cached: CachedUserProfile = JSON.parse(stored);
			if (cached.id === userId) {
				setUser(
					(prev) =>
						prev ?? {
							id: cached.id,
							userName: cached.userName,
							email: cached.email,
							avatarId: cached.avatarId,
							showWishlist: true,
							showStatistics: true,
							showFriends: true,
						},
				);
			}
		} catch (err) {
			console.error("Fout bij lezen gebruikerscache:", err);
		}
	}, []);

	// Haal vers profiel op uit Supabase en werk de cache bij
	const fetchUserProfile = useCallback(
		async (userId: string) => {
			setProfileLoading(true);
			try {
				const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();

				// Bij offline of netwerkfout: behoud de gecachete gebruiker!
				if (error || !data) {
					console.log("Profiel offline niet kunnen verversen, cache blijft actief.");
					return;
				}

				const freshUser: User = {
					id: data.id,
					userName: data.user_name,
					email: data.email,
					avatarId: data.avatar_id ?? undefined,
					showWishlist: data.show_wishlist,
					showStatistics: data.show_statistics,
					showFriends: data.show_friends,
				};

				setUser(freshUser);
				await saveUserToCache(freshUser);
			} finally {
				setProfileLoading(false);
			}
		},
		[saveUserToCache],
	);

	// 1. Luister synchroon naar auth-state (geen await binnen callback)
	useEffect(() => {
		const { data } = supabase.auth.onAuthStateChange((_event, currentSession) => {
			setSession(currentSession);
			setAuthLoading(false);
		});

		return () => {
			data.subscription.unsubscribe();
		};
	}, []);

	// 2. Laad eerst cache voor directe offline weergave, probeer daarna online te verversen
	useEffect(() => {
		const userId = session?.user?.id;

		if (!userId) {
			setUser(null);
			setProfileLoading(false);
			return;
		}

		loadUserFromCache(userId).then(() => {
			fetchUserProfile(userId);
		});
	}, [session?.user?.id, loadUserFromCache, fetchUserProfile]);

	const signIn = useCallback(async (email: string, password: string) => {
		const { error } = await supabase.auth.signInWithPassword({ email, password });
		if (error) {
			return error.message;
		}
		setIsBiometricUnlocked(true);
		return null;
	}, []);

	const signUp = useCallback(async (email: string, password: string, userName: string, avatarId = "avatar_01") => {
		const { data, error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				data: {
					user_name: userName,
					avatar_id: avatarId,
				},
			},
		});

		if (error) return { error: error.message };
		if (!data.session) return { error: null, needsConfirmation: true };
		return { error: null, needsConfirmation: false };
	}, []);

	// Reset bij uitloggen:
	const signOut = useCallback(async () => {
		await supabase.auth.signOut();
		await AsyncStorage.removeItem(USER_PROFILE_STORAGE_KEY);
		setUser(null);
		setIsBiometricUnlocked(false);
	}, []);

	const refreshProfile = useCallback(async () => {
		if (session?.user?.id) {
			await fetchUserProfile(session.user.id);
		}
	}, [session?.user?.id, fetchUserProfile]);

	const loading = authLoading || (profileLoading && !user);

	const value = useMemo(
		() => ({
			session,
			user,
			loading,
			isBiometricUnlocked,
			unlockWithBiometrics,
			signIn,
			signUp,
			signOut,
			refreshProfile,
		}),
		[session, user, loading, isBiometricUnlocked, unlockWithBiometrics, signIn, signUp, signOut, refreshProfile],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error(ERROR_MESSAGES.AUTH.CONTEXT_MISSING);
	}
	return context;
};

export default AuthProvider;
