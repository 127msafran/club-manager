import {Pressable, Text, View} from 'react-native';
import {darkColors, radius, spacing} from "@/lib/theme";
import {SafeAreaView, useSafeAreaInsets} from "react-native-safe-area-context";
import {router} from "expo-router";
import {CircleCheck} from "lucide-react-native";
import OnboardingProgressBar from "@/components/OnboardingProgressBar";

export default function OnboardingIndexScreen() {
    const insets = useSafeAreaInsets();

    return (
        <SafeAreaView style={{flex: 1}}>
            <View style={{position: 'absolute', top: insets.top + spacing.md, left: spacing.md, right: spacing.md, zIndex: 1}}>
                <OnboardingProgressBar step={1} steps={4} height={20} color={darkColors.accent} />
            </View>
            <View style={{flex: 1, padding: spacing.md, alignItems: 'center', justifyContent: 'center'}}>
                <CircleCheck color={darkColors.accent} size={150} style={{marginBottom: spacing.md}}/>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular'}}>Sign up complete!</Text>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular'}}>Press continue to move on to profile creation</Text>
                <Pressable onPress={() => router.push('/(onboarding)/profile')} style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, marginTop: spacing.lg,}}>
                    <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular'}}>Continue -{">"}</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    )
}
