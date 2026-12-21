import NetInfo from "@react-native-community/netinfo";


/**
 * Het resultaat van de netwerkcontrole voor synchronisatie.
 * Geeft aan of synchroniseren is toegestaan, of geeft de reden waarom dit geblokkeerd is (`"offline"` of `"mobile_data_disabled"`).
 */
export type NetworkSyncCheck =
	| { allowed: true }

	| { allowed: false; reason: "offline" | "mobile_data_disabled" };

	
/**
 * Controleert aan de hand van de actuele netwerkstatus of de app mag synchroniseren.
 * Blokkeert de synchronisatie als het apparaat offline is, of als de gebruiker verbonden is via mobiele data
 * terwijl het gebruik van mobiele data voor synchronisatie is uitgeschakeld.
 *
 * @param {boolean} useMobileData - Geeft aan of synchronisatie via mobiele data (cellular) is toegestaan.
 * @returns {Promise<NetworkSyncCheck>} Een promise met het controle-resultaat (`allowed: true` of `allowed: false` met reden).
 */
export async function canSyncOnCurrentNetwork(
	useMobileData: boolean
): Promise<NetworkSyncCheck> {
	const netState = await NetInfo.fetch();

	if (!netState.isConnected) {
		return { allowed: false, reason: "offline" };
	}

	if (!useMobileData && netState.type === "cellular") {
		return { allowed: false, reason: "mobile_data_disabled" };
	}

	return { allowed: true };
}