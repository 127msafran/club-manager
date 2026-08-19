import { Slot } from 'expo-router';
import {useAuth} from "@/lib/AuthContext";
import {Redirect} from "expo-router";

export default function AuthLayout() {
    const {session} = useAuth();

    if (session) {
        return <Redirect href='/home' />
    }

    return <Slot />;
}