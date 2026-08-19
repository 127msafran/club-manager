export type Roles = 'student' | 'teacher' | 'admin';

export interface School {
    id: string;
    name: string;
}

export interface Profile {
    full_name: string;
    role: Roles;
    school_id: string;
}

export interface Club {
    id: string;
    name: string;
    description: string;
    school_id: string;
    created_by: string;
}

export interface Membership {
    club_id: string;
}

export interface SchoolUser {
    id: string;
    full_name: string;
    role: Roles;
}

export interface RosterEntry {
    id: string;
    club_id: string;
    user_id: string;
    joined_at: string;
    profiles: {
        full_name: string;
        role: Roles;
    }
}