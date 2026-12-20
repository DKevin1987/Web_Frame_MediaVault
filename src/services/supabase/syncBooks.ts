import { getBookById, getDatabase, getUnsyncedBooks, hardDeleteBook, insertBook, markBookAsSynced } from "@/database/sqlite";
import { supabase } from "@/services/supabase/supabase";
import { mapBookToSupabase } from "@/utils/bookMapper";
import { getErrorMessage } from "@/utils/error";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { canSyncOnCurrentNetwork } from "../device/mobileDataService";

const getLastSyncKey = (userId: string) => `@last_sync_books_${userId}`;

export type SyncResult =
	| { status: "offline" }
	| { status: "mobile_data_disabled" }
	| { status: "synced" }
	| { status: "error"; message: string };

export async function syncBooksWithSupabase(userId: string, useMobileData: boolean = true): Promise<SyncResult> {
	const networkCheck = await canSyncOnCurrentNetwork(useMobileData);
	if (!networkCheck.allowed) {
		return { status: networkCheck.reason };
	}

	try {
		const db = await getDatabase();
		const lastSyncKey = getLastSyncKey(userId);
		const lastSyncAt = await AsyncStorage.getItem(lastSyncKey);

		// ---------------------------------------------------------
		// STAP A: PUSH (stuur alle lokale wijzigingen met synced = 0)
		// ---------------------------------------------------------
		const unsyncedBooks = await getUnsyncedBooks(userId);

		if (unsyncedBooks.length > 0) {
			const payload = unsyncedBooks.map((book) => mapBookToSupabase(book, userId));

			const { error: pushError } = await supabase.from("books").upsert(payload, { onConflict: "id" });

			if (pushError) throw pushError;

			await db.withTransactionAsync(async () => {
				for (const book of unsyncedBooks) {
					if (book.deletedAt) {
						await hardDeleteBook(book.id);
					} else {
						await markBookAsSynced(book.id, userId);
					}
				}
			});
		}

		// ---------------------------------------------------------
		// STAP B: PULL (haal alleen nieuwere rijen op sinds lastSyncAt)
		// ---------------------------------------------------------
		let pullQuery = supabase.from("books").select("*").eq("user_id", userId).order("updated_at", { ascending: true });

		if (lastSyncAt) {
			pullQuery = pullQuery.gt("updated_at", lastSyncAt);
		}

		const { data: remoteBooks, error: pullError } = await pullQuery;
		if (pullError) throw pullError;

		let newestTimestamp = lastSyncAt;

		if (remoteBooks && remoteBooks.length > 0) {
			await db.withTransactionAsync(async () => {
				for (const remote of remoteBooks) {
					if (!newestTimestamp || remote.updated_at > newestTimestamp) {
						newestTimestamp = remote.updated_at;
					}

					if (remote.deleted_at) {
						await hardDeleteBook(remote.id);
						continue;
					}

					const localBook = await getBookById(remote.id);
					const remoteIsNewer = !localBook || new Date(remote.updated_at) > new Date(localBook.updatedAt);

					if (remoteIsNewer) {
						await insertBook({
							id: remote.id,
							userId: remote.user_id,
							googleId: remote.google_id ?? undefined,
							title: remote.title,
							subtitle: remote.subtitle ?? undefined,
							authors: remote.authors ?? [],
							publisher: remote.publisher ?? undefined,
							publishedDate: remote.published_date ?? undefined,
							description: remote.description ?? undefined,
							isbn: remote.isbn ?? undefined,
							pageCount: remote.page_count ?? undefined,
							categories: remote.categories ?? undefined,
							coverUrl: remote.cover_url ?? undefined,
							language: remote.language ?? undefined,
							status: remote.status,
							updatedAt: remote.updated_at,
							synced: true,
						});
					}
				}
			});
		}

		// Bewaar het nieuwste tijdstip voor de volgende delta-sync
		const nextSyncTimestamp = newestTimestamp ?? new Date().toISOString();
		await AsyncStorage.setItem(lastSyncKey, nextSyncTimestamp);

		return { status: "synced" };
	} catch (err: unknown) {
		const message = getErrorMessage(err, "Synchronisatie met cloud mislukt.");
		console.error("Synchronisatie mislukt:", message);
		return { status: "error", message };
	}
}
