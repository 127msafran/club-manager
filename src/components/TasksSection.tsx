import {View, Text, ActivityIndicator, Pressable, Modal, TextInput, Switch} from "react-native";
import {ClubRoles, Task} from "@/types/types";
import {useState, useEffect} from "react";
import {supabase} from "@/lib/supabase";
import {showAlert, showConfirm} from "@/lib/alert";
import {darkColors, radius, spacing} from "@/lib/theme";
import {useAuth} from "@/lib/AuthContext";
import {AlarmClock, Calendar1, Plus} from "lucide-react-native";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import {router} from "expo-router";

interface TasksSectionProps {
    clubId: string;
    userClubRole: ClubRoles | null;
    selectedTask: Task | null;
    setSelectedTask: (selectedTask: Task | null) => void;
}

export default function TasksSection(props: TasksSectionProps) {
    const {profile, session} = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;
    const canManageTasks = props.userClubRole === 'advisor';
    const [tasks, setTasks] = useState<Task[]>([]);
    const [taskModalVisible, setTaskModalVisible] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [newTaskDescription, setNewTaskDescription] = useState("");
    const [newTaskDueDate, setNewTaskDueDate] = useState(new Date());
    const [loading, setLoading] = useState(false);
    const [addNewTaskLoading, setAddNewTaskLoading] = useState(false);
    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [timePickerVisible, setTimePickerVisible] = useState(false);
    const [addDueDate, setAddDueDate] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [editTaskContent, setEditTaskContent] = useState('');
    const [editTaskTitle, setEditTaskTitle] = useState('');
    const [editHasDueDate, setEditHasDueDate] = useState(false);
    const [editTaskDueDate, setEditTaskDueDate] = useState(new Date());
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        void loadTasks();
    }, [props.clubId]);


    async function loadTasks(showLoading = true) {
        if (showLoading) setLoading(true);
        const {data, error} = await supabase.from('tasks').select('*').eq('club_id', props.clubId).order('due_at', {ascending: true});

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        if (!data) {
            showAlert('Error loading tasks data');
            if (showLoading) setLoading(false);
            return;
        } else {
            setTasks(data);
            if (showLoading) setLoading(false);
        }
    }

    async function addTask() {
        if (!session) return;
        setAddNewTaskLoading(true);

        if (!newTaskTitle.trim()) {
            showAlert('Please enter a title');
            setAddNewTaskLoading(false);
            return;
        }

        const {error} = await supabase.from('tasks').insert({
            club_id: props.clubId,
            created_by: session.user.id,
            title: newTaskTitle.trim(),
            due_at: addDueDate ? newTaskDueDate.toISOString() : null,
            description: newTaskDescription,
        })

        if (error) {
            showAlert(error.message);
            setAddNewTaskLoading(false);
            return;
        }

        setNewTaskTitle('');
        setNewTaskDescription('');
        setAddDueDate(false);
        setTaskModalVisible(false);
        setAddNewTaskLoading(false);
        setNewTaskDueDate(new Date());
        void loadTasks();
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

    async function handleSupabaseDelete() {
        if (!props.selectedTask) return;
        setSaving(true);
        try {
            const {error} = await supabase.from('tasks').delete().eq('id', props.selectedTask.id);

            if (error) {
                showAlert(error.message);
                return;
            }

            props.setSelectedTask(null);
            await loadTasks(false);
        } finally {
            setSaving(false);
        }
    }

    function deleteTask() {
        if (!props.selectedTask) return;

        showConfirm(
            'Are you sure you want to delete this task? This cannot be undone',
            handleSupabaseDelete,
            () => props.setSelectedTask(null),
        );
    }

    async function saveEditTask() {
        if (editingTask === null || saving) return;

        if (!editTaskTitle.trim()) {
            showAlert('Please enter a title');
            return;
        }

        setSaving(true);
        try {
            const {error} = await supabase.from('tasks').update({
                title: editTaskTitle.trim(),
                description: editTaskContent,
                due_at: editHasDueDate ? editTaskDueDate.toISOString() : null,
            }).eq('id', editingTask.id);

            if (error) {
                showAlert(error.message);
                return;
            }

            setEditingTask(null);
            setEditTaskContent('');
            setEditTaskTitle('');
            setEditTaskDueDate(new Date());
            setEditHasDueDate(false);

            await loadTasks(false);
        } catch (error) {
            showAlert(error instanceof Error ? error.message : 'Unable to save task');
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={accentColor}/></View>;

    return (
        <View style={{flex: 1, padding: spacing.sm}}>
            {canManageTasks && (
                <Pressable style={{position: 'absolute', bottom: 10, right: 10, height: 50, width: 50, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: accentColor, zIndex: 10}} onPress={() => setTaskModalVisible(true)}>
                    <Plus color={darkColors.textPrimary} size={24}/>
                </Pressable>
            )}
            {tasks.map((task) => (
                <Pressable key={task.id} style={{backgroundColor: darkColors.surface, borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.md}} onPress={() => router.push(`/clubs/${props.clubId}/tasks/${task.id}`)}>
                    <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 20, marginBottom: spacing.sm}}>{task.title}</Text>
                        {canManageTasks ? (
                            <Pressable
                                style={{paddingHorizontal: spacing.sm}}
                                onPress={() => props.setSelectedTask(task)}
                            >
                                <Text style={{color: darkColors.textSecondary, fontSize: 22, fontFamily: 'Inter_600SemiBold'}}>⋯</Text>
                            </Pressable>
                        ) : undefined}
                    </View>
                    {task.due_at !== null && (
                        <View style={{marginBottom: spacing.sm, gap: spacing.sm - 2}}>
                            <View style={{flexDirection: 'row', alignItems: 'center', gap: spacing.sm}}>
                                <Calendar1 color={darkColors.textSecondary}/>
                                <Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_400Regular'}}>{formatDate(new Date(task.due_at))}</Text>
                            </View>
                            <View style={{flexDirection: 'row', alignItems: 'center', gap: spacing.sm}}>
                                <AlarmClock color={darkColors.textSecondary}/>
                                <Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_400Regular'}}>{formatTime(new Date(task.due_at))}</Text>
                            </View>
                        </View>
                    )}
                    {task.description?.trim() && (<Text style={{color: darkColors.textSecondary, fontFamily: 'Inter_400Regular'}}>{task.description}</Text>)}
                    {props.selectedTask?.id === task.id && (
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
                                if (!props.selectedTask) return;
                                setEditingTask(props.selectedTask);
                                setEditTaskContent(props.selectedTask.description ?? '');
                                setEditTaskTitle(props.selectedTask.title);
                                if (props.selectedTask.due_at !== null) {
                                    setEditTaskDueDate(new Date(props.selectedTask.due_at));
                                    setEditHasDueDate(true);
                                }
                                props.setSelectedTask(null);
                            }}>
                                <Text style={{color: darkColors.textPrimary}}>Edit</Text>
                            </Pressable>

                            <Pressable onPress={deleteTask} disabled={saving}>
                                <Text style={{color: darkColors.textPrimary}}>Delete</Text>
                            </Pressable>
                        </View>
                    )}
                </Pressable>
            ))}
            {/*Create Task Modal*/}
            <Modal
                visible={taskModalVisible}
                transparent={true}
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => {
                    setTaskModalVisible(false);
                    setNewTaskTitle('');
                    setNewTaskDescription('');
                    setNewTaskDueDate(new Date());
                    setAddDueDate(false);
                }}
            >
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)'}}>
                    <View style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, width: '80%'}}>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 17, marginBottom: spacing.sm}}>Create a new task</Text>
                        <TextInput
                            placeholder="Title"
                            value={newTaskTitle}
                            onChangeText={setNewTaskTitle}
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular', height: 52,}}
                            placeholderTextColor={darkColors.textSecondary}
                        />
                        <TextInput
                            placeholder="Description"
                            value={newTaskDescription}
                            onChangeText={setNewTaskDescription}
                            multiline
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, height: 100, fontFamily: 'Inter_400Regular', marginVertical: spacing.sm}}
                            placeholderTextColor={darkColors.textSecondary}
                            textAlignVertical={'top'}
                        />
                        <View style={{flexDirection: 'row', justifyContent: 'space-evenly'}}>
                            <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular'}}>Add a due date <Text style={{color: darkColors.textSecondary}}>(optional)</Text></Text>
                            <Switch
                                trackColor={{false: darkColors.danger, true: darkColors.success}}
                                thumbColor={darkColors.textSecondary}
                                value={addDueDate}
                                onValueChange={setAddDueDate}
                            />
                        </View>
                        {addDueDate && (
                            <View>
                                {datePickerVisible && (
                                    <DateTimePicker
                                         value={newTaskDueDate}
                                         onValueChange={(event, selectedDate) => {
                                             setDatePickerVisible(false);
                                             setNewTaskDueDate((currentDate) => new Date(
                                                 selectedDate.getUTCFullYear(),
                                                 selectedDate.getUTCMonth(),
                                                 selectedDate.getUTCDate(),
                                                 currentDate.getHours(),
                                                 currentDate.getMinutes(),
                                             ));
                                        }}
                                         onDismiss={() => {
                                             setDatePickerVisible(false);
                                         }}
                                         mode="date"
                                         presentation="dialog"
                                     />
                                )}
                                {timePickerVisible && (
                                    <DateTimePicker
                                        value={newTaskDueDate}
                                        onValueChange={(event, selectedDate) => {
                                            setTimePickerVisible(false);
                                            setNewTaskDueDate((currentDate) => new Date(
                                                currentDate.getFullYear(),
                                                currentDate.getMonth(),
                                                currentDate.getDate(),
                                                selectedDate.getHours(),
                                                selectedDate.getMinutes(),
                                            ));
                                        }}
                                        onDismiss={() => {
                                            setTimePickerVisible(false);
                                        }}
                                        mode="time"
                                        presentation="dialog"
                                     />
                                )}
                                <View style={{flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: spacing.md, marginVertical: spacing.sm}}>
                                    <Pressable style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm}} onPress={() => {
                                        setTimePickerVisible(false);
                                        setDatePickerVisible(true);
                                    }}>
                                        <Calendar1 color={darkColors.textPrimary}/>
                                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>{formatDate(newTaskDueDate)}</Text>
                                    </Pressable>
                                    <Pressable style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm}} onPress={() => {
                                        setDatePickerVisible(false);
                                        setTimePickerVisible(true);
                                    }}>
                                        <AlarmClock color={darkColors.textPrimary} />
                                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>{formatTime(newTaskDueDate)}</Text>
                                    </Pressable>
                                </View>
                            </View>
                        )}
                        <View style={{flexDirection: 'row', justifyContent: 'space-evenly', marginTop: spacing.md}}>
                            <Pressable style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.danger}} onPress={() => {
                                 setTaskModalVisible(false);
                                 setNewTaskTitle('');
                                 setNewTaskDescription('');
                                 setNewTaskDueDate(new Date());
                                 setAddDueDate(false);
                            }} disabled={addNewTaskLoading}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Cancel</Text>
                            </Pressable>
                            <Pressable style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.success}} onPress={addTask} disabled={addNewTaskLoading}>
                                {addNewTaskLoading ? (<ActivityIndicator color={darkColors.textPrimary}/>) : (<Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Add</Text>)}
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
            {/*Edit Task Modal*/}
            <Modal
                visible={editingTask !== null}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => {
                    setEditingTask(null);
                    setEditTaskContent('');
                    setEditTaskTitle('');
                    setEditTaskDueDate(new Date());
                    setEditHasDueDate(false);
                }}
            >
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)'}}>
                    <View style={{backgroundColor: darkColors.surface, borderRadius: radius.md, padding: spacing.md, width: '80%'}}>
                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold', fontSize: 17, marginBottom: spacing.sm}}>Edit Task</Text>
                        <TextInput
                            placeholder="Task title edit..."
                            value={editTaskTitle}
                            onChangeText={setEditTaskTitle}
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, fontFamily: 'Inter_400Regular', height: 52}}
                            placeholderTextColor={darkColors.textSecondary}
                        />
                        <TextInput
                            placeholder="Task content edit..."
                            value={editTaskContent}
                            onChangeText={setEditTaskContent}
                            multiline
                            style={{backgroundColor: darkColors.background, color: darkColors.textPrimary, padding: spacing.md, borderRadius: radius.md, height: 100, fontFamily: 'Inter_400Regular', marginVertical: spacing.sm}}
                            placeholderTextColor={darkColors.textSecondary}
                            textAlignVertical={'top'}
                        />
                        <View style={{flexDirection: 'row', justifyContent: 'space-evenly'}}>
                            <Text style={{color: darkColors.textPrimary, fontFamily: 'Inter_400Regular'}}>Add a due date <Text style={{color: darkColors.textSecondary}}>(optional)</Text></Text>
                            <Switch
                                trackColor={{false: darkColors.danger, true: darkColors.success}}
                                thumbColor={darkColors.textSecondary}
                                value={editHasDueDate}
                                onValueChange={setEditHasDueDate}
                            />
                        </View>
                        {editHasDueDate && (
                            <View>
                                {datePickerVisible && (
                                    <DateTimePicker
                                        value={editTaskDueDate}
                                        onValueChange={(event, selectedDate) => {
                                            setDatePickerVisible(false);
                                            setEditTaskDueDate((currentDate) => new Date(
                                                selectedDate.getUTCFullYear(),
                                                selectedDate.getUTCMonth(),
                                                selectedDate.getUTCDate(),
                                                currentDate.getHours(),
                                                currentDate.getMinutes(),
                                            ));
                                        }}
                                        onDismiss={() => {
                                            setDatePickerVisible(false);
                                        }}
                                        mode="date"
                                        presentation="dialog"
                                    />
                                )}
                                {timePickerVisible && (
                                    <DateTimePicker
                                        value={editTaskDueDate}
                                        onValueChange={(event, selectedDate) => {
                                            setTimePickerVisible(false);
                                            setEditTaskDueDate((currentDate) => new Date(
                                                currentDate.getFullYear(),
                                                currentDate.getMonth(),
                                                currentDate.getDate(),
                                                selectedDate.getHours(),
                                                selectedDate.getMinutes(),
                                            ));
                                        }}
                                        onDismiss={() => {
                                            setTimePickerVisible(false);
                                        }}
                                        mode="time"
                                        presentation="dialog"
                                    />
                                )}
                                <View style={{flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: spacing.md, marginVertical: spacing.sm}}>
                                    <Pressable style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm}} onPress={() => {
                                        setTimePickerVisible(false);
                                        setDatePickerVisible(true);
                                    }}>
                                        <Calendar1 color={darkColors.textPrimary}/>
                                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>{formatDate(editTaskDueDate)}</Text>
                                    </Pressable>
                                    <Pressable style={{backgroundColor: accentColor, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm}} onPress={() => {
                                        setDatePickerVisible(false);
                                        setTimePickerVisible(true);
                                    }}>
                                        <AlarmClock color={darkColors.textPrimary} />
                                        <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>{formatTime(editTaskDueDate)}</Text>
                                    </Pressable>
                                </View>
                            </View>
                        )}
                        <View style={{flexDirection: 'row', justifyContent: 'space-evenly', marginTop: spacing.md}}>

                            <Pressable disabled={saving} style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.danger}} onPress={() => {
                                setEditingTask(null);
                                setEditTaskContent('');
                                setEditTaskTitle('');
                                setEditTaskDueDate(new Date());
                                setEditHasDueDate(false);
                            }}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Cancel</Text>
                            </Pressable>
                            <Pressable style={{paddingVertical: spacing.sm, borderRadius: radius.sm, width: '35%', alignItems: 'center', backgroundColor: darkColors.success}} onPress={saveEditTask} disabled={saving}>
                                <Text style={{color: darkColors.textPrimary, fontFamily: 'Quicksand_700Bold'}}>Save</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}
