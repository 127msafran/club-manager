export type UserRoles = 'student' | 'teacher' | 'admin';
export type SectionTypes = 'people' | 'announcements' | 'tasks';
export type ClubRoles = 'advisor' | 'officer' | 'member';
export type Theme = 'dark' | 'auto' | 'light';

export interface School {
    id: string;
    name: string;
}

export interface Profile {
    id: string;
    full_name: string;
    role: UserRoles;
    school_id: string;
    onboarding_completed: boolean;
    favorite_color: string | null;
    theme_preference: Theme;
    avatar_path: string | null;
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
    role: UserRoles;
}

export interface RosterEntry {
    id: string;
    club_id: string;
    user_id: string;
    joined_at: string;
    profiles: {
        full_name: string;
        role: UserRoles;
    }
    club_role: ClubRoles;
}

export interface Announcement {
    id: string;
    club_id: string;
    author_id: string;
    content: string;
    created_at: string;
    profiles: {
        full_name: string;
    }
}

export interface Task {
    id: string;
    club_id: string;
    title: string;
    description: string | null;
    due_at: string | null;
    created_by: string;
    created_at: string;
}