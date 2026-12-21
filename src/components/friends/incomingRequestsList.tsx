import { useSettings } from "@/context/SettingsContext";
import { FriendRequest } from "@/types/supabase";
import { Pressable, StyleSheet, Text, View } from "react-native";

/** De props voor de `IncomingRequestsList`-component. */
interface IncomingRequestsListProps {
	/** De lijst met openstaande inkomende vriendschapsverzoeken. */
	requests: FriendRequest[];
	/**
	 * Callback die wordt aangeroepen wanneer de gebruiker een verzoek accepteert of weigert.
	 *
	 * @param {string} friendshipId - De unieke ID van het vriendschapsrecord.
	 * @param {boolean} accept - `true` om het verzoek te accepteren, `false` om te weigeren.
	 */
	onHandleRequest: (friendshipId: string, accept: boolean) => void;
}

/**
 * Sectiecomponent die openstaande inkomende vriendschapsverzoeken toont met knoppen om elk verzoek te accepteren of te weigeren.
 * Geeft `null` terug wanneer er geen openstaande verzoeken zijn.
 *
 * @param {IncomingRequestsListProps} props - De component-props.
 * @param {FriendRequest[]} props.requests - De lijst met inkomende vriendschapsverzoeken.
 * @param {(friendshipId: string, accept: boolean) => void} props.onHandleRequest - Handler voor het accepteren of weigeren van een verzoek.
 * @returns {React.JSX.Element | null} De sectie met vriendschapsverzoeken, of `null` als de lijst leeg is.
 */
export default function IncomingRequestsList({ requests, onHandleRequest }: IncomingRequestsListProps) {
	const { theme } = useSettings();

	if (requests.length === 0) return null;

	return (
		<View style={styles.requestsSection}>
			<Text style={[styles.sectionTitle, { color: theme.text }]}>Vriendschapsverzoeken ({requests.length})</Text>

			{requests.map((req) => (
				<View key={req.friendshipId} style={[styles.requestRow, { borderColor: theme.border, backgroundColor: theme.surface }]}>
					<Text style={[styles.requestName, { color: theme.text }]}>{req.sender.userName}</Text>
					<View style={styles.requestActions}>
						<Pressable
							style={[styles.smallBtn, { backgroundColor: theme.primaryButtonBg }]}
							onPress={() => onHandleRequest(req.friendshipId, true)}
						>
							<Text style={{ color: theme.primaryButtonText, fontWeight: "600" }}>Accepteren</Text>
						</Pressable>
						<Pressable
							style={[styles.smallBtn, { borderWidth: 1, borderColor: theme.border }]}
							onPress={() => onHandleRequest(req.friendshipId, false)}
						>
							<Text style={{ color: theme.text }}>Weigeren</Text>
						</Pressable>
					</View>
				</View>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	requestsSection: {
		gap: 8,
		marginBottom: 12,
	},
	sectionTitle: {
		alignSelf: "flex-start",
		fontSize: 16,
		fontWeight: "600",
	},
	requestRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: 12,
		borderWidth: 1.5,
		borderRadius: 8,
	},
	requestName: {
		fontSize: 15,
		fontWeight: "600",
	},
	requestActions: {
		flexDirection: "row",
		gap: 8,
	},
	smallBtn: {
		paddingHorizontal: 10,
		paddingVertical: 6,
		borderRadius: 6,
	},
});
