import {View, Text, FlatList, Pressable, Modal, TextInput, ActivityIndicator} from "react-native";
import {useState, useEffect, useRef} from "react";
import {supabase} from "@/lib/supabase";
import {useAuth} from "@/lib/AuthContext";
import {showAlert, showConfirm} from "@/lib/alert";
import {Club, Profile, RosterEntry} from "@/types/types";
import type {Session} from "@supabase/supabase-js";
import {darkColors, spacing, radius} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";
import {router} from "expo-router";

export default function ClubsScreen() {
    const { session, profile } = useAuth();
    if (!session || !profile) return null;

    return <ClubsList key={`${session.user.id}:${profile.school_id}`} session={session} profile={profile}/>;
}

function ClubsList({session, profile}: {session: Session, profile: Profile}) {
    const [clubs, setClubs] = useState<Club[] | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [loadingClubs, setLoadingClubs] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    // Block overlapping reads and actions before React renders the disabled controls.
    const requestInProgress = useRef(false);
    const loading = actionLoading || loadingClubs;
    const [joinedClubIds, setJoinedClubIds] = useState<string[]>([]);
    const [editingClubId, setEditingClubId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [rosterClubId, setRosterClubId] = useState<string | null>(null);
    const [roster, setRoster] = useState<RosterEntry[]>([]);
    const isAdmin = profile.role === "admin";

    useEffect(() => {
        void loadClubs();
    }, [profile, session]);

    async function runAction(action: () => Promise<void>, failureMessage: string) {
        if (requestInProgress.current) return;
        requestInProgress.current = true;
        setActionLoading(true);

        try {
            await action();
        } catch {
            showAlert(failureMessage);
        } finally {
            requestInProgress.current = false;
            setActionLoading(false);
        }
    }

    function loadRoster(clubId: string) {
        return runAction(async () => {
            const {error, data} = await supabase.from('club_memberships').select('*, profiles(full_name, role)').eq('club_id', clubId);
            if (error || !data) {
                showAlert(error?.message ?? 'Failed to fetch club data');
                return;
            }

            setRoster(data);
            setRosterClubId(clubId);
        }, "We couldn't load the roster. Please try again.");
    }

    async function loadClubs() {
        if (requestInProgress.current) return;
        requestInProgress.current = true;
        setLoadingClubs(true);
        setLoadError(null);

        try {
            const {data, error} = await supabase.from('clubs').select('*').eq('school_id', profile.school_id);
            if (error || !data) {
                setLoadError("We couldn't load your school's clubs.");
                return;
            }

            const {data: memberships, error: membershipError} = await supabase.from('club_memberships').select('club_id').eq('user_id', session.user.id);
            if (membershipError || !memberships) {
                setLoadError("We couldn't load your club memberships.");
                return;
            }

            setJoinedClubIds(memberships.map(m => m.club_id));
            setClubs(data);
        } catch {
            setLoadError("Something went wrong while loading clubs.");
        } finally {
            requestInProgress.current = false;
            setLoadingClubs(false);
        }
    }

    function toggleMembership(clubId: string) {
        return runAction(async () => {
            const joined = joinedClubIds.includes(clubId);
            const {error} = joined
                ? await supabase.from('club_memberships').delete().eq('club_id', clubId).eq('user_id', session.user.id)
                : await supabase.from('club_memberships').insert({club_id: clubId, user_id: session.user.id});

            if (error) {
                showAlert(error.message);
                return;
            }

            setJoinedClubIds(current => joined ? current.filter(id => id !== clubId) : [...current, clubId]);
            showAlert(joined ? 'Successfully left club' : 'Successfully joined club');
        }, "We couldn't update your membership. Please try again.");
    }

    function handleDeleteClub(clubId: string) {
        return runAction(async () => {
            const {error} = await supabase.from('clubs').delete().eq('id', clubId);
            if (error) {
                showAlert(error.message);
                return;
            }

            setClubs(current => current && current.filter(club => club.id !== clubId));
        }, "We couldn't delete the club. Please try again.");
    }

    function handleSaveClubEdit() {
        return runAction(async () => {
            if (editName.length === 0) {
                showAlert('Please enter a club name');
                return;
            }

            const {error} = await supabase.from('clubs').update({ name: editName, description: editDescription }).eq('id', editingClubId);
            if (error) {
                showAlert(error.message);
                return;
            }

            setClubs(current => current && current.map(club =>
                club.id === editingClubId
                    ? { ...club, name: editName, description: editDescription }
                    : club
            ));
            setEditingClubId(null);
        }, "We couldn't save your changes. Please try again.");
    }

    function startEditing(club: Club) {
        setEditingClubId(club.id);
        setEditName(club.name);
        setEditDescription(club.description);
    }

    function formatRole(str: string): string {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    return (
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background, padding: spacing.lg}}>
            {loadingClubs && <ActivityIndicator color={darkColors.accent}/>}
            {loadError && (
                <View style={{alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md}}>
                    <Text style={{fontFamily: 'Inter_400Regular', color: darkColors.textPrimary, textAlign: 'center'}}>
                        {loadError}{clubs !== null && " Showing the last successful results."}
                    </Text>
                    <Pressable accessibilityRole="button" disabled={loading} onPress={loadClubs}
                               style={{backgroundColor: darkColors.accent, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm}}>
                        <Text style={{fontFamily: 'Inter_600SemiBold', color: darkColors.textPrimary}}>Retry</Text>
                    </Pressable>
                </View>
            )}
            {clubs !== null && <View style={{flexShrink: 1}}>
                <FlatList
                    data={clubs}
                    ListEmptyComponent={<Text style={{fontFamily: 'Inter_400Regular', color: darkColors.textSecondary}}>Your school has no clubs yet.</Text>}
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
                                    <Pressable disabled={loading} style={{backgroundColor: 'rgba(225, 99, 107, 0.15)', borderWidth: 1, borderColor: darkColors.danger, borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}} onPress={() => showConfirm('Delete this club? This cannot be undone.', () => handleDeleteClub(item.id))}>
                                        <Text style={{color: darkColors.danger}}>Delete club</Text>
                                    </Pressable>
                                    <Pressable disabled={loading} style={{backgroundColor: 'rgba(148, 163, 184, 0.15)', borderWidth: 1, borderColor: darkColors.textSecondary, borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}} onPress={() => startEditing(item)}>
                                        <Text style={{color: darkColors.textSecondary}}>Edit club</Text>
                                    </Pressable>
                                    <Pressable disabled={loading} style={{backgroundColor: 'rgba(148, 163, 184, 0.15)', borderWidth: 1, borderColor: darkColors.textSecondary, borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md}} onPress={() => loadRoster(item.id)}>
                                        <Text style={{color: darkColors.textSecondary}}>View Roster</Text>
                                    </Pressable>
                                </View>
                            )}
                        </View>
                    )}
                />
            </View>}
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
