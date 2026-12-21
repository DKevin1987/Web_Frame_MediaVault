import { ERROR_MESSAGES } from "@/constants/error-constants";
import { getErrorMessage } from "@/utils/error";

/**
 * Logt een SQLite-databasefout in de console zonder een uitzondering (exception) te gooien.
 *
 * @param {string} name - De naam van de databasefunctie waarin de fout optrad.
 * @param {unknown} error - Het opgevangen foutobject of de foutmelding.
 */
export function handleDbError(name: string, error: unknown): void;

/**
 * Logt een SQLite-databasefout in de console en gooit direct een leesbare foutmelding op basis van de opgegeven fallback-tekst
 * (of een specifieke melding bij een dubbele vermelding).
 *
 * @param {string} name - De naam van de databasefunctie waarin de fout optrad.
 * @param {unknown} error - Het opgevangen foutobject of de foutmelding.
 * @param {string} fallback - De standaard foutmelding die wordt gebruikt als er geen specifiek bericht uit de fout kan worden gehaald.
 * @returns {never} Gooit altijd een `Error` en keert daarom nooit terug.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.ALREADY_EXISTS` bij een UNIQUE-constraintfout, anders de uitgelezen foutmelding of de opgegeven `fallback`.
 */
export function handleDbError(name: string, error: unknown, fallback: string): never;

/**
 * Centrale foutafhandeling voor SQLite-databasebewerkingen.
 * Logt de fout in de console en gooit, indien een `fallback`-melding is meegegeven, een gebruikersvriendelijke `Error` op.
 *
 * @param {string} name - De naam van de databasefunctie waarin de fout optrad.
 * @param {unknown} error - Het opgevangen foutobject.
 * @param {string} [fallback] - Optionele standaard foutmelding; wanneer aanwezig wordt er een `Error` gegooid.
 * @throws {Error} Gooit `ERROR_MESSAGES.BOOK.ALREADY_EXISTS` bij een UNIQUE-constraintfout, of anders de uitgelezen foutmelding / opgegeven `fallback` (alleen wanneer `fallback` is meegegeven).
 */
export function handleDbError(name: string, error: unknown, fallback?: string): void {
	console.error(`SQLite fout in ${name}:`, error);

	if (!fallback) return;

	const msg = getErrorMessage(error, fallback);
	if (msg.includes("UNIQUE constraint failed")) {
		throw new Error(ERROR_MESSAGES.BOOK.ALREADY_EXISTS);
	}
	throw new Error(msg);
}
