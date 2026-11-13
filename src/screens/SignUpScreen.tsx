import {View, Text, TextInput, Pressable, FlatList, ActivityIndicator, StyleSheet} from 'react-native';
import {useState, useEffect} from "react";
import {School} from "@/types/types";
import {supabase} from "@/lib/supabase";
import {showAlert} from "@/lib/alert";
import {router} from "expo-router";
import {darkColors, spacing, radius} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";
import {useAuth} from "@/lib/AuthContext";

export default function SignUpScreen() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [schools, setSchools] = useState<School[]>([]);
    const [loading, setLoading] = useState(false);
    const [schoolQuery, setSchoolQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const { setProfileDirectly } = useAuth();

    useEffect(() => {
        void loadSchools();
    }, []);

    const filteredSchools = schools.filter(school => school.name.toLowerCase().includes(schoolQuery.toLowerCase()))

    async function loadSchools() {
        setLoading(true);
        const { data, error } = await supabase.from('schools').select('id, name');

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        setSchools(data);
        setLoading(false);
    }

    async function handleSignUp() {
        setLoading(true);
        if (fullName.length === 0) {
            showAlert("Please enter your name");
            setLoading(false);
            return;
        }

        if (email.length === 0) {
            showAlert("Please enter your email");
            setLoading(false);
            return;
        }

        if (password.length === 0) {
            showAlert("Cannot sign up without a password");
            setLoading(false);
            return;
        }

        const matchedSchool = schools.find(school => school.name.toLowerCase().trim() === schoolQuery.toLowerCase().trim());

        if (!matchedSchool) {
            showAlert("Please select a valid school");
            setLoading(false);
            return;
        }

        const { data, error } = await supabase.auth.signUp({ email, password });

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        if (!data.user) {
            showAlert('Something went wrong — no user returned.');
            setLoading(false);
            return;
        }

        const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            school_id: matchedSchool.id,
            full_name: fullName,
            role: 'student',
            onboarding_completed: false,
        })

        if (profileError) {
            showAlert(profileError.message);
            setLoading(false);
            return;
        }

        setProfileDirectly({
            id: data.user.id,
            full_name: fullName,
            role: 'student',
            school_id: matchedSchool.id,
            onboarding_completed: false,
            favorite_color: null,
            theme_preference: 'auto',
            avatar_path: null,
        });

        router.replace('/(onboarding)');
        setLoading(false);
    }

    if (loading) {
        return <View style={styles.loadingContainer}><ActivityIndicator color={darkColors.accent}/></View>;
    }

    return (
        <SafeAreaView style={styles.container}>
            <TextInput
                placeholder="Full name"
                value={fullName}
                onChangeText={setFullName}
                style={styles.input}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="off"
                textContentType="none"
            />
            <TextInput
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType='email-address'
                autoCapitalize="none"
                style={styles.input}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="off"
                textContentType="none"
            />
            <TextInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="new-password"
                textContentType="newPassword"
            />
            <View style={styles.schoolSelector}>
                <TextInput
                    placeholder="Enter your school"
                    value={schoolQuery}
                    onChangeText={(text) => {
                        setSchoolQuery(text);
                        if (text.length === 0) {
                            setShowSuggestions(false);
                        } else {
                            setShowSuggestions(true);
                        }
                    }}
                    style={styles.schoolInput}
                    placeholderTextColor={darkColors.textSecondary}
                />
                {showSuggestions && schoolQuery.length > 0 && (
                    <FlatList
                        keyExtractor={(item) => item.id}
                        data={filteredSchools}
                        renderItem={({item}) => (
                            <Pressable style={styles.suggestionItem} onPress={() => {
                                setSchoolQuery(item.name);
                                setShowSuggestions(false);
                            }}>
                                <Text style={styles.suggestionText}>{item.name}</Text>
                            </Pressable>
                        )}
                        ListEmptyComponent={<View style={styles.emptySuggestionsContainer}><Text style={styles.emptySuggestionsText}>Don't see your school? Contact your school administrators to add your school</Text></View>}
                        style={styles.suggestionsList}
                    />
                )}
            </View>
            <Pressable style={styles.signUpButton} onPress={handleSignUp} disabled={loading}>
                <Text style={styles.signUpButtonText}>Sign Up</Text>
            </Pressable>
            <View style={styles.accountRow}>
                <Text style={styles.accountText}>Already have an account? </Text>
                <Pressable onPress={() => router.push("/sign-in")}>
                    <Text style={styles.signInText}>Sign In</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: darkColors.background,
    },
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: darkColors.background,
        padding: spacing.lg,
        gap: spacing.sm,
    },
    input: {
        backgroundColor: darkColors.surface,
        color: darkColors.textPrimary,
        padding: spacing.md,
        borderRadius: radius.md,
        width: '75%',
        fontFamily: 'Inter_400Regular',
        height: 52,
    },
    schoolSelector: {
        width: '75%',
        position: 'relative',
        gap: 10,
        zIndex: 10,
    },
    schoolInput: {
        backgroundColor: darkColors.surface,
        color: darkColors.textPrimary,
        padding: spacing.md,
        borderRadius: radius.md,
        fontFamily: 'Inter_400Regular',
        height: 52,
    },
    suggestionsList: {
        maxHeight: 100,
        backgroundColor: darkColors.surface,
        position: 'absolute',
        top: 52 + spacing.sm,
        left: 0,
        right: 0,
        zIndex: 10,
    },
    suggestionItem: {
        padding: spacing.sm,
    },
    suggestionText: {
        color: darkColors.textPrimary,
        fontFamily: 'Inter_400Regular',
    },
    emptySuggestionsContainer: {
        padding: spacing.sm,
    },
    emptySuggestionsText: {
        color: darkColors.textSecondary,
        fontFamily: 'Inter_400Regular',
    },
    signUpButton: {
        backgroundColor: darkColors.accent,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.sm,
        marginTop: spacing.lg,
    },
    signUpButtonText: {
        color: darkColors.textPrimary,
        fontFamily: 'Quicksand_700Bold',
    },
    accountRow: {
        flexDirection: 'row',
    },
    accountText: {
        color: darkColors.textSecondary,
        fontFamily: 'Inter_400Regular',
    },
    signInText: {
        color: darkColors.accent,
        fontFamily: 'Inter_400Regular',
    },
});
