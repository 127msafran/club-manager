import {View, Text, FlatList, Pressable, Modal, TextInput, ActivityIndicator} from "react-native";
import {useState, useEffect} from "react";
import {supabase} from "@/lib/supabase";
import {useAuth} from "@/lib/AuthContext";
import {showAlert, showConfirm} from "@/lib/alert";
import {Club, RosterEntry} from "@/types/types";
import {darkColors, spacing, radius} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";
import {router} from "expo-router";

export default function ClubsScreen() {
    const { session, profile } = useAuth();
    const [clubs, setClubs] = useState<Club[]>([]);
    const [loading, setLoading] = useState(false);
    const [joinedClubIds, setJoinedClubIds] = useState<string[]>([]);
    const [editingClubId, setEditingClubId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [rosterClubId, setRosterClubId] = useState<string | null>(null);
    const [roster, setRoster] = useState<RosterEntry[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const isAdmin = profile?.role === "admin";

    useEffect(() => {
        if (!profile || !session) return;
        void loadClubs();
    }, [profile, session]);

    async function loadRoster(clubId: string) {
        setLoading(true);
        const {error, data} = await supabase.from('club_memberships').select('*, profiles(full_name, role)').eq('club_id', clubId);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        if (!data) {
            showAlert('Failed to fetch club data');
            setLoading(false);
            return;
        }

        setRoster(data)
        setRosterClubId(clubId);
        setLoading(false);
    }

    async function loadClubs() {
        setLoading(true);
        const {data, error} = await supabase.from('clubs').select('*').eq('school_id', profile?.school_id);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        const {data: membershipData, error: membershipError} = await supabase.from('club_memberships').select('club_id').eq('user_id', session?.user.id);

        if (membershipError) {
            showAlert(membershipError.message);
            setLoading(false);
            return;
        }

        setJoinedClubIds(membershipData.map(m => m.club_id));

        setClubs(data);
        setInitialLoading(false);
        setLoading(false);
    }

    async function toggleMembership(clubId: string) {
        setLoading(true);

        if (joinedClubIds.includes(clubId)) {
            const {error} = await supabase.from('club_memberships').delete().eq('club_id', clubId).eq('user_id', session?.user.id);

            if (error) {
                showAlert(error.message);
                setLoading(false);
                return;
            }

            setJoinedClubIds(joinedClubIds.filter(id => id !== clubId));
            showAlert('Successfully left club');
        } else {
            const {error} = await supabase.from('club_memberships').insert({club_id: clubId, user_id: session?.user.id});

            if (error) {
                showAlert(error.message);
                setLoading(false);
                return;
            }

            setJoinedClubIds([...joinedClubIds, clubId]);
            showAlert('Successfully joined club');
        }
        setLoading(false);
    }

    async function handleDeleteClub(clubId: string) {
        setLoading(true);
        const {error} = await supabase.from('clubs').delete().eq('id', clubId);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        setClubs(clubs.filter(club => club.id !== clubId));
        setLoading(false);
    }

    async function handleSaveClubEdit() {
        setLoading(true);

        if (editName.length === 0) {
            showAlert('Please enter a club name');
            setLoading(false);
            return;
        }

        const {error} = await supabase.from('clubs').update({ name: editName, description: editDescription }).eq('id', editingClubId);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        setClubs(clubs.map(club =>
            club.id === editingClubId
                ? { ...club, name: editName, description: editDescription }
                : club
        ));

        setEditingClubId(null);
        setLoading(false);
    }

    function startEditing(club: Club) {
        setEditingClubId(club.id);
        setEditName(club.name);
        setEditDescription(club.description);
    }

    function formatRole(str: string): string {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    if (initialLoading) {
        return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={darkColors.accent}/></View>;
    }

    return (
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background, padding: spacing.lg}}>
            <View>
                <FlatList
                    data={clubs}
                    ListEmptyComponent={<Text>No data</Text>}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <View style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm}}>
                            <Text style={{fontFamily: 'Quicksand_600SemiBold', color: darkColors.textPrimary, fontSize: 18}}>{item.name}</Text>
                            <Text style={{fontFamily: 'Inter_400Regular', color: darkColors.textSecondary, fontSize: 12}}>{item.description}</Text>
                            <Pressable style={[joinedClubIds.includes(item.id) ? {backgroundColor: darkColors.danger} : {backgroundColor: darkColors.success}, {paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm, marginTop: spacing.lg}]} onPress={() => toggleMembership(item.id)} disabled={loading}>
                                <Text style={{fontFamily: 'Inter_600SemiBold', color: darkColors.textPrimary}}>{joinedClubIds.includes(item.id) ? 'Leave club' : 'Join club'}</Text>
                            </Pressable>
                            <Pressable onPress={() => router.push(`/clubs/${item.id}`)}>
                                <Text>Enter Club</Text>
                            </Pressable>
                            {isAdmin && (
                                <View style={{flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, justifyContent: 'space-evenly'}}>
                                    <Pressable style={{backgroundColor: 'rgba(225, 99, 107, 0.15)', borderWidth: 1, borderColor: darkColors.danger, borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}} onPress={() => showConfirm('Delete this club? This cannot be undone.', () => handleDeleteClub(item.id))}>
                                        <Text style={{color: darkColors.danger}}>Delete club</Text>
                                    </Pressable>
                                    <Pressable style={{backgroundColor: 'rgba(148, 163, 184, 0.15)', borderWidth: 1, borderColor: darkColors.textSecondary, borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}} onPress={() => startEditing(item)}>
                                        <Text style={{color: darkColors.textSecondary}}>Edit club</Text>
                                    </Pressable>
                                    <Pressable style={{backgroundColor: 'rgba(148, 163, 184, 0.15)', borderWidth: 1, borderColor: darkColors.textSecondary, borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}} onPress={() => loadRoster(item.id)}>
                                        <Text style={{color: darkColors.textSecondary}}>View Roster</Text>
                                    </Pressable>
                                </View>
                            )}
                        </View>
                    )}
                />
            </View>
            <Modal
                visible={editingClubId !== null}
                onRequestClose={() => setEditingClubId(null)}
                transparent
                animationType="fade"
                statusBarTranslucent
            >
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)'}}>
                    <View style={{backgroundColor: darkColors.surface, borderRadius: radius.lg, padding: spacing.lg, width: '85%', gap: spacing.sm}}>
                        <TextInput
                            placeholder="Club name"
                            value={editName}
                            onChangeText={setEditName}
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular'}}
                            placeholderTextColor={darkColors.textSecondary}
                        />
                        <TextInput
                            placeholder="Club description"
                            value={editDescription}
                            onChangeText={setEditDescription}
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular'}}
                            placeholderTextColor={darkColors.textSecondary}
                        />
                        <View style={{flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: spacing.md}}>
                            <Pressable onPress={() => handleSaveClubEdit()} disabled={loading} style={{backgroundColor: darkColors.success, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm}}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_600SemiBold'}}>Save</Text>
                            </Pressable>
                            <Pressable onPress={() => setEditingClubId(null)} style={{backgroundColor: darkColors.danger, borderRadius: radius.sm, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_600SemiBold'}}>Cancel</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
            <Modal
                visible={rosterClubId !== null}
                onRequestClose={() => setRosterClubId(null)}
                transparent
                animationType="fade"
                statusBarTranslucent
            >
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)'}}>
                    <View style={{backgroundColor: darkColors.surface, borderRadius: radius.lg, padding: spacing.lg, width: '85%', gap: spacing.sm}}>
                        <FlatList
                            data={roster}
                            renderItem={({ item }) => (
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular', paddingVertical: spacing.sm}}>{item.profiles.full_name} - {formatRole(item.profiles.role)}</Text>
                            )}
                            keyExtractor={(item) => item.id}
                        />
                        <Pressable onPress={() => setRosterClubId(null)} style={{backgroundColor: 'rgba(148, 163, 184, 0.15)', borderWidth: 1, borderColor: darkColors.textSecondary, borderRadius: radius.sm, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}}>
                            <Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_600SemiBold'}}>Close</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    )
}