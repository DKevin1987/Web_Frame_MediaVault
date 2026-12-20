import LoadingState from "@/components/common/loadingState";
import AuthProvider, { useAuth } from "@/context/AuthContext";
import { FriendsProvider } from "@/context/FriendsContext";
import { LibraryProvider } from "@/context/LibraryContext";
import { SettingsProvider, useSettings } from "@/context/SettingsContext";
import { Stack, useGlobalSearchParams, useRouter, useSegments, type Href } from "expo-router";
import { useEffect, useRef } from "react";
import { BookSearchProvider } from "../context/BookSearchContext";
import { NavigationBarProvider } from "../context/NavigationBarContext";

function RootNavigator() {
	const { session, loading: authLoading, isBiometricUnlocked } = useAuth();
	const { settings, isLoadingSettings } = useSettings();
	const segments = useSegments();
	const params = useGlobalSearchParams<{ userId?: string; id?: string }>();
	const router = useRouter();

	const pendingRouteRef = useRef<Href | null>(null);
	const isAppReady = !authLoading && !isLoadingSettings;

	// Vergrendel de app als er een sessie is, biometrie aanstaat, maar nog niet ontgrendeld is
	const requiresBiometric = Boolean(session) && settings.biometricLogin && !isBiometricUnlocked;

	useEffect(() => {
		if (!isAppReady) return;

		// Login en register zitten in de route-groep app/(auth)/, waardoor segments[0] "(auth)" is.
		// Cast naar string[] voorkomt TS-fouten zolang .expo/types/router.d.ts nog niet is ververst.
		const currentSegments = segments as string[];
		const isAuthRoute = currentSegments[0] === "(auth)";

		if ((!session || requiresBiometric) && !isAuthRoute) {
			// Onthoud de opgevraagde deep link vóór redirect naar /login
			if (currentSegments[0] === "wishlist" && params.userId) {
				pendingRouteRef.current = `/wishlist/${params.userId}` as Href;
			} else if (currentSegments[0] === "collectie" && params.id) {
				pendingRouteRef.current = `/collectie/${params.id}` as Href;
			}

			router.replace("/login");
		} else if (session && !requiresBiometric && isAuthRoute) {
			// Pas als de sessie bestaat én niet vergrendeld is, mag je naar Home of de deep link
			const target = pendingRouteRef.current ?? "/";
			pendingRouteRef.current = null;
			router.replace(target);
		}
	}, [session, requiresBiometric, isAppReady, segments, params.userId, params.id, router]);

	if (!isAppReady) {
		return <LoadingState message="MediaVault laden..." />;
	}

	return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
	return (
		<SettingsProvider>
			<AuthProvider>
				<LibraryProvider>
					<FriendsProvider>
						<NavigationBarProvider>
							<BookSearchProvider>
								<RootNavigator />
							</BookSearchProvider>
						</NavigationBarProvider>
					</FriendsProvider>
				</LibraryProvider>
			</AuthProvider>
		</SettingsProvider>
	);
}
