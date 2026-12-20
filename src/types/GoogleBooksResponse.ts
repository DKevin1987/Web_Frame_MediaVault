// 1. De wrapper-respons wanneer je zoekt via /volumes?q=...
export interface GoogleBooksResponse {
	kind: string;
	totalItems: number;
	items?: GoogleBookVolume[];
}

// 2. Het volledige volume-object (jouw JSON-voorbeeld)
export interface GoogleBookVolume {
	kind: string;
	id: string;
	etag: string;
	selfLink: string;
	volumeInfo: VolumeInfo;
	saleInfo?: SaleInfo;
	accessInfo?: AccessInfo;
}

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

export interface IndustryIdentifier {
	type: "ISBN_10" | "ISBN_13" | "ISSN" | "OTHER" | string;
	identifier: string;
}

export interface Dimensions {
	height?: string;
	width?: string;
	thickness?: string;
}

export interface ImageLinks {
	smallThumbnail?: string;
	thumbnail?: string;
	small?: string;
	medium?: string;
	large?: string;
	extraLarge?: string;
}

export interface SaleInfo {
	country: string;
	saleability: "FOR_SALE" | "FREE" | "NOT_FOR_SALE" | "FOR_PREORDER" | string;
	isEbook: boolean;
	listPrice?: Price;
	retailPrice?: Price;
	buyLink?: string;
}

export interface Price {
	amount: number;
	currencyCode: string;
}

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

export interface FormatAvailability {
	isAvailable: boolean;
	acsTokenLink?: string;
}