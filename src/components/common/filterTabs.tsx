import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface FilterTabsProps<T extends string> {
	tabs: readonly T[];
	selected: T;
	onSelect: (tab: T) => void;
}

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