import { ERROR_MESSAGES } from "@/constants/error-constants";
import { getErrorMessage } from "@/utils/error";

export function handleDbError(name: string, error: unknown): void;
export function handleDbError(name: string, error: unknown, fallback: string): never;
export function handleDbError(name: string, error: unknown, fallback?: string): void {
	console.error(`SQLite fout in ${name}:`, error);

	if (!fallback) return;

	const msg = getErrorMessage(error, fallback);
	if (msg.includes("UNIQUE constraint failed")) {
		throw new Error(ERROR_MESSAGES.BOOK.ALREADY_EXISTS);
	}
	throw new Error(msg);
}
