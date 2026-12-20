import NetInfo from "@react-native-community/netinfo";

export type NetworkSyncCheck =
	| { allowed: true }

	| { allowed: false; reason: "offline" | "mobile_data_disabled" };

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