import {SafeAreaView} from "react-native-safe-area-context";
import {Pressable, Text, View} from "react-native";
import {darkColors, spacing} from "@/lib/theme";
import OnboardingProgressBar from "@/components/OnboardingProgressBar";
import {Bell, BellRing} from "lucide-react-native";
import {useState} from "react";

export default function OnboardingNotificationsScreen() {
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);

    return (
        <SafeAreaView style={{flex: 1, padding: spacing.md}}>
            <OnboardingProgressBar step={3} steps={4} height={20} color={darkColors.accent} />
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <Pressable onPress={() => setNotificationsEnabled(true)}>
                    {notificationsEnabled ? (
                        <BellRing color={darkColors.accent} size={150} style={{marginBottom: spacing.md}}/>
                    ) : (
                        <Bell color={darkColors.accent} size={150} style={{marginBottom: spacing.md}}/>
                    )}
                </Pressable>
                {notificationsEnabled ? (<Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18}}>Notifications enabled!</Text>) : (<Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18}}>Press me to enable notifications!</Text>)}

            </View>
        </SafeAreaView>
    )
}