import {View, Text, TextInput, Pressable, ActivityIndicator} from "react-native";
import {useState} from "react";
import {supabase} from "@/lib/supabase";
import {showAlert} from "@/lib/alert";
import {router} from "expo-router";
import {darkColors, spacing, radius} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";

export default function SignInScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSignIn() {
        setLoading(true);
        if (email.length === 0) {
            showAlert("Please enter your email");
            setLoading(false);
            return;
        }

        if (password.length === 0) {
            showAlert("Please enter your password");
            setLoading(false);
            return;
        }

        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }
        setLoading(false);
    }

    if (loading) {
        return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={darkColors.accent}/></View>;
    }

    return (
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background, padding: spacing.lg, gap: spacing.sm}}>
            <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, width: '75%', fontFamily: 'Inter_400Regular'}}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="off"
                textContentType="none"
            />
            <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                secureTextEntry
                style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, width: '75%', fontFamily: 'Inter_400Regular'}}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="new-password"
                textContentType="newPassword"
            />
            <Pressable onPress={handleSignIn} style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, marginTop: spacing.lg}}>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Sign In</Text>
            </Pressable>
            <View style={{flexDirection: 'row'}}>
                <Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_400Regular'}}>Don't have an account? </Text>
                <Pressable onPress={() => router.push("/")}>
                    <Text style={{color: darkColors.accent, fontFamily: 'Inter_400Regular'}}>Sign Up</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    )
}