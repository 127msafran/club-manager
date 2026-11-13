import {useLocalSearchParams} from "expo-router";
import {ActivityIndicator, Pressable, Text, View} from "react-native";
import {useAuth} from "@/lib/AuthContext";
import {darkColors, spacing} from "@/lib/theme";
import {SafeAreaView} from "react-native-safe-area-context";
import {AlarmClock, Calendar1} from "lucide-react-native";
import {useEffect, useState} from "react";
import {supabase} from "@/lib/supabase";
import {Task} from "@/types/types";
import {showAlert} from "@/lib/alert";
import Animated, {Easing, ReduceMotion, useSharedValue, withTiming} from 'react-native-reanimated';

export default function TaskWithId() {
    const { taskId, clubId } = useLocalSearchParams<{ taskId: string, clubId: string}>()
    const {profile, session} = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;
    const [task, setTask] = useState<Task | null>(null);
    const [loadingCompletions, setLoadingCompletions] = useState(false);
    const [loading, setLoading] = useState(true);
    const [taskComplete, setTaskComplete] = useState(false);
    const borderBottomWidth = useSharedValue(5);

    useEffect(() => {
        void loadTask();
        void loadCompletions();
    }, [taskId, session?.user.id, clubId]);

    async function loadCompletions() {
        if (!taskId || !session?.user.id) return;
        setLoadingCompletions(true);

        const {data, error} = await supabase.from('task_completions').select('completed_at').eq('user_id', session.user.id).eq('task_id', taskId).maybeSingle();

        if (error) {
            showAlert('Failed to load task completions.');
            setLoadingCompletions(false);
            return;
        }

        if (data === null) {
            setTaskComplete(false);
            setLoadingCompletions(false);
        } else {
            setTaskComplete(true);
            setLoadingCompletions(false);
        }
    }

    async function loadTask() {
        setLoading(true);

        const {data, error} = await supabase.from('tasks').select('*').eq('id', taskId).eq('club_id', clubId).single();

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        if (!data) {
            showAlert('Error loading task');
            setLoading(false);
            return;
        }

        setTask(data);
        setLoading(false);
    }

    function formatDate(date: Date) {
        return date.toLocaleString([], {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    }

    function formatTime(date: Date) {
        return date.toLocaleString([], {
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    async function completeTask() {
        if (!taskId || !session?.user.id) return;
        setLoadingCompletions(true);

        const {error} = await supabase.from('task_completions').insert({
            task_id: taskId,
            user_id: session.user.id,
        });

        if (error) {
            showAlert(error.message);
            setLoadingCompletions(false);
            return;
        }

        setTaskComplete(true);
        setLoadingCompletions(false);
    }

    async function unsubmitTask() {
        if (!taskId || !session?.user.id) return;
        setLoadingCompletions(true);

        const {error} = await supabase.from('task_completions').delete().eq('task_id', taskId).eq('user_id', session.user.id);

        if (error) {
            showAlert(error.message);
            setLoadingCompletions(false);
            return;
        }

        setTaskComplete(false);
        setLoadingCompletions(false);
    }

    if (loading) {
        return (
            <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <ActivityIndicator color={accentColor}/>
            </SafeAreaView>
        );
    }

    if (!task) {
        return (
            <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.md}}>
                <Text style={{fontFamily: 'Inter_400Regular', fontSize: 14, color: darkColors.textSecondary, textAlign: 'center'}}>
                    Couldn't load this task. Please try again later.
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{flex: 1, padding: spacing.sm}}>
            <View style={{marginBottom: spacing.md}}>
                <Text style={{fontFamily: 'Quicksand_700Bold', fontSize: 32, color: darkColors.textPrimary}}>{task?.title}</Text>
                {task.due_at && (
                    <>
                        <View style={{flexDirection: 'row', alignItems: 'center', gap: spacing.sm}}>
                            <Calendar1 color={darkColors.textSecondary}/>
                            <Text style={{fontFamily: 'Quicksand_600SemiBold', fontSize: 16, color: darkColors.textSecondary}}>{formatDate(new Date(task.due_at))}</Text>
                        </View>
                        <View style={{flexDirection: 'row', alignItems: 'center', gap: spacing.sm}}>
                            <AlarmClock color={darkColors.textSecondary}/>
                            <Text style={{fontFamily: 'Quicksand_600SemiBold', fontSize: 16, color: darkColors.textSecondary}}>{formatTime(new Date(task.due_at))}</Text>
                        </View>
                    </>
                )}
            </View>
            <Text style={{fontFamily: 'Inter_400Regular', fontSize: 14, color: darkColors.textSecondary}}>{task.description ?? 'No description provided.'}</Text>
            <Pressable style={{position: 'absolute', bottom: 10, alignSelf: 'center', width: '85%',}} onPress={() => {taskComplete ? unsubmitTask() : completeTask();}} onPressIn={() => borderBottomWidth.value = withTiming(0, {duration: 120, easing: Easing.bezier(0.23, 1, 0.32, 1), reduceMotion: ReduceMotion.System})} onPressOut={() => borderBottomWidth.value = withTiming(5, {duration: 120, easing: Easing.bezier(0.23, 1, 0.32, 1), reduceMotion: ReduceMotion.System})} disabled={loadingCompletions}>
                <Animated.View style={{backgroundColor: accentColor, borderRadius: 12, width: '100%', alignItems: 'center', paddingVertical: spacing.sm, borderColor: '#494bb4', borderBottomWidth, borderRightWidth: 1, borderLeftWidth: 1}}>
                    <Text style={{color: darkColors.textPrimary}}>{taskComplete ? 'Mark as unfinished' : 'Mark as completed'}</Text>
                </Animated.View>
            </Pressable>
        </SafeAreaView>
    )
}
