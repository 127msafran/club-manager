import { Tabs } from 'expo-router';
import {useAuth} from "@/lib/AuthContext";
import {Redirect} from "expo-router";
import {darkColors} from "@/lib/theme";
import {Home, Shield, Users} from "lucide-react-native";

export default function AppLayout() {
    const {session, profile} = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;

    if (!session) {
        return <Redirect href="/(auth)"/>;
    }

    if (!profile?.onboarding_completed) {
        return <Redirect href="/(onboarding)"/>;
    }

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: accentColor,
                tabBarInactiveTintColor: darkColors.textSecondary,
                headerShown: false,
                sceneStyle: {backgroundColor: darkColors.background},
                tabBarStyle: {backgroundColor: darkColors.surface, borderTopWidth: 0, paddingTop: 5},
            }}
        >
            <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({color}) => <Home color={color}/> }}/>
            <Tabs.Screen name="clubs" options={{ title: 'Clubs', tabBarIcon: ({color}) => <Users color={color}/> }}/>
            <Tabs.Screen name="admin" options={{ title: 'Admin', tabBarIcon: ({color}) => <Shield color={color}/>, href: profile?.role === 'admin' ? undefined : null }}/>
        </Tabs>
    );
}
