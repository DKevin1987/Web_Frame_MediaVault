import { Book } from "./book";

export default interface Friend {
	id: string;
	userName: string;
	avatarId?: string; 			// Bijv. "avatar_01"
	showWishlist: boolean;		// Privacy-instelling: mag verlanglijst gezien worden?
	showStatistics: boolean;	// Privacy-instelling: mogen statistieken gezien worden?
	showFriends: boolean;		// Privacy-instelling: mag vriendenlijst gezien worden?
	favorite?: Book[];
}