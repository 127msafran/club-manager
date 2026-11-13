import { Slot } from 'expo-router';
import {useAuth} from "@/lib/AuthContext";
import {Redirect} from "expo-router";

export default function AuthLayout() {
    const {session, profile} = useAuth();

    if (session) {
        return <Redirect href={profile?.onboarding_completed ? '/home' : '/(onboarding)'} />
    }

    return <Slot />;
}
