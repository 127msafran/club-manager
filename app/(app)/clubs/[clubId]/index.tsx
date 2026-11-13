import {useFocusEffect, useLocalSearchParams, useNavigation} from "expo-router";
import {ActivityIndicator, Pressable, ScrollView, Text, View} from "react-native";
import {useCallback, useEffect, useState} from "react";
import {Announcement, Club, ClubRoles, SectionTypes, Task} from "@/types/types";
import {SafeAreaView} from "react-native-safe-area-context";
import {supabase} from "@/lib/supabase";
import {showAlert} from "@/lib/alert";
import {darkColors, radius, spacing} from "@/lib/theme";
import PeopleSection from "@/components/PeopleSection";
import AnnouncementsSection from "@/components/AnnouncementsSection";
import {useAuth} from "@/lib/AuthContext";
import TasksSection from "@/components/TasksSection";

type TabsNavigation = {
    addListener: (event: 'tabPress', listener: () => void) => () => void;
};

export default function ClubWithId() {
    const { clubId } = useLocalSearchParams();
    const { session, profile } = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;
    const normalizedClubId = Array.isArray(clubId) ? clubId[0] : clubId;
    const tabsNavigation = useNavigation<TabsNavigation>('/(app)');
    const [userClubRole, setUserClubRole] = useState<ClubRoles | null>(null);
    const [activeSection, setActiveSection] = useState<SectionTypes>('announcements');
    const [club, setClub] = useState<Club | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    useEffect(() => {
        if (!session) return;
        if (!normalizedClubId) return;
        void loadStuff()
    }, [normalizedClubId, session]);

    useFocusEffect(
        useCallback(() => {
            return () => {
                setSelectedAnnouncement(null);
                setSelectedTask(null);
            };
        }, [])
    );

    useEffect(() => {
        return tabsNavigation.addListener('tabPress', () => {
            setSelectedAnnouncement(null);
            setSelectedTask(null);
        });
    }, [tabsNavigation]);

    async function loadStuff() {
        if (!session) return;
        setLoading(true);
        try {
            await Promise.all([
                loadClubData(),
                loadUserClubRole(session.user.id),
            ]);
        } finally {
            setLoading(false);
        }
    }

    async function loadClubData() {
        const { data, error } = await supabase.from('clubs').select('*').eq('id', normalizedClubId).single();

        if (error) {
            showAlert(error.message);
            return;
        }

        if (!data) {
            showAlert('Error loading data');
            return;
        }

        setClub(data);
    }

    async function loadUserClubRole(userId: string) {
        const {data, error} = await supabase.from('club_memberships').select('club_role').eq('club_id', normalizedClubId).eq('user_id', userId).maybeSingle();

        if (error) {
            showAlert(error.message);
            return;
        }

        if (!data) {
            setUserClubRole(null);
            return;
        }

        setUserClubRole(data.club_role);
    }

    if (loading) {
        return (
            <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}} edges={['top', 'left', 'right']}>
                <ActivityIndicator color={accentColor}/>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{flex: 1, justifyContent: 'flex-start', backgroundColor: darkColors.background}} edges={['top', 'left', 'right']}>
            <ScrollView
                style={{backgroundColor: darkColors.background}}
                contentContainerStyle={{padding: spacing.sm, flexGrow: 1, backgroundColor: darkColors.background}}
            >
                <View
                    style={{backgroundColor: darkColors.surface, borderRadius: radius.md, paddingTop: spacing.md, paddingHorizontal: spacing.md, borderBottomColor: darkColors.textSecondary, borderBottomWidth: 2, marginBottom: spacing.sm}}
                >
                    <Text style={{fontFamily: 'Quicksand_700Bold', fontSize: 26, color: darkColors.textPrimary}}>{club?.name}</Text>
                    <Text style={{fontFamily: 'Inter_400Regular', color: darkColors.textSecondary}}>{club?.description}</Text>
                    <View style={{flexDirection: 'row', gap: spacing.lg, backgroundColor: darkColors.surface, justifyContent: 'center', marginTop: spacing.sm}}>
                        <Pressable style={[activeSection === 'announcements' ? {borderBottomWidth: 2, borderBottomColor: accentColor, marginBottom: -2} : undefined]} onPress={() => {
                            setSelectedAnnouncement(null);
                            setSelectedTask(null);
                            setActiveSection('announcements');
                        }}>
                            <Text style={[activeSection === 'announcements' ? {color: accentColor} : {color: darkColors.textSecondary}, {fontFamily: 'Inter_600SemiBold', paddingBottom: spacing.sm}]}>Announcements</Text>
                        </Pressable>
                        <Pressable style={[activeSection === 'tasks' ? {borderBottomWidth: 2, borderBottomColor: accentColor, marginBottom: -2} : undefined]} onPress={() => {
                            setSelectedAnnouncement(null);
                            setSelectedTask(null);
                            setActiveSection('tasks');
                        }}>
                            <Text style={[activeSection === 'tasks' ? {color: accentColor} : {color: darkColors.textSecondary}, {fontFamily: 'Inter_600SemiBold', paddingBottom: spacing.sm}]}>Tasks</Text>
                        </Pressable>
                        <Pressable style={[activeSection === 'people' ? {borderBottomWidth: 2, borderBottomColor: accentColor, marginBottom: -2} : undefined]} onPress={() => {
                            setSelectedAnnouncement(null);
                            setSelectedTask(null);
                            setActiveSection('people');
                        }}>
                            <Text style={[activeSection === 'people' ? {color: accentColor} : {color: darkColors.textSecondary}, {fontFamily: 'Inter_600SemiBold', paddingBottom: spacing.sm}]}>People</Text>
                        </Pressable>
                    </View>
                </View>
                {activeSection === 'announcements' && (
                    <AnnouncementsSection clubId={normalizedClubId} userClubRole={userClubRole} selectedAnnouncement={selectedAnnouncement} setSelectedAnnouncement={setSelectedAnnouncement}/>
                )}
                {activeSection === 'tasks' && (
                    <TasksSection clubId={normalizedClubId} userClubRole={userClubRole} selectedTask={selectedTask} setSelectedTask={setSelectedTask}/>
                )}
                {activeSection === 'people' && (
                    <PeopleSection clubId={normalizedClubId}/>
                )}
                {(selectedAnnouncement !== null || selectedTask !== null) && (
                    <Pressable
                        style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1}}
                        onPress={() => {
                            setSelectedAnnouncement(null);
                            setSelectedTask(null);
                        }}
                    />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
