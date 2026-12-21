import { useState } from "react";


/**
 * Custom React hook voor het beheren van de status en verzendlogica van authenticatieformulieren (zoals inloggen en registreren).
 * Houdt foutmeldingen (`errorMessage`) en de laadstatus (`submitting`) bij, voorkomt dubbele inzendingen
 * en controleert eventuele validatiefouten voordat een asynchrone actie wordt uitgevoerd.
 *
 * @returns {{
 *   errorMessage: string | null;
 *   setErrorMessage: React.Dispatch<React.SetStateAction<string | null>>;
 *   submitting: boolean;
 *   executeSubmit: (validationError: string | null, action: () => Promise<boolean>) => Promise<boolean>;
 * }} Een object met de huidige foutmelding (`errorMessage`), een setter hiervoor (`setErrorMessage`), de verzendstatus (`submitting`) en de hulpfunctie `executeSubmit`.
 */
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