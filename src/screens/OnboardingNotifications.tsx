import {SafeAreaView} from "react-native-safe-area-context";
import {Pressable, Text, View, Platform} from "react-native";
import {darkColors, radius, spacing} from "@/lib/theme";
import OnboardingProgressBar from "@/components/OnboardingProgressBar";
import {Bell, BellRing} from "lucide-react-native";
import {useState} from "react";
import * as Notifications from 'expo-notifications';
import {router} from "expo-router";
import {useAuth} from "@/lib/AuthContext";

export default function OnboardingNotificationsScreen() {
    const { profile } = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);

    async function enableNotifications() {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'General',
                importance: Notifications.AndroidImportance.DEFAULT,
            });
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        setNotificationsEnabled(finalStatus === 'granted');
    }

    return (
        <SafeAreaView style={{flex: 1, padding: spacing.md}}>
            <OnboardingProgressBar step={3} steps={4} height={20} color={accentColor} />
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <Pressable onPress={enableNotifications}>
                    {notificationsEnabled ? (
                        <BellRing color={accentColor} size={150} style={{marginBottom: spacing.md}}/>
                    ) : (
                        <Bell color={accentColor} size={150} style={{marginBottom: spacing.md}}/>
                    )}
                </Pressable>
                {notificationsEnabled ? (<Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18}}>Notifications enabled!</Text>) : (<Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18}}>Press the bell to enable notifications!</Text>)}
                <Text style={{color: darkColors.textSecondary, fontFamily: 'Quicksand_600SemiBold', fontSize: 16, textAlign: 'center'}}>If you don't want to enable notifications, press continue to move on</Text>
            </View>
            <Pressable onPress={() => router.push('/(onboarding)/finish')} style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, width: '85%', alignSelf: 'center'}}>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular', alignSelf: 'center'}}>Continue -{">"}</Text>
            </Pressable>
        </SafeAreaView>
    )
}
