export type BookStatus = "In bezit" | "Gelezen" | "Verlanglijst";

// 1. Het schone object dat je in je React-componenten en Supabase gebruikt
export interface Book {
	id: string;             // Unieke UUID in je eigen database
	userId: string;         // Verplichte Supabase User ID (string/UUID)
	googleId?: string;      // GoogleBookVolume.id (optioneel bij handmatig toevoegen)
	title: string;
	subtitle?: string;
	authors: string[];
	publisher?: string;
	publishedDate?: string;
	description?: string;
	isbn?: string;          // Geëxtraheerd uit industryIdentifiers (ISBN_13 of ISBN_10)
	pageCount?: number;
	categories?: string[];
	coverUrl?: string;      // Geëxtraheerd uit imageLinks.thumbnail
	language?: string;
	status: BookStatus;
	updatedAt: string;      // ISO-datumstring voor synchronisatie
	synced: boolean;
}

// 2. Hoe een rij exact uit SQLite komt (arrays als JSON-string, boolean als 0 of 1)
export interface BookSQLiteRow {
	id: string;
	user_id: string;
	google_id: string | null;
	title: string;
	subtitle: string | null;
	authors: string | null;         // JSON.stringify(string[])
	publisher: string | null;
	published_date: string | null;
	description: string | null;
	isbn: string | null;
	page_count: number | null;
	categories: string | null;      // JSON.stringify(string[])
	cover_url: string | null;
	language: string | null;
	status: BookStatus;
	updated_at: string;
	synced: number;                 // 0 = nog niet in Supabase, 1 = gesynchroniseerd
}

export interface AddBookFormState {
	title: string;
	subtitle: string;
	authors: string[];
	publisher: string;
	publishedDate: string;
	isbn: string;
	pageCount: string;
	categories: string[];
	language: string;
	description: string;
	status: BookStatus;
}

export interface BookListItemData {
	title: string;
	authors?: string[];
	publisher?: string;
	coverUrl?: string;
	status?: BookStatus;
}


export interface IndustryIdentifier {
	type: string;
	identifier: string;
}

export interface FormattedBookHtml {
	title: string;
	subtitle?: string;
	authors: string;
	publisher: string;
	publishedDate: string;
	pageCount: string;
	isbn: string;
	language: string;
	categories: string;
	status: string;
	description?: string;
}