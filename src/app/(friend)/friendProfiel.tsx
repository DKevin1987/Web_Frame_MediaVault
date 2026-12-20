import BookListItem from "@/components/books/bookListItem";
import EmptyState from "@/components/common/emptyState";
import LoadingState from "@/components/common/loadingState";
import FriendItem from "@/components/friends/friendItem";
import FriendProfileHeader from "@/components/friends/friendProfileHeader";
import FriendProfileTabs, { ProfileTab } from "@/components/friends/friendProfileTabs";
import Statistieken from "@/components/home/statistieken";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import { useFriends } from "@/context/FriendsContext";
import { useSettings } from "@/context/SettingsContext";
import { useFriendProfileData } from "@/hooks/useFriendProfileData";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

export default function FriendProfiel() {
	const { id } = useLocalSearchParams<{ id?: string }>();
	const router = useRouter();
	const { theme } = useSettings();
	const { selectedFriend, friends, selectFriend } = useFriends();

	const friend = useMemo(() => selectedFriend ?? friends.find((f) => f.id === id) ?? null, [selectedFriend, friends, id]);

	const [activeTab, setActiveTab] = useState<ProfileTab>(
		friend?.showFriends === false && friend?.showWishlist ? "Verlanglijst" : "Vrienden",
	);

	const { friendsOfFriend, wishlistBooks, counts, loading } = useFriendProfileData(friend);

	if (!friend) {
		return (
			<View style={[styles.container, { backgroundColor: theme.background }]}>
				<ScreenTitleWithBack />
				<EmptyState message="Geen vriendenprofiel gevonden." fullScreen />
			</View>
		);
	}

	const hasAnyTab = friend.showFriends || friend.showWishlist;

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />

			<FriendProfileHeader friend={friend} />

			{friend.showStatistics && <Statistieken readCount={counts.read} ownedCount={counts.owned} wishlistCount={counts.wishlist} />}

			<FriendProfileTabs
				activeTab={activeTab}
				onSelectTab={setActiveTab}
				showFriends={friend.showFriends}
				showWishlist={friend.showWishlist}
			/>

			{loading ? (
				<LoadingState />
			) : !hasAnyTab ? (
				<EmptyState message="Deze gebruiker heeft zijn vriendenlijst en verlanglijst verborgen." />
			) : (
				<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
					{activeTab === "Vrienden" && friend.showFriends ? (
						friendsOfFriend.length === 0 ? (
							<EmptyState message="Geen vrienden om weer te geven." />
						) : (
							friendsOfFriend.map((f) => (
								<FriendItem
									key={f.id}
									friend={f}
									onPress={() => {
										selectFriend(f);
										router.push({ pathname: "/friendProfiel", params: { id: f.id } });
									}}
								/>
							))
						)
					) : friend.showWishlist ? (
						wishlistBooks.length === 0 ? (
							<EmptyState message="Nog geen boeken op de verlanglijst van deze vriend." />
						) : (
							wishlistBooks.map((book) => <BookListItem key={book.id} book={book} onPress={() => {}} />)
						)
					) : null}
				</ScrollView>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
		gap: 15,
	},
	scrollContent: {
		gap: 10,
		width: "100%",
		paddingBottom: 20,
	},
});
