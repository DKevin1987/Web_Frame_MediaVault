import { ERROR_MESSAGES } from "@/constants/error-constants";
import { USER_PROFILE_STORAGE_KEY } from "@/constants/theme";
import { supabase } from "@/services/supabase/supabase";
import type User from "@/types/user";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/** Beperkte gebruikersgegevens die lokaal in AsyncStorage worden gecachet voor snelle offline toegang. */
interface CachedUserProfile {
	id: string;
	userName: string;
	email: string;
	avatarId?: string;
}

/** De vorm van de waarde die via de `AuthContext` beschikbaar wordt gesteld aan onderliggende componenten. */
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


/**
 * React Context Provider die de authenticatiesessie, het gebruikersprofiel (inclusief offline caching)
 * en de biometrische ontgrendelstatus beheert voor de gehele applicatie.
 * Luistert naar wijzigingen in de Supabase-authenticatiestatus en biedt functies voor inloggen, registreren en uitloggen.
 *
 * @param {{ children: ReactNode }} props - De component-props met de onderliggende React-elementen.
 * @param {ReactNode} props.children - De child-componenten die toegang krijgen tot de authenticatiecontext.
 * @returns {React.JSX.Element} De `AuthContext.Provider` met de sessie, profielgegevens, laadstatus en authenticatiefuncties.
 */
const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [session, setSession] = useState<Session | null>(null);
	const [user, setUser] = useState<User | null>(null);
	const [authLoading, setAuthLoading] = useState<boolean>(true);
	const [profileLoading, setProfileLoading] = useState<boolean>(false);
	const [isBiometricUnlocked, setIsBiometricUnlocked] = useState<boolean>(false);

	/**
	 * Markeert de huidige gebruikerssessie als ontgrendeld na een geslaagde biometrische verificatie.
	 */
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
						// Gebruik prev ?? ... zodat een eventueel al opgehaald online profiel niet wordt overschreven.
						// Privacy-instellingen staan standaard op true tot het verse profiel uit Supabase binnenkomt.
						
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
			// Houd deze callback bewust synchroon: async/await in onAuthStateChange kan deadlocks veroorzaken in Supabase.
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

	/**
	 * Logt een gebruiker in met e-mailadres en wachtwoord via Supabase Auth en markeert de sessie als biometrisch ontgrendeld.
	 *
	 * @param {string} email - Het e-mailadres van de gebruiker.
	 * @param {string} password - Het wachtwoord van de gebruiker.
	 * @returns {Promise<string | null>} Een foutmelding als het inloggen mislukt, of `null` wanneer het inloggen is geslaagd.
	 */
	const signIn = useCallback(async (email: string, password: string) => {
		const { error } = await supabase.auth.signInWithPassword({ email, password });
		if (error) {
			return error.message;
		}
		// Markeer direct als ontgrendeld zodat de gebruiker na handmatig inloggen niet nogmaals om biometrie wordt gevraagd.
		setIsBiometricUnlocked(true);
		return null;
	}, []);

	/**
	 * Registreert een nieuw gebruikersaccount bij Supabase Auth en slaat gebruikersnaam en avatar-ID op in de metadata.
	 *
	 * @param {string} email - Het e-mailadres voor het nieuwe account.
	 * @param {string} password - Het gekozen wachtwoord.
	 * @param {string} userName - De gekozen gebruikersnaam.
	 * @param {string} [avatarId="avatar_01"] - Optionele ID van de gekozen avatar.
	 * @returns {Promise<{ error: string | null; needsConfirmation?: boolean }>} Een object met een eventuele foutmelding (`error`) en of e-mailbevestiging nog vereist is (`needsConfirmation`).
	 */
	const signUp = useCallback(async (email: string, password: string, userName: string, avatarId = "avatar_01") => {
		const { data, error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				// Deze metadata wordt in Supabase via een database-trigger gebruikt om automatisch een rij in 'profiles' aan te maken.
				data: {
					user_name: userName,
					avatar_id: avatarId,
				},
			},
		});

		if (error) return { error: error.message };
		// Als e-mailbevestiging aan staat in Supabase geeft signUp nog geen actieve sessie terug.
		if (!data.session) return { error: null, needsConfirmation: true };
		return { error: null, needsConfirmation: false };
	}, []);

	// Reset bij uitloggen:
	/**
	 * Logt de huidige gebruiker uit bij Supabase, wist het gecachete profiel uit AsyncStorage
	 * en reset de gebruikers- en biometrische status.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra het uitloggen is voltooid.
	 * @throws {AuthError} Gooit een fout vanuit Supabase Auth als het uitloggen mislukt.
	 */
	const signOut = useCallback(async () => {
		await supabase.auth.signOut();
		await AsyncStorage.removeItem(USER_PROFILE_STORAGE_KEY);
		setUser(null);
		setIsBiometricUnlocked(false);
	}, []);

	/**
	 * Haalt het meest recente gebruikersprofiel opnieuw op uit Supabase en werkt de lokale cache bij.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra het profiel is ververst.
	 */

	const refreshProfile = useCallback(async () => {
		if (session?.user?.id) {
			await fetchUserProfile(session.user.id);
		}
	}, [session?.user?.id, fetchUserProfile]);

	// Voorkomt een laadscherm tijdens het op de achtergrond verversen van het profiel als er al cache-data zichtbaar is.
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


/**
 * Custom React hook om toegang te krijgen tot de `AuthContext` (sessie, gebruikersprofiel en in-/uitlogfuncties).
 * Gooit een foutmelding als deze hook buiten een `AuthProvider` wordt aangeroepen.
 *
 * @returns {IAuthContext} De contextwaarde met sessiegegevens, profielinformatie en authenticatiefuncties.
 * @throws {Error} Gooit `ERROR_MESSAGES.AUTH.CONTEXT_MISSING` als de hook buiten een `AuthProvider` wordt gebruikt.
 */
export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error(ERROR_MESSAGES.AUTH.CONTEXT_MISSING);
	}
	return context;
};

export default AuthProvider;
