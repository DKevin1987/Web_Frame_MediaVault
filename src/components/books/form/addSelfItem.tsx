import { useSettings } from "@/context/SettingsContext";
import { StyleSheet, TextInput, type TextInputProps } from "react-native";
import AddSelfTitle from "./addSelfTitle";

interface AddSelfItemProps extends TextInputProps {
	title: string;
	value: string;
	onChangeText: (text: string) => void;
}

export default function AddSelfItem({ title, value, onChangeText, multiline = false, ...rest }: AddSelfItemProps) {
	const { theme } = useSettings();

	return (
		<>
			<AddSelfTitle title={title} />
			<TextInput
				style={[
					styles.textinput,
					multiline && styles.multilineInput,
					{
						borderColor: theme.border,
						backgroundColor: theme.background,
						color: theme.text,
					},
				]}
				placeholderTextColor={theme.textSecondary}
				value={value}
				onChangeText={onChangeText}
				multiline={multiline}
				textAlignVertical={multiline ? "top" : "center"}
				{...rest}
			/>
		</>
	);
}

const styles = StyleSheet.create({
	textinput: {
		width: "100%",
		borderRadius: 8,
		borderWidth: 1.5,
		height: 44,
		paddingHorizontal: 12,
		fontSize: 15,
	},
	multilineInput: {
		height: 110,
		paddingVertical: 10,
	},
});
