import { ERROR_MESSAGES } from "@/constants/error-constants";

export function getErrorMessage(error: unknown, fallback: string = ERROR_MESSAGES.GENERAL.UNKNOWN): string {
	if (error instanceof Error && error.message) {
		return error.message;
	}
	if (typeof error === "object" && error !== null && "message" in error && typeof (error as { message: unknown }).message === "string") {
		return (error as { message: string }).message;
	}
	if (typeof error === "string" && error.trim().length > 0) {
		return error;
	}
	return fallback;
}
