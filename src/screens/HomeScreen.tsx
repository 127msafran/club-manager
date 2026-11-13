import {Text, Pressable} from 'react-native';
import {supabase} from "@/lib/supabase";
import {useAuth} from "@/lib/AuthContext";
import {darkColors, spacing, radius} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";

export default function HomeScreen() {
    const { profile } = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;

    return (
        <SafeAreaView style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: darkColors.background}}>
            <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 24}}>Hello {profile?.full_name}</Text>
            <Pressable style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, marginTop: spacing.lg}} onPress={() => supabase.auth.signOut()}>
                <Text style={{fontFamily: 'Inter_600SemiBold', color: darkColors.textPrimary}}>Sign Out</Text>
            </Pressable>
        </SafeAreaView>
    )
}