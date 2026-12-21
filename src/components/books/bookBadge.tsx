import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { BookStatus } from "@/types/book";


/** De props voor de `BookBadge`-component. */
interface BookBadgeProps {
	/** De momenteel geselecteerde boekstatus (standaard `"In bezit"`). */
	selectedStatus?: BookStatus;
	/**
	 * Optionele callback die wordt aangeroepen wanneer de gebruiker een andere status kiest.
	 *
	 * @param {BookStatus} status - De nieuw gekozen boekstatus (`"In bezit"`, `"Gelezen"` of `"Verlanglijst"`).
	 */
	onSelectStatus?: (status: BookStatus) => void;
}

const STATUS_OPTIONS: BookStatus[] = ["In bezit", "Gelezen", "Verlanglijst"];

/**
 * Statuskiezercomponent met drie pill-knoppen (`"In bezit"`, `"Gelezen"` en `"Verlanglijst"`).
 * Markeert de actieve status visueel en past de kleuren aan op het actieve kleurthema uit `SettingsContext`.
 *
 * @param {BookBadgeProps} props - De component-props.
 * @param {BookStatus} [props.selectedStatus="In bezit"] - De geselecteerde boekstatus.
 * @param {(status: BookStatus) => void} [props.onSelectStatus] - Optionele handler bij het wijzigen van de status.
 * @returns {React.JSX.Element} Een horizontale rij met statusbadges.
 */
export default function BookBadge({
	selectedStatus = "In bezit",
	onSelectStatus,
}: BookBadgeProps) {
	const { theme } = useSettings();

	return (
		<View style={styles.badgeContainer}>
			{STATUS_OPTIONS.map((status) => {
				const isActive = selectedStatus === status;

				return (
					<Pressable
						key={status}
						style={[
							styles.badge,
							{
								borderColor: isActive ? theme.primaryButtonBg : theme.border,
								backgroundColor: isActive ? theme.primaryButtonBg : theme.secondaryButtonBg,
							},
						]}
						onPress={() => onSelectStatus?.(status)}
					>
						<Text
							style={[
								styles.badgeText,
								{
									color: isActive ? theme.primaryButtonText : theme.secondaryButtonText,
								},
							]}
						>
							{status}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	badgeContainer: {
		flexDirection: "row",
		gap: 8,
		marginBottom: 20,
	},
	badge: {
		flex: 1,
		paddingVertical: 6,
		borderWidth: 1.5,
		borderRadius: 20,
		alignItems: "center",
	},
	badgeText: {
		fontSize: 13,
		fontWeight: "500",
	},
});