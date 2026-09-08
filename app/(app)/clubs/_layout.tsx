import {Stack} from "expo-router";
import {darkColors} from "@/lib/theme";

export default function ClubsStackLayout() {
    return (
        <Stack screenOptions={{
            headerShown: false,
            contentStyle: {backgroundColor: darkColors.background},
        }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="[clubId]" />
        </Stack>
    )
}
