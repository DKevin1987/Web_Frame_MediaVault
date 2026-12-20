import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { clearLocalUserData, createBook, deleteBook, getAllBooks, getBookById, initDatabase, updateBookStatus } from "@/database/sqlite";
import { syncBooksWithSupabase } from "@/services/supabase/syncBooks";
import type { Book, BookStatus } from "@/types/book";
import { getErrorMessage } from "@/utils/error";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Alert } from "react-native";

type NewBookInput = Omit<Book, "id" | "userId" | "updatedAt" | "synced">;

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

	const clearLibraryData = useCallback(async () => {
		if (userId) {
			await clearLocalUserData(userId);
			await AsyncStorage.removeItem(`@last_sync_books_${userId}`);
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
	const fetchBookById = useCallback(async (bookId: string): Promise<Book | null> => {
		try {
			return await getBookById(bookId);
		} catch (err: unknown) {
			Alert.alert("Fout", getErrorMessage(err, ERROR_MESSAGES.BOOK.NOT_FOUND));
			return null;
		}
	}, []);

	// 7A. Nieuw boek toevoegen aan SQLite, context direct bijwerken en sync starten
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

export function useLibrary() {
	const context = useContext(LibraryContext);
	if (!context) {
		throw new Error("useLibrary moet binnen een LibraryProvider worden gebruikt.");
	}
	return context;
}
