import {ActivityIndicator, Pressable, Text, View} from 'react-native'
import {SafeAreaView} from "react-native-safe-area-context";
import {darkColors, radius, spacing} from "@/lib/theme";
import OnboardingProgressBar from "@/components/OnboardingProgressBar";
import {Rocket} from "lucide-react-native";
import {router} from "expo-router";
import {useState} from "react";
import {useAuth} from "@/lib/AuthContext";
import {showAlert} from "@/lib/alert";

export default function OnboardingCompletionScreen() {
    const { profile } = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;
    const {completeOnboarding} = useAuth();
    const [saving, setSaving] = useState(false);

    async function handleContinue() {
        setSaving(true);
        const completed = await completeOnboarding();
        setSaving(false);

        if (!completed) {
            showAlert('We could not save your onboarding progress. Please try again.');
            return;
        }

        router.replace('/(app)/home');
    }

    return (
        <SafeAreaView style={{flex: 1, padding: spacing.md}}>
            <OnboardingProgressBar step={4} steps={4} height={20} color={accentColor} />
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <Rocket color={accentColor} size={150} style={{marginBottom: spacing.md}}/>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18}}>Onboarding complete!</Text>
                <Text style={{color: darkColors.textSecondary, fontFamily: 'Quicksand_600SemiBold', fontSize: 16}}>Press continue to start joining clubs!</Text>
            </View>
            <Pressable disabled={saving} onPress={handleContinue} style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, width: '85%', alignSelf: 'center'}}>
                {saving
                    ? <ActivityIndicator color={darkColors.textPrimary}/>
                    : <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular', alignSelf: 'center'}}>Continue -{">"}</Text>}
            </Pressable>
        </SafeAreaView>
    )
}
