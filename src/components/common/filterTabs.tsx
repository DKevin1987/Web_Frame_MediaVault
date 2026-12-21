import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

/** De props voor de generieke `FilterTabs`-component. */
interface FilterTabsProps<T extends string> {
	/** De lijst met beschikbare filteropties die als tabbladen worden weergegeven. */
	tabs: readonly T[];
	/** De momenteel geselecteerde filteroptie. */
	selected: T;
	/**
	 * Callback die wordt aangeroepen wanneer de gebruiker een ander tabblad selecteert.
	 *
	 * @param {T} tab - De nieuw gekozen filteroptie.
	 */
	onSelect: (tab: T) => void;
}

/**
 * Herbruikbare generieke filterbalk waarmee de gebruiker kan wisselen tussen meerdere opties (zoals boekstatussen of zoekfilters).
 * Markeert het geselecteerde tabblad visueel en past de styling aan op het actieve kleurthema.
 *
 * @template {string} T
 * @param {FilterTabsProps<T>} props - De component-props.
 * @param {readonly T[]} props.tabs - De lijst met filteropties.
 * @param {T} props.selected - De actieve filteroptie.
 * @param {(tab: T) => void} props.onSelect - Handler bij het selecteren van een tabblad.
 * @returns {React.JSX.Element} Een horizontale rij met klikbare filterknoppen.
 */
export default function FilterTabs<T extends string>({
	tabs,
	selected,
	onSelect,
}: FilterTabsProps<T>) {
	const { theme } = useSettings();

	return (
		<View style={styles.listButtonContainer}>
			{tabs.map((tab) => {
				const isActive = selected === tab;
				return (
					<Pressable
						key={tab}
						style={[
							styles.listButton,
							{
								borderColor: isActive ? theme.primaryButtonBg : theme.border,
								backgroundColor: isActive
									? theme.primaryButtonBg
									: theme.secondaryButtonBg,
							},
						]}
						onPress={() => onSelect(tab)}
					>
						<Text
							style={[
								styles.listButtonText,
								{
									color: isActive
										? theme.primaryButtonText
										: theme.secondaryButtonText,
								},
							]}
						>
							{tab}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	listButtonContainer: {
		width: "100%",
		height: 50,
		flexDirection: "row",
		justifyContent: "space-between",
		gap: 8,
		alignItems: "center",
		marginBottom: 20,
	},
	listButton: {
		flex: 1,
		height: 40,
		borderWidth: 1.5,
		borderRadius: 20,
		alignItems: "center",
		justifyContent: "center",
	},
	listButtonText: {
		fontSize: 14,
		fontWeight: "600",
	},
});