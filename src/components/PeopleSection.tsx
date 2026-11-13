import {useEffect, useState} from "react";
import {RosterEntry} from "@/types/types";
import {supabase} from "@/lib/supabase";
import {showAlert} from "@/lib/alert";
import {View, ActivityIndicator} from "react-native";
import RoleSection from "@/components/RoleSection";
import {darkColors, spacing} from "@/lib/theme";
import {useAuth} from "@/lib/AuthContext";

interface PeopleSectionProps {
    clubId: string;
}

export default function PeopleSection(props: PeopleSectionProps) {
    const { profile } = useAuth();
    const accentColor = profile?.favorite_color ?? darkColors.accent;
    const [members, setMembers] = useState<RosterEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const advisors = members.filter(member => member.club_role === 'advisor');
    const officers = members.filter(member => member.club_role === 'officer');
    const regularMembers = members.filter(member => member.club_role === 'member');

    useEffect(() => {
        if (!props.clubId) return;
        void loadMembers();
    }, [props.clubId])

    async function loadMembers() {
        setLoading(true);

        const {data, error} = await supabase.from('club_memberships').select('*, profiles(full_name, role)').eq('club_id', props.clubId);

        if (error) {
            showAlert(error.message);
            setLoading(false);
            return;
        }

        if (!data) {
            showAlert("Error loading members");
            setLoading(false);
            return;
        }

        setMembers(data);
        setLoading(false);
    }

    if (loading) {
        return <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: darkColors.background}}><ActivityIndicator color={accentColor}/></View>;
    }

    return (
        <View style={{padding: spacing.sm}}>
            <RoleSection title="Advisors" members={advisors} emptyMessage="There are no advisors in this club"/>
            <RoleSection title="Officers" members={officers} emptyMessage="There are no officers in this club"/>
            <RoleSection title="Members" members={regularMembers} emptyMessage="There are no regular members in this club"/>
        </View>
    )
}
