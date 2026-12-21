import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { clearLocalUserData, createBook, deleteBook, getAllBooks, getBookById, initDatabase, updateBookStatus } from "@/database/sqlite";
import { getLastSyncKey, syncBooksWithSupabase } from "@/services/supabase/syncBooks";
import type { Book, BookStatus } from "@/types/book";
import { getErrorMessage } from "@/utils/error";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Alert } from "react-native";

/** Invoertype voor een nieuw boek zonder de automatisch gegenereerde systeemvelden. */
type NewBookInput = Omit<Book, "id" | "userId" | "updatedAt" | "synced">;

/** De vorm van de waarde die via de `LibraryContext` beschikbaar wordt gesteld aan onderliggende componenten. */
interface LibraryContextType {
	books: Book[];
	recentBooks: Book[];
	counts: {
		read: number;
		owned: number;
		wishlist: number;
	};
	loading: boolean;
	syncing: boolean;
	error: string | null;
	syncError: string | null;
	refreshBooks: () => Promise<void>;
	syncNow: () => Promise<void>;
	fetchBookById: (bookId: string) => Promise<Book | null>;
	addBook: (bookInput: NewBookInput) => Promise<Book>;
	promptAddBookToWishlist: (book: Book) => void;
	changeBookStatus: (bookId: string, newStatus: BookStatus) => Promise<void>;
	removeBook: (bookId: string) => Promise<void>;
	confirmAndRemoveBook: (book: Book) => void;
	clearLibraryData: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

/**
 * React Context Provider die de volledige boekencollectie van de ingelogde gebruiker beheert.
 * Initialiseert de lokale SQLite-database, verzorgt automatische en handmatige synchronisatie met Supabase
 * (inclusief netwerkherstel) en biedt CRUD-acties met optimistische UI-updates en foutafhandeling.
 *
 * @param {{ children: ReactNode }} props - De component-props met de onderliggende React-elementen.
 * @param {ReactNode} props.children - De child-componenten die toegang krijgen tot de bibliotheekcontext.
 * @returns {React.JSX.Element} De `LibraryContext.Provider` met de boekencollectie, tellingen, laadstatussen en beheerfuncties.
 */
export function LibraryProvider({ children }: { children: ReactNode }) {
	const router = useRouter();
	const { session, loading: authLoading } = useAuth();
	const { settings } = useSettings();
	const userId = session?.user.id;

	const [dbReady, setDbReady] = useState<boolean>(false);
	const [books, setBooks] = useState<Book[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [syncing, setSyncing] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [syncError, setSyncError] = useState<string | null>(null);

	const syncingRef = useRef<boolean>(false);
	const wasConnectedRef = useRef<boolean | null>(null);

	/**
	 * Wist alle lokale boeken en synchronisatiegegevens van de huidige gebruiker uit SQLite en AsyncStorage.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra alle lokale gegevens zijn gewist.
	 */
	const clearLibraryData = useCallback(async () => {
		if (userId) {
			await clearLocalUserData(userId);
			await AsyncStorage.removeItem(getLastSyncKey(userId));
		}
		setBooks([]);
		setSyncError(null);
		setError(null);
	}, [userId]);

	// 1. Initialiseer SQLite tabellen éénmalig bij opstarten van de app
	useEffect(() => {
		const setupDb = async () => {
			try {
				await initDatabase();
				setDbReady(true);
			} catch (err) {
				console.error("Fout bij initialiseren SQLite:", err);
				setError(getErrorMessage(err));
				setLoading(false);
			}
		};

		setupDb();
	}, []);

	// 2. Haal alle actieve boeken uit lokale SQLite
	/**
	 * Haalt alle actieve boeken van de ingelogde gebruiker opnieuw op uit de lokale SQLite-database.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de boekenlijst is ververst.
	 */
	const refreshBooks = useCallback(async () => {
		if (!dbReady || !userId) {
			setBooks([]);
			setLoading(false);
			return;
		}

		try {
			setError(null);
			const localBooks = await getAllBooks(userId);
			setBooks(localBooks);
		} catch (err) {
			setError(getErrorMessage(err));
		} finally {
			setLoading(false);
		}
	}, [dbReady, userId]);

	// 3. Synchroniseer met Supabase en toon eventuele fouten
	/**
	 * Voert handmatig een tweerichtingssynchronisatie (push & pull) uit tussen SQLite en Supabase.
	 * Toont een melding bij synchronisatiefouten.
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de synchronisatie is voltooid.
	 */
	const syncNow = useCallback(async () => {
		if (!dbReady || !userId || syncingRef.current) return;

		syncingRef.current = true;
		setSyncing(true);
		setSyncError(null);

		try {
			const result = await syncBooksWithSupabase(userId, settings.useMobileData);

			if (result.status === "synced") {
				await refreshBooks();
			} else if (result.status === "error") {
				setSyncError(result.message);
				Alert.alert("Synchronisatiefout", result.message);
			}
		} finally {
			syncingRef.current = false;
			setSyncing(false);
		}
	}, [dbReady, userId, settings.useMobileData, refreshBooks]);

	// 4. Laad lokale boeken zodra DB en auth klaar zijn, en start éénmalig achtergrond-sync
	useEffect(() => {
		if (!dbReady || authLoading) return;

		refreshBooks().then(() => {
			if (userId) {
				syncNow();
			}
		});
	}, [dbReady, authLoading, userId, refreshBooks, syncNow]);

	// 5. Sync alleen wanneer de verbinding overgaat van offline (false) naar online (true)
	useEffect(() => {
		if (!dbReady || !userId) return;

		const unsubscribe = NetInfo.addEventListener((state) => {
			const isConnected = Boolean(state.isConnected);
			const justReconnected = wasConnectedRef.current === false && isConnected;
			wasConnectedRef.current = isConnected;

			if (justReconnected) {
				syncNow();
			}
		});

		return () => unsubscribe();
	}, [dbReady, userId, syncNow]);

	// 6. Eén specifiek boek ophalen uit SQLite (veilig met try/catch)
	/**
	 * Haalt één specifiek boek op uit de lokale SQLite-database op basis van het ID.
	 * Toont bij een fout een melding en geeft in dat geval `null` terug.
	 *
	 * @param {string} bookId - De unieke ID van het op te halen boek.
	 * @returns {Promise<Book | null>} Een promise met het gevonden boek, of `null` als het niet bestaat of bij een fout.
	 */
	const fetchBookById = useCallback(async (bookId: string): Promise<Book | null> => {
		try {
			return await getBookById(bookId);
		} catch (err: unknown) {
			Alert.alert("Fout", getErrorMessage(err, ERROR_MESSAGES.BOOK.NOT_FOUND));
			return null;
		}
	}, []);

	// 7A. Nieuw boek toevoegen aan SQLite, context direct bijwerken en sync starten
	/**
	 * Voegt een nieuw boek toe aan de lokale SQLite-database, werkt de lijst direct bij en start een synchronisatie.
	 *
	 * @param {NewBookInput} bookInput - De boekgegevens zonder automatisch gegenereerde systeemvelden.
	 * @returns {Promise<Book>} Een promise met het nieuw aangemaakte boek.
	 * @throws {Error} Gooit `ERROR_MESSAGES.AUTH.NOT_LOGGED_IN`, `ERROR_MESSAGES.BOOK.ALREADY_EXISTS` of `ERROR_MESSAGES.BOOK.SAVE_FAILED`.
	 */
	const addBook = useCallback(
		async (bookInput: NewBookInput): Promise<Book> => {
			if (!userId) {
				throw new Error(ERROR_MESSAGES.AUTH.NOT_LOGGED_IN);
			}

			const created = await createBook(bookInput, userId);
			setBooks((prev) => [created, ...prev]);
			syncNow();
			return created;
		},
		[userId, syncNow],
	);

	// 7B. Boek van een vriend met bevestiging op eigen verlanglijst zetten
	/**
	 * Toont een bevestigingsdialoog om een boek (bijv. uit de collectie van een vriend) toe te voegen aan de eigen verlanglijst.
	 *
	 * @param {Book} book - Het boek dat op de eigen verlanglijst gezet moet worden.
	 */
	const promptAddBookToWishlist = useCallback(
		(book: Book) => {
			if (!userId) return;

			Alert.alert(book.title, "Wil je dit boek op je eigen verlanglijst zetten?", [
				{ text: "Annuleren", style: "cancel" },
				{
					text: "Toevoegen",
					onPress: async () => {
						try {
							await addBook({
								googleId: book.googleId,
								title: book.title,
								subtitle: book.subtitle,
								authors: book.authors,
								publisher: book.publisher,
								publishedDate: book.publishedDate,
								description: book.description,
								isbn: book.isbn,
								pageCount: book.pageCount,
								categories: book.categories,
								coverUrl: book.coverUrl,
								language: book.language,
								status: "Verlanglijst",
							});
							Alert.alert("Toegevoegd!", `"${book.title}" staat nu op jouw verlanglijst.`);
						} catch (err: unknown) {
							Alert.alert("Let op", getErrorMessage(err, ERROR_MESSAGES.BOOK.SAVE_FAILED));
						}
					},
				},
			]);
		},
		[userId, addBook],
	);

	// 7C. Status wijzigen met optimistische update + rollback bij fout
	/**
	 * Wijzigt de lees- of bezitsstatus van een boek met een optimistische UI-update en start een synchronisatie.
	 * Zet de status terug en toont een melding als opslaan mislukt.
	 *
	 * @param {string} bookId - De unieke ID van het boek waarvan de status wijzigt.
	 * @param {BookStatus} newStatus - De nieuwe status van het boek.
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de wijziging is verwerkt.
	 */
	const changeBookStatus = useCallback(
		async (bookId: string, newStatus: BookStatus) => {
			const previousBooks = books;

			setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, status: newStatus } : b)));

			try {
				await updateBookStatus(bookId, newStatus);
				syncNow();
			} catch (err: unknown) {
				setBooks(previousBooks);
				Alert.alert("Fout bij bijwerken", getErrorMessage(err, "Kon de boekstatus niet bijwerken."));
			}
		},
		[books, syncNow],
	);

	// 7D. Boek verwijderen met optimistische update + rollback bij fout
	/**
	 * Verwijdert een boek (soft-delete) met een optimistische UI-update en start een synchronisatie.
	 * Zet het boek terug en toont een melding als verwijderen mislukt.
	 *
	 * @param {string} bookId - De unieke ID van het te verwijderen boek.
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra het boek is verwijderd.
	 */
	const removeBook = useCallback(
		async (bookId: string) => {
			const previousBooks = books;

			setBooks((prev) => prev.filter((b) => b.id !== bookId));

			try {
				await deleteBook(bookId);
				syncNow();
			} catch (err: unknown) {
				setBooks(previousBooks);
				Alert.alert("Fout bij verwijderen", getErrorMessage(err, "Kon het boek niet verwijderen."));
			}
		},
		[books, syncNow],
	);

	// 7E. Bevestigingsdialoog + verwijderen + terug navigeren
	/**
	 * Toont een bevestigingsdialoog, verwijdert het boek bij bevestiging en navigeert terug naar het vorige scherm.
	 *
	 * @param {Book} book - Het boek dat verwijderd moet worden.
	 */
	const confirmAndRemoveBook = useCallback(
		(book: Book) => {
			Alert.alert("Boek verwijderen", `Weet je zeker dat je "${book.title}" uit je collectie wilt verwijderen?`, [
				{ text: "Annuleren", style: "cancel" },
				{
					text: "Verwijderen",
					style: "destructive",
					onPress: async () => {
						await removeBook(book.id);
						router.back();
					},
				},
			]);
		},
		[removeBook, router],
	);

	// 8. Afgeleide data voor je Home-scherm (Recent + Tellers)
	const recentBooks = useMemo(() => books.slice(0, 3), [books]);

	const counts = useMemo(
		() => ({
			read: books.filter((b) => b.status === "Gelezen").length,
			owned: books.filter((b) => b.status === "In bezit").length,
			wishlist: books.filter((b) => b.status === "Verlanglijst").length,
		}),
		[books],
	);

	const value = useMemo(
		() => ({
			books,
			recentBooks,
			counts,
			loading,
			syncing,
			error,
			syncError,
			refreshBooks,
			syncNow,
			fetchBookById,
			addBook,
			promptAddBookToWishlist,
			changeBookStatus,
			removeBook,
			confirmAndRemoveBook,
			clearLibraryData,
		}),
		[
			books,
			recentBooks,
			counts,
			loading,
			syncing,
			error,
			syncError,
			refreshBooks,
			syncNow,
			fetchBookById,
			addBook,
			promptAddBookToWishlist,
			changeBookStatus,
			removeBook,
			confirmAndRemoveBook,
			clearLibraryData,
		],
	);

	return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

/**
 * Custom React hook om toegang te krijgen tot de `LibraryContext` (boekencollectie, tellingen, synchronisatie en beheerfuncties).
 * Gooit een foutmelding als deze hook buiten een `LibraryProvider` wordt aangeroepen.
 *
 * @returns {LibraryContextType} De contextwaarde met alle boeken, afgeleide tellingen, laadstatussen en CRUD-acties.
 * @throws {Error} Gooit een foutmelding (`"useLibrary moet binnen een LibraryProvider worden gebruikt."`) als de hook buiten een `LibraryProvider` wordt gebruikt.
 */
export function useLibrary() {
	const context = useContext(LibraryContext);
	if (!context) {
		throw new Error("useLibrary moet binnen een LibraryProvider worden gebruikt.");
	}
	return context;
}
