import {View, Text, TextInput, Pressable, FlatList} from 'react-native';
import {useAuth} from "@/lib/AuthContext";
import {useEffect, useState} from "react";
import {showAlert} from "@/lib/alert";
import {supabase} from "@/lib/supabase";
import {UserRoles, SchoolUser} from "@/types/types";
import {SafeAreaView} from "react-native-safe-area-context";
import {darkColors, radius, spacing} from "@/lib/theme";

export default function AdminDashboard() {
    const { profile, session } = useAuth();
    const [clubName, setClubName] = useState('');
    const [clubDescription, setClubDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<SchoolUser[]>([]);
    const [clubCount, setClubCount] = useState(0);
    const [memberCount, setMemberCount] = useState(0);

    useEffect(() => {
        if (!profile) return;
        void loadUsers();
        void loadStats();
    }, [profile]);

    async function loadStats() {
        setLoading(true);
        const {count: clubCount, error: clubCountError} = await supabase.from('clubs').select('*', { count: 'exact', head: true}).eq('school_id', profile?.school_id);

        if (clubCountError) {
            showAlert(clubCountError.message);
            setLoading(false);
            return;
        }

        setClubCount(clubCount ?? 0);

        const {count: memberCount, error: memberError} = await supabase.from('club_memberships').select('*', { count: 'exact', head: true});

        if (memberError) {
            showAlert(memberError.message);
            setLoading(false);
            return;
        }

        setMemberCount(memberCount ?? 0);
        setLoading(false);
    }

    async function loadUsers() {
        setLoading(true);
        const {data, error} = await supabase.from('profiles').select('id, full_name, role').eq('school_id', profile?.school_id);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        if (!data) {
            showAlert('Failed to load users');
            setLoading(false);
            return;
        }

        setUsers(data.filter(profile => profile.role === 'student' || profile.role === 'teacher'));
        setLoading(false);
    }

    async function handleCreateClub() {
        setLoading(true);
        if (clubName.length === 0) {
            showAlert('Please enter a name for the club');
            setLoading(false);
            return;
        }

        const {error} = await supabase.from('clubs').insert({ name: clubName, description: clubDescription, school_id: profile?.school_id, created_by: session?.user.id })

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        setClubName('');
        setClubDescription('');
        showAlert('Club created successfully.');
        setLoading(false);
    }

    async function handleChangeRole(userId: string, newRole: UserRoles) {
        setLoading(true);
        const {error} = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        setUsers(users.map(user => user.id === userId ? {...user, role: newRole } : user));
        setLoading(false);
    }

    function formatRole(str: string): string {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    if (profile?.role !== 'admin') {
        return (
            <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background, padding: spacing.lg}}>
                <Text style={{fontFamily: 'Inter_400Regular', color: darkColors.textPrimary}}>You don't have access to this page</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{flex: 1, justifyContent: 'flex-start', alignItems: 'center', backgroundColor: darkColors.background, padding: spacing.lg}}>
            <View style={{flexDirection: 'row', justifyContent: 'space-evenly', gap: 20, backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg}}>
                <View style={{alignItems: 'center'}}>
                    <Text style={{fontFamily: 'Quicksand_700Bold', fontSize: 28, color: darkColors.accent}}>{clubCount}</Text>
                    <Text style={{fontFamily: 'Inter_400Regular', fontSize: 12, color: darkColors.textSecondary}}>Clubs</Text>
                </View>
                <View style={{alignItems: 'center'}}>
                    <Text style={{fontFamily: 'Quicksand_700Bold', fontSize: 28, color: darkColors.accent}}>{memberCount}</Text>
                    <Text style={{fontFamily: 'Inter_400Regular', fontSize: 12, color: darkColors.textSecondary}}>Club Members</Text>
                </View>
            </View>
            <View style={{gap: spacing.sm, marginBottom: spacing.lg, width: '100%'}}>
                <TextInput
                    placeholder='Club name'
                    value={clubName}
                    onChangeText={setClubName}
                    style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular'}}
                    placeholderTextColor={darkColors.textSecondary}
                />
                <TextInput
                    placeholder='Club description'
                    value={clubDescription}
                    onChangeText={setClubDescription}
                    style={{backgroundColor: darkColors.surface, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular'}}
                    placeholderTextColor={darkColors.textSecondary}
                />
                <Pressable onPress={handleCreateClub} style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, marginTop: spacing.sm, alignSelf: 'center'}}>
                    <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Add club</Text>
                </Pressable>
            </View>
            <View style={{flex: 1}}>
                <FlatList
                    data={users}
                    keyExtractor={item => item.id}
                    renderItem={({item}) => (
                        <View style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10}}>
                            <Text style={{fontFamily: 'Inter_400Regular', color: darkColors.textPrimary}}>{item.full_name} - {formatRole(item.role)}</Text>
                            <Pressable onPress={() => handleChangeRole(item.id, 'admin')} style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm, }}>
                                <Text style={{fontFamily: 'Inter_600SemiBold', color: darkColors.textPrimary}}>Promote to admin</Text>
                            </Pressable>
                        </View>
                    )}
                />
            </View>
        </SafeAreaView>
    )
}