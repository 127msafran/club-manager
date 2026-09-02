import {View, Text, TextInput, Pressable, FlatList, ActivityIndicator} from 'react-native';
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
            role: 'student'
        })

        if (profileError) {
            showAlert(profileError.message);
            setLoading(false);
            return;
        }

        setProfileDirectly({
            full_name: fullName,
            role: 'student',
            school_id: matchedSchool.id,
        });
        setLoading(false);
    }

    if (loading) {
        return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={darkColors.accent}/></View>;
    }

    return (
        <SafeAreaView style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: darkColors.background, padding: spacing.lg, gap: spacing.sm}}>
            <TextInput
                placeholder="Full name"
                value={fullName}
                onChangeText={setFullName}
                style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, width: '75%', fontFamily: 'Inter_400Regular', height: 52}}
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
                style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, width: '75%', fontFamily: 'Inter_400Regular', height: 52}}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="off"
                textContentType="none"
            />
            <TextInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, width: '75%', fontFamily: 'Inter_400Regular', height: 52}}
                placeholderTextColor={darkColors.textSecondary}
                autoComplete="new-password"
                textContentType="newPassword"
            />
            <View style={{width: '75%', position: 'relative', gap: 10, zIndex: 10}}>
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
                    style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular', height: 52}}
                    placeholderTextColor={darkColors.textSecondary}
                />
                {showSuggestions && schoolQuery.length > 0 && (
                    <FlatList
                        keyExtractor={(item) => item.id}
                        data={filteredSchools}
                        renderItem={({item}) => (
                            <Pressable style={{padding: spacing.sm}} onPress={() => {
                                setSchoolQuery(item.name);
                                setShowSuggestions(false);
                            }}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular'}}>{item.name}</Text>
                            </Pressable>
                        )}
                        ListEmptyComponent={<View style={{padding: spacing.sm}}><Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_400Regular'}}>Don't see your school? Contact your school administrators to add your school</Text></View>}
                        style={{maxHeight: 100, backgroundColor: darkColors.surface, position: 'absolute', top: 52 + spacing.sm, left: 0, right: 0, zIndex: 10}}
                    />
                )}
            </View>
            <Pressable style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, marginTop: spacing.lg}} onPress={handleSignUp} disabled={loading}>
                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Sign Up</Text>
            </Pressable>
            <View style={{flexDirection: 'row'}}>
                <Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_400Regular'}}>Already have an account? </Text>
                <Pressable onPress={() => router.push("/sign-in")}>
                    <Text style={{color: darkColors.accent, fontFamily: 'Inter_400Regular'}}>Sign In</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}