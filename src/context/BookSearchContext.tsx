import { ERROR_MESSAGES } from "@/constants/error-constants";
import { buildVolumesUrl, GOOGLE_BOOKS_PAGE_SIZE, type SearchField } from "@/services/googleBooks";
import { GoogleBooksResponse, GoogleBookVolume } from "@/types/GoogleBooksResponse";
import { getErrorMessage } from "@/utils/error";
import { useRouter } from "expo-router";
import React, { createContext, useContext, useRef, useState } from "react";

export type { SearchField };

/** De vorm van de waarde die via de `BookSearchContext` beschikbaar wordt gesteld aan onderliggende componenten. */
interface BookSearchContextType {
	books: GoogleBookVolume[];
	totalItems: number;
	selectedBook: GoogleBookVolume | null;
	lastQuery: string;
	loading: boolean;
	loadingMore: boolean;
	hasMore: boolean;
	error: string | null;
	searchBooks: (query: string, field?: SearchField) => Promise<void>;
	loadMoreBooks: () => Promise<void>;
	selectBook: (book: GoogleBookVolume) => void;
}

const BookSearchContext = createContext<BookSearchContextType | undefined>(undefined);


/**
 * React Context Provider die de zoekfunctionaliteit via de Google Books API beheert.
 * Verwerkt nieuwe zoekopdrachten, ondersteunt oneindig scrollen (paginering via `loadMoreBooks`),
 * houdt laad- en foutstatussen bij en navigeert automatisch naar de detail- of resultatenpagina.
 *
 * @param {{ children: React.ReactNode }} props - De component-props met de onderliggende React-elementen.
 * @param {React.ReactNode} props.children - De child-componenten die toegang krijgen tot de zoekcontext.
 * @returns {React.JSX.Element} De `BookSearchContext.Provider` met zoekresultaten, laadstatussen en zoekfuncties.
 */
export function BookSearchProvider({ children }: { children: React.ReactNode }) {
	const router = useRouter();
	const [books, setBooks] = useState<GoogleBookVolume[]>([]);
	const [selectedBook, setSelectedBook] = useState<GoogleBookVolume | null>(null);
	const [lastQuery, setLastQuery] = useState<string>("");
	const [lastField, setLastField] = useState<SearchField>("all");
	const [loading, setLoading] = useState<boolean>(false);
	const [loadingMore, setLoadingMore] = useState<boolean>(false);
	const [hasMore, setHasMore] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);
	const [totalItems, setTotalItems] = useState<number>(0);

	const nextStartIndex = useRef<number>(0);
	const isFetchingMore = useRef<boolean>(false);

	// Eerste zoekopdracht (startIndex = 0)
	/**
	 * Voert een nieuwe zoekopdracht uit via de Google Books API, reset de paginering
	 * en navigeert automatisch naar `/searchDetail` (bij 1 resultaat) of `/searchList` (bij meerdere resultaten).
	 *
	 * @param {string} query - De zoekterm waarop gezocht moet worden.
	 * @param {SearchField} [field="all"] - Het optionele zoekveld (bijv. titel, auteur of ISBN).
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de zoekopdracht en eventuele navigatie zijn verwerkt.
	 */
	const searchBooks = async (rawQuery: string, field: SearchField = "all") => {
		const cleaned = rawQuery.trim();
		if (!cleaned) return;

		setLoading(true);
		setError(null);
		setLastQuery(cleaned);
		setLastField(field);
		setTotalItems(0);
		setHasMore(true);
		nextStartIndex.current = GOOGLE_BOOKS_PAGE_SIZE;

		const url = buildVolumesUrl(cleaned, field, 0);

		try {
			const response = await fetch(url);
			if (!response.ok) {
				throw new Error(ERROR_MESSAGES.SEARCH.API_ERROR(response.status));
			}

			const data: GoogleBooksResponse = await response.json();
			setTotalItems(data.totalItems ?? 0);
			const foundBooks = data.items ?? [];
			setBooks(foundBooks);

			setHasMore(foundBooks.length === GOOGLE_BOOKS_PAGE_SIZE);

			if (foundBooks.length === 1) {
				setSelectedBook(foundBooks[0]);
				router.push("/searchDetail");
			} else if (foundBooks.length > 1) {
				router.push("/searchList");
			}
		} catch (err: unknown) {
			setError(getErrorMessage(err, ERROR_MESSAGES.SEARCH.FAILED));
		} finally {
			setLoading(false);
		}
	};

	// Volgende reeks boeken ophalen bij naar beneden scrollen
	/**
	 * Haalt de volgende pagina met zoekresultaten op voor de laatst uitgevoerde zoekopdracht
	 * en voegt unieke boeken toe aan de bestaande lijst (voor oneindig scrollen).
	 *
	 * @returns {Promise<void>} Een promise die wordt afgerond zodra de extra resultaten zijn geladen.
	 */
	const loadMoreBooks = async () => {
		if (loading || isFetchingMore.current || !hasMore || !lastQuery) return;

		isFetchingMore.current = true;
		setLoadingMore(true);

		const startIndex = nextStartIndex.current;
		const url = buildVolumesUrl(lastQuery, lastField, startIndex);

		try {
			const response = await fetch(url);
			if (!response.ok) {
				throw new Error(ERROR_MESSAGES.SEARCH.API_ERROR(response.status));
			}

			const data: GoogleBooksResponse = await response.json();
			const newBooks = data.items ?? [];

			nextStartIndex.current = startIndex + GOOGLE_BOOKS_PAGE_SIZE;

			if (newBooks.length === 0) {
				setHasMore(false);
				return;
			}

			setBooks((prevBooks) => {
				const existingIds = new Set(prevBooks.map((b) => b.id));
				const uniqueNewBooks = newBooks.filter((b) => !existingIds.has(b.id));
				return [...prevBooks, ...uniqueNewBooks];
			});
		} catch (err: unknown) {
			console.log("Fout bij extra laden:", getErrorMessage(err, ERROR_MESSAGES.SEARCH.FAILED));
		} finally {
			isFetchingMore.current = false;
			setLoadingMore(false);
		}
	};

	/**
	 * Stelt een specifiek boek in als actief geselecteerd boek en navigeert naar de detailpagina (`/searchDetail`).
	 *
	 * @param {GoogleBookVolume} book - Het gekozen Google Books-volume om te bekijken.
	 */
	const selectBook = (book: GoogleBookVolume) => {
		setSelectedBook(book);
		router.push("/searchDetail");
	};

	return (
		<BookSearchContext.Provider
			value={{
				books,
				totalItems,
				selectedBook,
				lastQuery,
				loading,
				loadingMore,
				hasMore,
				error,
				searchBooks,
				loadMoreBooks,
				selectBook,
			}}
		>
			{children}
		</BookSearchContext.Provider>
	);
}


/**
 * Custom React hook om toegang te krijgen tot de `BookSearchContext` (zoekresultaten en zoekacties).
 * Gooit een foutmelding als deze hook buiten een `BookSearchProvider` wordt aangeroepen.
 *
 * @returns {BookSearchContextType} De contextwaarde met gevonden boeken, laadstatussen en zoekfuncties.
 * @throws {Error} Gooit `ERROR_MESSAGES.SEARCH.CONTEXT_MISSING` als de hook buiten een `BookSearchProvider` wordt gebruikt.
 */
export function useBookSearch() {
	const context = useContext(BookSearchContext);
	if (!context) {
		throw new Error(ERROR_MESSAGES.SEARCH.CONTEXT_MISSING);
	}
	return context;
}
