import {useEffect, useState} from "react";
import {supabase} from "@/lib/supabase";
import {Announcement, ClubRoles} from "@/types/types";
import {showAlert, showConfirm} from "@/lib/alert";
import {
    ActivityIndicator,
    Modal,
    Pressable,
    Text,
    TextInput,
    View
} from "react-native";
import {useAuth} from "@/lib/AuthContext";
import {darkColors, radius, spacing} from "@/lib/theme";

interface AnnouncementsSectionProps {
    clubId: string;
    userClubRole: ClubRoles | null;
    selectedAnnouncement: Announcement | null;
    setSelectedAnnouncement: (selectedAnnouncement: Announcement | null) => void;
}

export default function AnnouncementsSection(props: AnnouncementsSectionProps) {
    const { session } = useAuth();
    const canManageAnnouncements = props.userClubRole === 'officer' || props.userClubRole === 'advisor';
    const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
    const [saving, setSaving] = useState(false);
    const [clubAnnouncements, setClubAnnouncements] = useState<Announcement[]>([]);
    const [createAnnouncement, setCreateAnnouncement] = useState(false);
    const [createAnnouncementContent, setCreateAnnouncementContent] = useState('');
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [editContent, setEditContent] = useState('');

    useEffect(() => {
        if (!props.clubId) return;
        void loadAnnouncements();
    }, [props.clubId]);

    async function loadAnnouncements(showLoading = true) {
        if (showLoading) setLoadingAnnouncements(true);
        try {
            const {data, error} = await supabase.from('announcements').select('*, profiles(full_name)').eq('club_id', props.clubId).order('created_at', {ascending: false});

            if (error) {
                showAlert(error.message);
                return;
            }

            if (!data) {
                showAlert("There was an error loading club announcements.");
                return;
            }

            setClubAnnouncements(data);
        } finally {
            if (showLoading) setLoadingAnnouncements(false);
        }
    }

    async function postAnnouncement() {
        if (!session) return;

        if (!createAnnouncementContent.trim()) {
            showAlert("Please enter an announcement.");
            return;
        }
        setSaving(true);
        try {
            const {error} = await supabase.from('announcements').insert({
                club_id: props.clubId,
                author_id: session.user.id,
                content: createAnnouncementContent.trim()
            })

            if (error) {
                showAlert(error.message);
                return;
            }

            setCreateAnnouncement(false);
            setCreateAnnouncementContent('');
            await loadAnnouncements(false);
        } finally {
            setSaving(false);
        }

    }

    function formatDate(date: string) {
        return new Date(date).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    }

    async function handleSupabaseDelete() {
        if (!props.selectedAnnouncement) return;
        setSaving(true);
        try {
            const {error} = await supabase.from('announcements').delete().eq('id', props.selectedAnnouncement.id);

            if (error) {
                showAlert(error.message);
                return;
            }

            props.setSelectedAnnouncement(null);
            await loadAnnouncements(false);
        } finally {
            setSaving(false);
        }
    }

    async function handleSaveEdit() {
        if (!editingAnnouncement) return;

        const content = editContent.trim();

        if (!content) {
            showAlert("Please enter an announcement.");
            return;
        }

        setSaving(true);
        try {
            const {error} = await supabase.from('announcements').update({ content }).eq('id', editingAnnouncement.id);

            if (error) {
                showAlert(error.message);
                return;
            }

            setEditingAnnouncement(null);
            setEditContent('');
            await loadAnnouncements(false);
        } finally {
            setSaving(false);
        }
    }

    function deleteAnnouncement() {
        if (!props.selectedAnnouncement) return;

        showConfirm(
            'Are you sure you want to delete this announcement? This cannot be undone',
            handleSupabaseDelete,
            () => props.setSelectedAnnouncement(null),
        );
    }

    if (loadingAnnouncements) {
        return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={darkColors.accent}/></View>;
    }

    return (
        <View style={{padding: spacing.sm}}>
            {canManageAnnouncements ? (
                <Pressable style={{marginBottom: spacing.md, paddingHorizontal: spacing.sm, paddingTop: spacing.md}} onPress={() => setCreateAnnouncement(true)}>
                    <Text style={{color: darkColors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 15}}>+ New Announcement</Text>
                </Pressable>
            ) : undefined}
            {clubAnnouncements.map((item) => (
                <View key={item.id} style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, position: 'relative', zIndex: props.selectedAnnouncement?.id === item.id ? 2 : 0}}>
                    <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingBottom: spacing.md, alignItems: 'center'}}>
                        <View style={{flexDirection: 'column'}}>
                            <Text style={{color: darkColors.textPrimary, fontSize: 18, fontFamily: 'Quicksand_700Bold'}}>{item.profiles.full_name}</Text>
                            <Text style={{color: darkColors.textSecondary, fontSize: 14, fontFamily: 'Quicksand_700Bold'}}>{formatDate(item.created_at)}</Text>
                        </View>
                        {canManageAnnouncements ? (
                            <Pressable
                                style={{paddingHorizontal: spacing.sm}}
                                onPress={() => props.setSelectedAnnouncement(item)}
                            >
                                <Text style={{color: darkColors.textSecondary, fontSize: 22, fontFamily: 'Inter_600SemiBold'}}>⋯</Text>
                            </Pressable>
                        ) : undefined}
                    </View>
                    <Text style={{color: darkColors.textPrimary, fontSize: 16, fontFamily: 'Inter_400Regular', marginBottom: spacing.sm, flexShrink: 1}}>{item.content}</Text>
                    {props.selectedAnnouncement?.id === item.id && (
                            <View
                                style={{
                                    position: 'absolute',
                                    top: 50,
                                    right: 15,
                                    backgroundColor: darkColors.background,
                                    borderRadius: radius.sm,
                                    padding: spacing.sm,
                                    zIndex: 10
                                }}
                            >

                                <Pressable onPress={() => {
                                    if (!props.selectedAnnouncement) return;
                                    setEditingAnnouncement(props.selectedAnnouncement);
                                    setEditContent(props.selectedAnnouncement.content);
                                    props.setSelectedAnnouncement(null);
                                }}>
                                    <Text style={{color: darkColors.textPrimary}}>Edit</Text>
                                </Pressable>

                                <Pressable onPress={deleteAnnouncement} disabled={saving}>
                                    <Text style={{color: darkColors.textPrimary}}>Delete</Text>
                                </Pressable>
                            </View>
                    )}
                </View>
            ))}
            {/*Post modal*/}
            <Modal
                visible={createAnnouncement}
                transparent
                animationType="fade"
                statusBarTranslucent
            >
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)'}}>
                    <View style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, width: '80%'}}>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 17, marginBottom: spacing.sm}}>Create announcement</Text>
                        <TextInput
                            placeholder="Write an announcement..."
                            value={createAnnouncementContent}
                            onChangeText={setCreateAnnouncementContent}
                            multiline
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.sm, borderRadius: radius.md, height: 100, fontFamily: 'Inter_400Regular'}}
                            placeholderTextColor={darkColors.textSecondary}
                            textAlignVertical={'top'}
                        />
                        <View style={{flexDirection: 'row', justifyContent: 'space-evenly', marginTop: spacing.md}}>
                            <Pressable disabled={saving} style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.danger}} onPress={() => {
                                setCreateAnnouncement(false);
                                setCreateAnnouncementContent('');
                            }}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Cancel</Text>
                            </Pressable>
                            <Pressable style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.success}} onPress={postAnnouncement} disabled={saving}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Post</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
            {/*Edit modal*/}
            <Modal
                visible={editingAnnouncement !== null}
                transparent
                animationType="fade"
                statusBarTranslucent
            >
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)'}}>
                    <View style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, width: '80%'}}>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 17, marginBottom: spacing.sm}}>Edit announcement</Text>
                        <TextInput
                            placeholder="Announcement edit..."
                            value={editContent}
                            onChangeText={setEditContent}
                            multiline
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.sm, borderRadius: radius.md, height: 100, fontFamily: 'Inter_400Regular'}}
                            placeholderTextColor={darkColors.textSecondary}
                            textAlignVertical={'top'}
                        />
                        <View style={{flexDirection: 'row', justifyContent: 'space-evenly', marginTop: spacing.md}}>
                            <Pressable disabled={saving} style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.danger}} onPress={() => {
                                setEditingAnnouncement(null);
                                setEditContent('');
                            }}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Cancel</Text>
                            </Pressable>
                            <Pressable style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.success}} onPress={handleSaveEdit} disabled={saving}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Save</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}
