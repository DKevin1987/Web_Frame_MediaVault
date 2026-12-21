import { ImageSourcePropType } from "react-native";

/**
 * Definieert een beschikbare profielavatar met unieke ID, weergavenaam en lokale afbeeldingsbron.
 *
 */
export interface AvatarOption {
	id: string;
	label: string;
	source: ImageSourcePropType;
}

/**
 * Volledige lijst met alle beschikbare standaard profielavatars (`avatar_01` t/m `avatar_18`)
 * waaruit gebruikers binnen de applicatie kunnen kiezen.
 *
 * @type {AvatarOption[]}
 */
export const AVATAR_OPTIONS: AvatarOption[] = [
	{ id: "avatar_01", label: "Avatar 1", source: require("../../assets/avatars/avatar_01.jpg") },
	{ id: "avatar_02", label: "Avatar 2", source: require("../../assets/avatars/avatar_02.jpg") },
	{ id: "avatar_03", label: "Avatar 3", source: require("../../assets/avatars/avatar_03.jpg") },
	{ id: "avatar_04", label: "Avatar 4", source: require("../../assets/avatars/avatar_04.jpg") },
	{ id: "avatar_05", label: "Avatar 5", source: require("../../assets/avatars/avatar_05.jpg") },
	{ id: "avatar_06", label: "Avatar 6", source: require("../../assets/avatars/avatar_06.jpg") },
	{ id: "avatar_07", label: "Avatar 7", source: require("../../assets/avatars/avatar_07.jpg") },
	{ id: "avatar_08", label: "Avatar 8", source: require("../../assets/avatars/avatar_08.jpg") },
	{ id: "avatar_09", label: "Avatar 9", source: require("../../assets/avatars/avatar_09.jpg") },
	{ id: "avatar_10", label: "Avatar 10", source: require("../../assets/avatars/avatar_10.jpg") },
	{ id: "avatar_11", label: "Avatar 11", source: require("../../assets/avatars/avatar_11.jpg") },
	{ id: "avatar_12", label: "Avatar 12", source: require("../../assets/avatars/avatar_12.jpg") },
	{ id: "avatar_13", label: "Avatar 13", source: require("../../assets/avatars/avatar_13.jpg") },
	{ id: "avatar_14", label: "Avatar 14", source: require("../../assets/avatars/avatar_14.jpg") },
	{ id: "avatar_15", label: "Avatar 15", source: require("../../assets/avatars/avatar_15.jpg") },
	{ id: "avatar_16", label: "Avatar 16", source: require("../../assets/avatars/avatar_16.jpg") },
	{ id: "avatar_17", label: "Avatar 17", source: require("../../assets/avatars/avatar_17.jpg") },
	{ id: "avatar_18", label: "Avatar 18", source: require("../../assets/avatars/avatar_18.jpg") },
];

/**
 * Zoekt de bijbehorende afbeeldingsbron op basis van een avatar-ID.
 * Valt automatisch terug op de eerste standaardavatar (`avatar_01`) als de opgegeven ID ontbreekt of ongeldig is.
 *
 * @export
 * @param {?string} [avatarId] - De optionele ID van de gewenste avatar (bijv. `"avatar_01"`).
 * @returns {ImageSourcePropType} De lokale afbeeldingsbron die direct in een React Native `Image`-component gebruikt kan worden.
 */
export function getAvatarSource(avatarId?: string): ImageSourcePropType {
	const found = AVATAR_OPTIONS.find((item) => item.id === avatarId);
	return found ? found.source : AVATAR_OPTIONS[0].source;
}