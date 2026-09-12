import {Pressable, Text, View} from 'react-native';
import {darkColors, radius, spacing} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";
import {router} from "expo-router";
import {CircleCheck} from "lucide-react-native";
import OnboardingProgressBar from "@/components/OnboardingProgressBar";

export default function OnboardingIndexScreen() {
    return (
        <SafeAreaView style={{flex: 1, padding: spacing.md}}>
            <OnboardingProgressBar step={1} steps={4} height={20} color={darkColors.accent} />
            <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
                <CircleCheck color={darkColors.accent} size={150} style={{marginBottom: spacing.md}}/>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18}}>Sign up complete!</Text>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 18, textAlign: 'center'}}>Press continue to move on to profile creation</Text>
            </View>
            <Pressable onPress={() => router.push('/(onboarding)/profile')} style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, width: '85%', alignSelf: 'center'}}>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular', alignSelf: 'center'}}>Continue -{">"}</Text>
            </Pressable>
        </SafeAreaView>
    )
}
