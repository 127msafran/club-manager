import {RosterEntry} from "@/types/types";
import {View, Text, StyleSheet} from "react-native";
import {darkColors, radius, spacing} from "@/lib/theme";
import {useAuth} from "@/lib/AuthContext";

interface RoleSectionProps {
    title: string;
    members: RosterEntry[];
    emptyMessage: string;
}

export default function RoleSection(props: RoleSectionProps) {
    const { profile } = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;

    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>{props.title}</Text>
            {props.members.length === 0 ? (
                <Text style={styles.emptyText}>{props.emptyMessage}</Text>
            ) : (
                props.members.map((item) => (
                    <View key={item.id} style={styles.personCard}>
                        <View style={[styles.avatar, {backgroundColor: accentColor}]}>
                            <Text style={styles.avatarText}>{item.profiles.full_name.charAt(0)}</Text>
                        </View>
                        <Text style={styles.personName}>{item.profiles.full_name}</Text>
                    </View>
                ))
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.lg
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: 'Quicksand_700Bold',
        color: darkColors.textPrimary,
        marginBottom: spacing.sm
    },
    emptyText: {
        color: darkColors.textSecondary,
        fontSize: 14,
        fontFamily: 'Inter_400Regular',
    },
    personCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
        backgroundColor: darkColors.surface,
        borderRadius: radius.md,
        marginBottom: spacing.sm,
        gap: spacing.sm,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center'
    },
    avatarText: {
        color: darkColors.textPrimary,
        fontSize: 16,
        fontFamily: 'Quicksand_700Bold',
    },
    personName: {
        color: darkColors.textPrimary,
        fontSize: 16,
        fontFamily: 'Inter_400Regular',
    }
})