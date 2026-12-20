import { useState } from "react";

export function useAuthForm() {
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState<boolean>(false);

	const executeSubmit = async (
		validationError: string | null,
		action: () => Promise<boolean>
	): Promise<boolean> => {
		if (submitting) return false;
		setErrorMessage(null);

		if (validationError) {
			setErrorMessage(validationError);
			return false;
		}

		setSubmitting(true);
		const success = await action();
		setSubmitting(false);

		return success;
	};

	return {
		errorMessage,
		setErrorMessage,
		submitting,
		executeSubmit,
	};
}