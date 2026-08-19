import { Alert, Platform } from "react-native";

export function showAlert(message: string) {
    if (Platform.OS === 'web') {
        window.alert(message);
    } else {
        Alert.alert(message);
    }
}

export function showConfirm(message: string, onConfirm: () => void) {
    if (Platform.OS === 'web') {
        if (window.confirm(message)) {
            onConfirm();
        }
    } else {
        Alert.alert(
            'Are you sure?',
            message,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Confirm', onPress: onConfirm, style: 'destructive' },
            ]
        );
    }
}