import {Stack} from "expo-router";
import {Redirect} from "expo-router";
import {useAuth} from "@/lib/AuthContext";

export default function OnboardingLayout() {
    const {session, profile} = useAuth();

    if (!session) {
        return <Redirect href="/(auth)"/>;
    }

    if (profile?.onboarding_completed) {
        return <Redirect href="/home"/>;
    }

    return (
        <Stack screenOptions={{
            headerShown: false,
            animation: "none"
        }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="profile" />
        </Stack>
    )
}
