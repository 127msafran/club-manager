import { DefaultTheme, DarkTheme, Slot, ThemeProvider } from 'expo-router';
import {AuthProvider, useAuth} from "@/lib/AuthContext";
import {ActivityIndicator, View} from "react-native";
import * as SplashScreen from "expo-splash-screen";
import {Quicksand_600SemiBold, Quicksand_700Bold, useFonts} from "@expo-google-fonts/quicksand";
import {Inter_400Regular, Inter_600SemiBold} from "@expo-google-fonts/inter";
import {useEffect} from "react";
import {darkColors} from "@/lib/theme";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {StatusBar} from "expo-status-bar";
import {useColorScheme} from "react-native";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const colorScheme = useColorScheme();
    const baseNavigationTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
    const navigationTheme = {
        ...baseNavigationTheme,
        colors: {
            ...baseNavigationTheme.colors,
            background: darkColors.background,
            card: darkColors.background,
        },
    };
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
        <SafeAreaProvider style={{backgroundColor: darkColors.background}}>
            <ThemeProvider value={navigationTheme}>
                <AuthProvider>
                    <RootNavigator />
                </AuthProvider>
            </ThemeProvider>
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
