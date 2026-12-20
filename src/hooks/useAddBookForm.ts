import { ERROR_MESSAGES } from "@/constants/error-constants";
import { useLibrary } from "@/context/LibraryContext";
import type { AddBookFormState } from "@/types/book";
import { getErrorMessage } from "@/utils/error";
import { useCallback, useState } from "react";

const INITIAL_FORM_STATE: AddBookFormState = {
	title: "",
	subtitle: "",
	authors: [""],
	publisher: "",
	publishedDate: "",
	isbn: "",
	pageCount: "",
	categories: [""],
	language: "",
	description: "",
	status: "In bezit",
};

export type SaveBookResult = { success: true; title: string } | { success: false; errorTitle: string; message: string };

export function useAddBookForm() {
	const { addBook } = useLibrary();

	const [form, setForm] = useState<AddBookFormState>(INITIAL_FORM_STATE);
	const [saving, setSaving] = useState<boolean>(false);

	const updateField = useCallback(<K extends keyof AddBookFormState>(key: K, value: AddBookFormState[K]) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	}, []);

	const saveBook = useCallback(async (): Promise<SaveBookResult | null> => {
		if (saving) return null;

		const trimmedTitle = form.title.trim();
		if (!trimmedTitle) {
			return {
				success: false,
				errorTitle: "Titel verplicht",
				message: ERROR_MESSAGES.BOOK.TITLE_REQUIRED,
			};
		}

		const cleanedAuthors = form.authors.map((a) => a.trim()).filter(Boolean);
		const cleanedCategories = form.categories.map((c) => c.trim()).filter(Boolean);
		const parsedPages = parseInt(form.pageCount, 10);

		setSaving(true);
		try {
			await addBook({
				title: trimmedTitle,
				subtitle: form.subtitle.trim() || undefined,
				authors: cleanedAuthors,
				publisher: form.publisher.trim() || undefined,
				publishedDate: form.publishedDate.trim() || undefined,
				isbn: form.isbn.trim() || undefined,
				pageCount: !isNaN(parsedPages) && parsedPages > 0 ? parsedPages : undefined,
				categories: cleanedCategories.length > 0 ? cleanedCategories : undefined,
				language: form.language.trim().toLowerCase() || undefined,
				description: form.description.trim() || undefined,
				status: form.status,
			});

			return { success: true, title: trimmedTitle };
		} catch (error: unknown) {
			return {
				success: false,
				errorTitle: "Fout",
				message: getErrorMessage(error, ERROR_MESSAGES.BOOK.SAVE_FAILED),
			};
		} finally {
			setSaving(false);
		}
	}, [form, saving, addBook]);

	return {
		form,
		updateField,
		saving,
		saveBook,
	};
}
