import { Slot } from 'expo-router';
import {AuthProvider, useAuth} from "@/lib/AuthContext";
import {ActivityIndicator, View} from "react-native";
import * as SplashScreen from "expo-splash-screen";
import {Quicksand_600SemiBold, Quicksand_700Bold, useFonts} from "@expo-google-fonts/quicksand";
import {Inter_400Regular, Inter_600SemiBold} from "@expo-google-fonts/inter";
import {useEffect} from "react";
import {darkColors} from "@/lib/theme";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {StatusBar} from "expo-status-bar";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        Quicksand_600SemiBold,
        Quicksand_700Bold,
        Inter_400Regular,
        Inter_600SemiBold,
    });

    useEffect(() => {
        if (fontsLoaded) {
            void SplashScreen.hideAsync();
        }
    }, [fontsLoaded]);

    if (!fontsLoaded) {
        return null;
    }

    return (
        <SafeAreaProvider>
            <AuthProvider>
                <RootNavigator />
            </AuthProvider>
            <StatusBar style="light" />
        </SafeAreaProvider>);
}

function RootNavigator() {
    const { loading } = useAuth();

    if (loading) {
        return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={darkColors.accent}/></View>;
    } else {
        return <Slot/>
    }
}