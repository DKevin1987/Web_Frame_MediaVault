import EmptyState from "@/components/common/emptyState";
import LoadingState from "@/components/common/loadingState";
import Search from "@/components/common/searchBar";
import UserSearchResults from "@/components/friends/userSearchResults";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import Camera from "@/components/scan/camera";
import { useSettings } from "@/context/SettingsContext";
import { useAddFriend } from "@/hooks/useAddFriend";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, View } from "react-native";

export default function AddFriend() {
	const { theme, isDarkMode } = useSettings();
	const {
		friendQuery,
		results,
		searching,
		hasSearched,
		sendingToId,
		existingFriendIds,
		handleSearch,
		handleSendRequest,
		handleScanCode,
	} = useAddFriend();

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<StatusBar style={isDarkMode ? "light" : "dark"} />
			<ScreenTitleWithBack />

			<ScrollView
				showsVerticalScrollIndicator={false}
				contentContainerStyle={styles.scrollContent}
				keyboardShouldPersistTaps="handled"
			>
				<Search placeholder="Zoek op gebruikersnaam" onSearch={handleSearch} />

				{searching ? (
					<LoadingState fullScreen={false} />
				) : hasSearched && results.length === 0 ? (
					<EmptyState message={`Geen gebruikers gevonden voor "${friendQuery}".`} />
				) : (
					<UserSearchResults
						results={results}
						existingFriendIds={existingFriendIds}
						sendingToId={sendingToId}
						onSendRequest={handleSendRequest}
					/>
				)}

				<Camera onScan={handleScanCode} />
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	scrollContent: {
		gap: 20,
		paddingBottom: 30,
	},
});
