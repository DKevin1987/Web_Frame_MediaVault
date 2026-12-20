import { useSettings } from "@/context/SettingsContext";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import AddSelfTitle from "./addSelfTitle";

interface AddArrayInputProps {
	title: string;
	values: string[];
	placeholder: string;
	onChangeValues: (updated: string[]) => void;
}

export default function AddArrayInput({ title, values, placeholder, onChangeValues }: AddArrayInputProps) {
	const { theme } = useSettings();

	const handleUpdateItem = (text: string, index: number) => {
		const copy = [...values];
		copy[index] = text;
		onChangeValues(copy);
	};

	const handleAddField = () => {
		onChangeValues([...values, ""]);
	};

	const handleRemoveField = (index: number) => {
		const copy = values.filter((_, i) => i !== index);
		onChangeValues(copy.length > 0 ? copy : [""]);
	};

	return (
		<View style={styles.wrapper}>
			<AddSelfTitle title={title} />

			{values.map((item, index) => (
				<View key={index} style={styles.row}>
					<TextInput
						style={[
							styles.textinput,
							{
								borderColor: theme.border,
								backgroundColor: theme.background,
								color: theme.text,
							},
						]}
						placeholder={`${placeholder}${values.length > 1 ? ` ${index + 1}` : ""}`}
						placeholderTextColor={theme.textSecondary}
						value={item}
						onChangeText={(text) => handleUpdateItem(text, index)}
					/>

					{/* Eerste rij heeft een '+' knop, extra rijen hebben een '-' knop */}
					{index === 0 ? (
						<Pressable
							style={[
								styles.actionButton,
								{
									backgroundColor: theme.primaryButtonBg,
									borderColor: theme.primaryButtonBg,
								},
							]}
							onPress={handleAddField}
						>
							<Text style={[styles.actionText, { color: theme.primaryButtonText }]}>+</Text>
						</Pressable>
					) : (
						<Pressable
							style={[
								styles.actionButton,
								{
									backgroundColor: theme.surface,
									borderColor: theme.border,
								},
							]}
							onPress={() => handleRemoveField(index)}
						>
							<Text style={[styles.actionText, { color: theme.danger }]}>-</Text>
						</Pressable>
					)}
				</View>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		width: "100%",
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		marginBottom: 8,
	},
	textinput: {
		flex: 1,
		borderRadius: 8,
		borderWidth: 1.5,
		height: 44,
		paddingHorizontal: 12,
		fontSize: 15,
	},
	actionButton: {
		width: 44,
		height: 44,
		borderRadius: 8,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	actionText: {
		fontSize: 22,
		fontWeight: "700",
		lineHeight: 24,
	},
});
