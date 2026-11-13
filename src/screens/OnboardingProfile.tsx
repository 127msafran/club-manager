import {View, Text, StyleSheet, ActivityIndicator, FlatList, Pressable, Image} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {darkColors, radius, spacing} from "@/lib/theme";
import OnboardingProgressBar from "@/components/OnboardingProgressBar";
import {useState} from "react";
import {Theme} from "@/types/types";
import {useAuth} from "@/lib/AuthContext";
import {showAlert} from "@/lib/alert";
import {Sun, User, Moon, SunMoon, Upload, Camera} from "lucide-react-native";
import * as ImagePicker from 'expo-image-picker';
import {router} from "expo-router";
import {supabase} from "@/lib/supabase";

export default function OnboardingProfileScreen() {
    const {profile, loading, setProfileDirectly} = useAuth();
    const [favColor, setFavColor] = useState('');
    const [selectedTheme, setSelectedTheme] = useState<Theme>('dark');
    const [uploadedImage, setUploadedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
    const [saving, setSaving] = useState(false);
    const accentColor = favColor || profile?.favorite_color || darkColors.accent;

    // Fast Refresh can retain the URI string used by the previous state format.
    const imageUri = typeof uploadedImage === 'string' ? uploadedImage : uploadedImage?.uri;
    const imageFileName = typeof uploadedImage === 'string' ? undefined : uploadedImage?.fileName;
    const imageLabel = uploadedImage == null
        ? 'No image selected'
        : imageFileName || imageUri?.split('/').pop() || 'Unnamed image';

    const favoriteColors = [
        {
            color: "#ec3a3a",
            borderColor: "#982525",
            name: "red",
        },
        {
            color: "#d2893f",
            borderColor: "#865928",
            name: "orange",
        },
        {
            color: "#d3c74a",
            borderColor: "#9f9638",
            name: "yellow",
        },
        {
            color: "#35d535",
            borderColor: "#207c20",
            name: "green",
        },
        {
            color: "#3030f5",
            borderColor: "#2121a2",
            name: "blue",
        },
        {
            color: "#702ada",
            borderColor: "#40187c",
            name: "purple",
        },
        {
            color: "#e140e1",
            borderColor: "#982d98",
            name: "pink",
        },
    ]

    async function pickProfilePhoto() {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            showAlert('Permission required to access photos');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled && result.assets[0]) {
            setUploadedImage(result.assets[0]);
        }
    }

    async function takeProfilePhoto() {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

        if (!permissionResult.granted) {
            showAlert('Permission required to take photos');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled && result.assets[0]) {
            setUploadedImage(result.assets[0]);
        }
    }

    async function saveProfileInfo() {
        if (!profile) return;

        setSaving(true);
        let avatarPath: string | undefined;

        async function removeUnreferencedAvatar() {
            if (!avatarPath || avatarPath === profile?.avatar_path) return;

            const {error: removeError} = await supabase.storage.from('avatars').remove([avatarPath]);
            if (removeError) {
                console.log('Could not remove unreferenced avatar:', removeError.message);
            }
        }

        try {
            if (uploadedImage && imageUri) {
                const response = await fetch(imageUri);
                if (!response.ok) {
                    showAlert('Could not read the selected image.');
                    return;
                }

                const fileExtension = uploadedImage.fileName?.split('.').pop()?.toLowerCase()
                    ?? imageUri.split('.').pop()?.split('?')[0]
                    ?? 'jpg';
                const path = `${profile.id}/avatar.${fileExtension}`;
                const arrayBuffer = await response.arrayBuffer();
                const { data, error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(path, arrayBuffer, {
                        contentType: uploadedImage.mimeType ?? 'image/jpeg',
                        upsert: true,
                    });

                if (uploadError) {
                    showAlert(uploadError.message);
                    return;
                }

                avatarPath = data.path;
            }

            const { data: updatedProfile, error} = await supabase
                .from('profiles')
                .update({
                    favorite_color: favColor || null,
                    theme_preference: selectedTheme,
                    ...(avatarPath ? {avatar_path: avatarPath} : {}),
                })
                .eq('id', profile.id).select('id, full_name, role, school_id, onboarding_completed, favorite_color, theme_preference, avatar_path').single();

            if (error) {
                await removeUnreferencedAvatar();
                showAlert(error.message);
                return;
            }

            setProfileDirectly(updatedProfile)
            router.push('/(onboarding)/notifications');
        } catch (error) {
            await removeUnreferencedAvatar();
            showAlert(error instanceof Error ? error.message : 'Could not save your profile. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    if (!profile) {
        return (
            <SafeAreaView style={{flex: 1, padding: spacing.md}}>
                <OnboardingProgressBar step={2} steps={4} height={20} color={accentColor}/>
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                    {loading
                        ? <ActivityIndicator color={accentColor}/>
                        : <Text style={{color: darkColors.textPrimary}}>Unable to load your profile.</Text>}
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{flex: 1, padding: spacing.md}}>
            <OnboardingProgressBar step={2} steps={4} height={20} color={accentColor}/>
            <Text style={{alignSelf: 'center', marginTop: spacing.md, color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 30}}>Customize your profile</Text>
            <View style={{flex: 1, marginTop: spacing.md}}>
                <View style={{padding: spacing.sm}}>
                <View style={{backgroundColor: darkColors.surface, padding: spacing.md, gap: spacing.md, borderRadius: radius.md, marginBottom: spacing.md, flexDirection: 'row'}}>
                    <View style={[styles.avatar, {backgroundColor: accentColor}]}>
                        {imageUri ? (
                            <Image source={{uri: imageUri}} style={styles.avatarImage}/>
                        ) : (
                            <User color={darkColors.textPrimary} size={35}/>
                        )}
                    </View>
                    <View>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 26}}>{profile.full_name}</Text>
                        <Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_600SemiBold', fontSize: 18}}>{profile.role.charAt(0).toUpperCase() + profile.role.substring(1)}</Text>
                    </View>
                </View>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_600SemiBold', fontSize: 16, marginBottom: spacing.sm}}>Choose your favorite color</Text>
                <FlatList
                    data={favoriteColors}
                    renderItem={({item}) => (
                        <Pressable style={[favColor === item.color ? {borderColor: item.borderColor} : {borderColor: item.color}, {borderWidth: 3, backgroundColor: item.color, width: 80, height: 60, borderRadius: radius.md, marginHorizontal: spacing.sm, justifyContent: 'flex-end', padding: 5}]} onPress={() => setFavColor(item.color)}>
                            <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_600SemiBold'}}>{item.name.charAt(0).toUpperCase() + item.name.substring(1)}</Text>
                        </Pressable>
                    )}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{marginBottom: spacing.md}}
                />
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 16, marginBottom: spacing.sm}}>Choose your theme</Text>
                <View style={{backgroundColor: darkColors.surface, width: '90%', height: 50, alignSelf: 'center', borderRadius: 25, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.sm, marginBottom: spacing.md}}>
                    <Pressable style={[selectedTheme === 'dark' ? {backgroundColor: darkColors.background} : undefined, {height: 40, width: '30%', borderRadius: 20, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 10}]} onPress={() => setSelectedTheme('dark')}>
                        <Moon color={darkColors.textPrimary} size={20}/>
                        <Text style={{alignSelf: 'center', color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Dark</Text>
                    </Pressable>
                    <Pressable style={[selectedTheme === 'auto' ? {backgroundColor: darkColors.background} : undefined, {height: 40, width: '30%', borderRadius: 20, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 10}]} onPress={() => setSelectedTheme('auto')}>
                        <SunMoon color={darkColors.textPrimary} size={20}/>
                        <Text style={{alignSelf: 'center', color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Auto</Text>
                    </Pressable>
                    <Pressable style={[selectedTheme === 'light' ? {backgroundColor: darkColors.background} : undefined, {height: 40, width: '30%', borderRadius: 20, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 10}]} onPress={() => setSelectedTheme('light')}>
                        <Sun color={darkColors.textPrimary} size={20}/>
                        <Text style={{alignSelf: 'center', color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Light</Text>
                    </Pressable>
                </View>
                <View style={{flexDirection: 'row'}}>
                    <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 16, marginBottom: spacing.sm}}>Upload a profile picture </Text>
                    <Text style={{color: darkColors.textSecondary, fontFamily: 'Quicksand_700Bold', fontSize: 16, marginBottom: spacing.sm}}>(Optional)</Text>
                </View>
                <Text numberOfLines={1} ellipsizeMode="middle" style={{color: darkColors.textSecondary, fontFamily: 'Quicksand_700Bold', fontSize: 14, marginBottom: spacing.sm}}>Selected image: {imageLabel}</Text>
                <View style={{flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.lg}}>
                    <Pressable onPress={pickProfilePhoto} style={{backgroundColor: accentColor, flexDirection: 'row', paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, gap: spacing.sm}}>
                        <Upload color={darkColors.textPrimary} size={20}/>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Upload</Text>
                    </Pressable>
                    <Pressable onPress={takeProfilePhoto} style={{backgroundColor: accentColor, flexDirection: 'row', paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, gap: spacing.sm}}>
                        <Camera color={darkColors.textPrimary} size={20}/>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Take photo</Text>
                    </Pressable>
                </View>
                </View>
                <Pressable disabled={saving} style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, marginHorizontal: spacing.sm, marginTop: 'auto', width: '85%', alignSelf: 'center'}} onPress={saveProfileInfo}>
                    {saving
                        ? <ActivityIndicator color={darkColors.textPrimary}/>
                        : <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular', alignSelf: 'center'}}>Continue -{">"}</Text>}
                </Pressable>
            </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    avatar: {
        width: 75,
        height: 75,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        color: darkColors.textPrimary,
        fontSize: 16,
        fontFamily: 'Quicksand_700Bold',
    },
})
