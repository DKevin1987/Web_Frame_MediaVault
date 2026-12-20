import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useAuth } from "@/context/AuthContext";
import { useLibrary } from "@/context/LibraryContext";
import { addGoogleBookToCollection } from "@/services/collectionService";
import type { BookStatus } from "@/types/book";
import type { GoogleBookVolume } from "@/types/GoogleBooksResponse";
import { getErrorMessage } from "@/utils/error";
import { useCallback, useState } from "react";

export function useAddToCollection() {
	const { session } = useAuth();
	const { refreshBooks, syncNow } = useLibrary();
	const [isAdding, setIsAdding] = useState(false);

	const userId = session?.user.id;

	const addToCollection = useCallback(
		async (selectedBook: GoogleBookVolume, status: BookStatus): Promise<{ success: boolean; message: string }> => {
			if (!userId) {
				return {
					success: false,
					message: "Je moet ingelogd zijn om een boek op te slaan.",
				};
			}

			setIsAdding(true);
			try {
				await addGoogleBookToCollection(selectedBook, status, userId);
				await refreshBooks();
				syncNow();

				return {
					success: true,
					message: `"${selectedBook.volumeInfo.title}" is opgeslagen onder '${status}'.`,
				};
			} catch (error: unknown) {
				return {
					success: false,
					message: getErrorMessage(error, ERROR_MESSAGES.BOOK.SAVE_FAILED),
				};
			} finally {
				setIsAdding(false);
			}
		},
		[userId, refreshBooks, syncNow],
	);

	return { addToCollection, isAdding };
}
