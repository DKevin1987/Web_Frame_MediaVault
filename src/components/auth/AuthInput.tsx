import { View, Text, TextInput, StyleSheet, type TextInputProps } from "react-native";
import { useSettings } from "@/context/SettingsContext";

interface AuthInputProps extends TextInputProps {
	label: string;
	hasError?: boolean;
	helperText?: string;
	helperIsError?: boolean;
}

export function AuthInput({
	label,
	hasError = false,
	helperText,
	helperIsError = false,
	...inputProps
}: AuthInputProps) {
	const { theme } = useSettings();

	return (
		<View style={styles.wrapper}>
			<Text style={[styles.label, { color: theme.text }]}>{label}</Text>
			<TextInput
				style={[
					styles.input,
					{
						borderColor: hasError ? theme.danger : theme.border,
						backgroundColor: theme.background,
						color: theme.text,
					},
				]}
				placeholderTextColor={theme.textSecondary}
				{...inputProps}
			/>
			{helperText && (
				<Text
					style={[
						styles.helperText,
						{ color: helperIsError ? theme.danger : theme.textSecondary },
					]}
				>
					{helperText}
				</Text>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		width: "100%",
	},
	label: {
		fontSize: 14,
		fontWeight: "600",
		marginBottom: 6,
		marginTop: 14,
	},
	input: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		paddingHorizontal: 12,
		fontSize: 15,
	},
	helperText: {
		fontSize: 11,
		marginTop: 4,
	},
});