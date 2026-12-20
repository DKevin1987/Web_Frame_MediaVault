import EmptyState from "@/components/common/emptyState";
import ErrorState from "@/components/common/errorState";
import LoadingState from "@/components/common/loadingState";
import Search from "@/components/common/searchBar";
import FriendItem from "@/components/friends/friendItem";
import IncomingRequestsList from "@/components/friends/incomingRequestsList";
import ProfielInfo from "@/components/friends/profielInfo";
import WishlistShareBox from "@/components/friends/wishlistShareBox";
import ScreenTitle from "@/components/navigation/screenTitle";
import ShortCuts from "@/components/navigation/shortCuts";
import { useAuth } from "@/context/AuthContext";
import { useFriends } from "@/context/FriendsContext";
import { useSettings } from "@/context/SettingsContext";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function FriendsScreen() {
	const router = useRouter();
	const { theme, settings } = useSettings();
	const { session } = useAuth();
	const { friends, incomingRequests, loading, error, refreshFriends, selectFriend, handleRequest } = useFriends();

	const [searchQuery, setSearchQuery] = useState<string>("");
	const userId = session?.user.id ?? "";

	const filteredFriends = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		if (!query) return friends;
		return friends.filter((f) => f.userName.toLowerCase().includes(query));
	}, [friends, searchQuery]);

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitle activeScreen="vrienden" />

			<View style={styles.maincontainer}>
				<ProfielInfo />

				{settings.showWishlist && <WishlistShareBox userId={userId} />}

				{settings.showFriends ? (
					<>
						<Search placeholder="Vriend zoeken" showButton={false} onChangeText={setSearchQuery} />

						<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
							<IncomingRequestsList requests={incomingRequests} onHandleRequest={handleRequest} />

							<Text style={[styles.friendTitle, { color: theme.text }]}>Vriendenlijst</Text>

							{loading ? (
								<LoadingState fullScreen={false} />
							) : error ? (
								<ErrorState fullScreen={false} message={error} onRetry={refreshFriends} />
							) : filteredFriends.length === 0 ? (
								<EmptyState
									message={
										searchQuery.trim()
											? `Geen vrienden gevonden voor "${searchQuery}".`
											: "Je hebt nog geen vrienden toegevoegd."
									}
								/>
							) : (
								filteredFriends.map((friend) => (
									<FriendItem
										key={friend.id}
										friend={friend}
										onPress={() => {
											selectFriend(friend);
											router.push("/friendProfiel");
										}}
									/>
								))
							)}
						</ScrollView>
					</>
				) : (
					<EmptyState message="Vriendenlijst is verborgen via je accountinstellingen." fullScreen />
				)}
			</View>

			<ShortCuts activeScreen="vrienden" />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "flex-start",
		justifyContent: "flex-start",
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	maincontainer: {
		flex: 1,
		width: "100%",
		gap: 10,
	},
	friendTitle: {
		alignSelf: "flex-start",
		fontSize: 16,
		fontWeight: "600",
	},
	scrollContent: {
		gap: 10,
		width: "100%",
		paddingBottom: 20,
	},
});
