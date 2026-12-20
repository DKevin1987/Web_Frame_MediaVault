import licensesData from "@/data/licenses.json";
import ScreenTitleWithBack from "@/components/navigation/screenTitleWithBack";
import { useSettings } from "@/context/SettingsContext";
import { FlatList, StyleSheet, Text, View } from "react-native";


interface LicenseInfo {
	licenses?: string;
	publisher?: string;
}

const licenseList = Object.entries(licensesData as Record<string, LicenseInfo>).map(
	([name, info]) => ({
		id: name,
		name,
		licenses: info.licenses ?? "Onbekend",
		publisher: info.publisher || "Onbekend",
	})
);

export default function LicenseScreen() {
	const { theme } = useSettings();

	return (
		<View style={[styles.container, { backgroundColor: theme.background }]}>
			<ScreenTitleWithBack />
			<FlatList
				data={licenseList}
				keyExtractor={(item) => item.id}
				showsVerticalScrollIndicator={false}
				renderItem={({ item }) => (
					<View style={[styles.item, { borderBottomColor: theme.border }]}>
						<Text style={[styles.title, { color: theme.text }]}>{item.name}</Text>
						<Text style={[styles.subtitle, { color: theme.textSecondary }]}>
							Licentie: {item.licenses}
						</Text>
						<Text style={[styles.publisher, { color: theme.textSecondary }]}>
							Auteur: {item.publisher}
						</Text>
					</View>
				)}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 25,
		paddingHorizontal: 24,
	},
	item: {
		paddingVertical: 12,
		borderBottomWidth: 1,
	},
	title: {
		fontSize: 16,
		fontWeight: "bold",
	},
	subtitle: {
		fontSize: 14,
		marginTop: 2,
	},
	publisher: {
		fontSize: 12,
		marginTop: 2,
	},
});