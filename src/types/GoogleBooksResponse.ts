// 1. De wrapper-respons wanneer je zoekt via /volumes?q=...
/**
 * De hoofdrespons van de Google Books API bij het uitvoeren van een zoekopdracht.
 * Bevat het totaal aantal gevonden items en de optionele lijst met boekvolumes.
 *
 */
export interface GoogleBooksResponse {
	kind: string;
	totalItems: number;
	items?: GoogleBookVolume[];
}


// 2. Het volledige volume-object (jouw JSON-voorbeeld)
/**
 * Vertegenwoordigt een volledig boekvolume uit de Google Books API,
 * inclusief algemene boekgegevens (`volumeInfo`), verkoopinformatie en toegangsrechten.
 *
 */
export interface GoogleBookVolume {
	kind: string;
	id: string;
	etag: string;
	selfLink: string;
	volumeInfo: VolumeInfo;
	saleInfo?: SaleInfo;
	accessInfo?: AccessInfo;
}


/**
 * Bevat de inhoudelijke metadata van een boekvolume, zoals titel, auteurs, uitgever,
 * publicatiedatum, ISBN-nummers, categorieën en omslagafbeeldingen.
 *
 */
export interface VolumeInfo {
	title: string;
	subtitle?: string;
	authors?: string[];
	publisher?: string;
	publishedDate?: string;
	description?: string;
	industryIdentifiers?: IndustryIdentifier[];
	pageCount?: number;
	dimensions?: Dimensions;
	printType?: string;
	mainCategory?: string;
	categories?: string[];
	averageRating?: number;
	ratingsCount?: number;
	contentVersion?: string;
	imageLinks?: ImageLinks;
	language?: string;
	infoLink?: string;
	canonicalVolumeLink?: string;
}


/**
 * Vertegenwoordigt een officieel identificatienummer van een boek, zoals een ISBN-10 of ISBN-13.
 *
 */
export interface IndustryIdentifier {
	type: "ISBN_10" | "ISBN_13" | "ISSN" | "OTHER" | string;
	identifier: string;
}


/**
 * De fysieke afmetingen (hoogte, breedte en dikte) van een gedrukt boek.
 *
 */
export interface Dimensions {
	height?: string;
	width?: string;
	thickness?: string;
}


/**
 * Verzameling van URL's naar boekomslagen in verschillende beeldformaten (van kleine thumbnail tot extra groot).
 *
 */
export interface ImageLinks {
	smallThumbnail?: string;
	thumbnail?: string;
	small?: string;
	medium?: string;
	large?: string;
	extraLarge?: string;
}


/**
 * Verkoopinformatie van een boekvolume per land, inclusief beschikbaarheid,
 * e-bookstatus, advies- en verkoopprijzen en een directe koop-link.
 *
 */
export interface SaleInfo {
	country: string;
	saleability: "FOR_SALE" | "FREE" | "NOT_FOR_SALE" | "FOR_PREORDER" | string;
	isEbook: boolean;
	listPrice?: Price;
	retailPrice?: Price;
	buyLink?: string;
}


/**
 * Vertegenwoordigt een geldbedrag met bijbehorende valutacode (bijv. EUR of USD).
 *
 */
export interface Price {
	amount: number;
	currencyCode: string;
}


/**
 * Toegangs- en leesrechten van een boekvolume per land, zoals welke pagina's in te zien zijn,
 * of het boek in het publieke domein valt en in welke digitale formaten (EPUB/PDF) het beschikbaar is.
 *
 */
export interface AccessInfo {
	country: string;
	viewability: "PARTIAL" | "ALL_PAGES" | "NO_PAGES" | "UNKNOWN" | string;
	embeddable: boolean;
	publicDomain: boolean;
	textToSpeechPermission: string;
	epub: FormatAvailability;
	pdf: FormatAvailability;
	accessViewStatus: string;
}


/**
 * Geeft aan of een specifiek digitaal bestandsformaat (zoals EPUB of PDF) beschikbaar is,
 * inclusief een optionele download- of tokenlink.
 *
 */
export interface FormatAvailability {
	isAvailable: boolean;
}