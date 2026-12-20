import { useState, useCallback } from "react";
import { BarcodeScanningResult, CameraView, useCameraPermissions } from "expo-camera";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSettings } from "@/context/SettingsContext";

interface CameraProps {
	onScan: (isbn: string) => void;
}

export default function Camera({ onScan }: CameraProps) {
	const [permission, requestPermission] = useCameraPermissions();
	const [scanned, setScanned] = useState(false);
	const { theme } = useSettings();

	// Reset de scanner automatisch zodra de gebruiker terugkeert naar dit scherm
	useFocusEffect(
		useCallback(() => {
			setScanned(false);
		}, [])
	);

	const handleBarcodeScanned = (result: BarcodeScanningResult) => {
		if (scanned) return;
		setScanned(true);
		onScan(result.data);
	};

	const previewBoxStyle = [
		styles.cameraPreview,
		{
			backgroundColor: theme.surface,
			borderColor: theme.border,
		},
	];

	// 1. Permissiestatus is nog aan het laden
	if (!permission) {
		return (
			<View style={[previewBoxStyle, styles.center]}>
				<ActivityIndicator size="small" color={theme.text} />
			</View>
		);
	}

	// 2. Geen toegang (nog niet gevraagd of geweigerd)
	if (!permission.granted) {
		const canAsk = permission.canAskAgain;

		return (
			<View style={previewBoxStyle}>
				<View style={styles.cameraInfoZone}>
					<Text style={[styles.cameraText, { color: theme.text }]}>
						Geen toegang tot de camera
					</Text>
					<Text style={[styles.cameraSubText, { color: theme.textSecondary }]}>
						{canAsk
							? "Geef permissie om ISBN-barcodes van boeken te scannen."
							: "Cameratoegang is geblokkeerd. Schakel dit in via je telefooninstellingen."}
					</Text>
				</View>
				<View style={styles.cameraButtonZone}>
					<Pressable
						style={[
							styles.button,
							{
								backgroundColor: theme.primaryButtonBg,
								borderColor: theme.primaryButtonBg,
							},
						]}
						onPress={canAsk ? requestPermission : () => Linking.openSettings()}
					>
						<Text style={[styles.buttonText, { color: theme.primaryButtonText }]}>
							{canAsk ? "Toegang verlenen" : "Open instellingen"}
						</Text>
					</Pressable>
				</View>
			</View>
		);
	}

	// 3. Permissie verleend -> actieve camera
	return (
		<View style={previewBoxStyle}>
			<CameraView
				style={styles.camera}
				facing="back"
				barcodeScannerSettings={{
					barcodeTypes: ["ean13", "ean8"],
				}}
				onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
			/>
			<View style={styles.cameraButtonZone}>
				<Pressable
					style={[
						styles.button,
						{
							backgroundColor: theme.primaryButtonBg,
							borderColor: theme.primaryButtonBg,
						},
					]}
					onPress={() => setScanned(false)}
					disabled={!scanned}
				>
					<Text style={[styles.buttonText, { color: theme.primaryButtonText }]}>
						{scanned ? "Opnieuw scannen" : "Richt op barcode..."}
					</Text>
				</Pressable>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	cameraPreview: {
		width: "100%",
		height: 250,
		borderWidth: 2,
		borderRadius: 8,
		marginBottom: 16,
		padding: 16,
		justifyContent: "space-between",
		overflow: "hidden",
		position: "relative",
	},
	camera: {
		flex: 1,
		borderRadius: 4,
	},
	center: {
		justifyContent: "center",
		alignItems: "center",
	},
	cameraInfoZone: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 8,
	},
	cameraText: {
		fontSize: 15,
		fontWeight: "600",
		textAlign: "center",
	},
	cameraSubText: {
		fontSize: 13,
		marginTop: 4,
		textAlign: "center",
	},
	cameraButtonZone: {
		width: "100%",
		marginTop: 10,
	},
	button: {
		width: "100%",
		height: 46,
		borderWidth: 2,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonText: {
		fontSize: 15,
		fontWeight: "600",
	},
});