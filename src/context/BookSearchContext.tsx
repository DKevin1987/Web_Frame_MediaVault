import { ERROR_MESSAGES } from "@/constants/error-constants";
import { buildVolumesUrl, GOOGLE_BOOKS_PAGE_SIZE, type SearchField } from "@/services/googleBooks";
import { GoogleBooksResponse, GoogleBookVolume } from "@/types/GoogleBooksResponse";
import { getErrorMessage } from "@/utils/error";
import { useRouter } from "expo-router";
import React, { createContext, useContext, useRef, useState } from "react";

export type { SearchField };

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

export function useBookSearch() {
	const context = useContext(BookSearchContext);
	if (!context) {
		throw new Error(ERROR_MESSAGES.SEARCH.CONTEXT_MISSING);
	}
	return context;
}
