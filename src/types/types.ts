export type UserRoles = 'student' | 'teacher' | 'admin';
export type SectionTypes = 'people' | 'announcements' | 'assignments';
export type ClubRoles = 'advisor' | 'officer' | 'member';

export interface School {
    id: string;
    name: string;
}

export interface Profile {
    full_name: string;
    role: UserRoles;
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