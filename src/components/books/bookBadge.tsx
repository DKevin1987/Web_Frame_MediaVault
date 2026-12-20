import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSettings } from "@/context/SettingsContext";
import { BookStatus } from "@/types/book";


interface BookBadgeProps {
	selectedStatus?: BookStatus;
	onSelectStatus?: (status: BookStatus) => void;
}

const STATUS_OPTIONS: BookStatus[] = ["In bezit", "Gelezen", "Verlanglijst"];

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