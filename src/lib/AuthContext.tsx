import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types/types';

type AuthContextType = {
    session: Session | null;
    profile: Profile | null;
    loading: boolean;
    refreshProfile: () => Promise<void>;
    setProfileDirectly: (profile: Profile) => void;
    completeOnboarding: () => Promise<boolean>;
};

type ProfileFetchResult = {
    profile: Profile | null;
    failed: boolean;
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    profile: null,
    loading: true,
    refreshProfile: async () => {},
    setProfileDirectly: () => {},
    completeOnboarding: async () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [sessionChecked, setSessionChecked] = useState(false);
    const [profileChecked, setProfileChecked] = useState(false);

    // Bumped every time a new profile update starts (a fetch, or a direct
    // set). Each in-flight fetch captures the value at the moment it
    // started; when it resolves, it only applies its result if no newer
    // update has happened since. This stops a slow, stale fetch from
    // overwriting a faster, newer (or directly-set) value.
    const profileRequestId = useRef(0);

    useEffect(() => {
        // Check for an existing session on app launch
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setSessionChecked(true);
        });

        // Listen for sign in / sign out events and keep session in sync
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setSession(session);
            }
        );

        // Clean up the listener when this component unmounts
        return () => {
            subscription.unsubscribe();
        };
    }, []);

    async function fetchProfile(userId: string): Promise<ProfileFetchResult> {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, role, school_id, onboarding_completed, favorite_color, theme_preference, avatar_path')
            .eq('id', userId)
            .maybeSingle();

        if (error) {
            console.log(error.message);
            return { profile: null, failed: true };
        }

        return { profile: data, failed: false };
    }

    useEffect(() => {
        // Don't try loading a profile until we know whether a session exists
        if (!sessionChecked) return;

        if (!session) {
            profileRequestId.current += 1;
            setProfile(null);
            setProfileChecked(true);
            return;
        }

        setProfileChecked(false);

        const userId = session.user.id;
        const thisRequestId = ++profileRequestId.current;

        async function loadProfile() {
            let { profile: fetchedProfile, failed } = await fetchProfile(userId);
            if (thisRequestId !== profileRequestId.current) return; // superseded by a newer update

            // A brand-new session can arrive just before SignUpScreen finishes
            // inserting its profile row. Recheck once before treating the
            // missing row as a deleted account and clearing the session.
            if (!fetchedProfile && !failed) {
                await new Promise((resolve) => setTimeout(resolve, 500));
                if (thisRequestId !== profileRequestId.current) return;

                ({ profile: fetchedProfile, failed } = await fetchProfile(userId));
                if (thisRequestId !== profileRequestId.current) return;
            }

            // A saved session with no profile after the recheck means its
            // account was removed (for example, a deleted test user). Clear
            // that stale session instead of routing into onboarding without
            // profile data.
            if (!fetchedProfile && !failed) {
                await supabase.auth.signOut();
                if (thisRequestId !== profileRequestId.current) return;
                setSession(null);
            }

            setProfile(fetchedProfile);
            setProfileChecked(true);
        }

        void loadProfile();
    }, [session, sessionChecked]);

    // Network-based refresh — re-fetches from the database. Prefer
    // setProfileDirectly when the caller already has the correct data on
    // hand (e.g. right after inserting it themselves), since that has no
    // race window at all.
    async function refreshProfile() {
        if (!session) return;

        const thisRequestId = ++profileRequestId.current;
        const { profile: fetchedProfile } = await fetchProfile(session.user.id);
        if (thisRequestId !== profileRequestId.current) return;
        setProfile(fetchedProfile);
        setProfileChecked(true);
    }

    // Sets the profile immediately from data the caller already knows is
    // correct — no network round trip, so there's nothing for a stale
    // fetch to race against. Still bumps the request id so any older
    // in-flight fetch that resolves afterward gets ignored instead of
    // overwriting this.
    function setProfileDirectly(newProfile: Profile) {
        profileRequestId.current += 1;
        setProfile(newProfile);
        setProfileChecked(true);
    }

    async function completeOnboarding(): Promise<boolean> {
        if (!session) return false;

        const { data, error } = await supabase
            .from('profiles')
            .update({ onboarding_completed: true })
            .eq('id', session.user.id)
            .select('id, full_name, role, school_id, onboarding_completed, favorite_color, theme_preference, avatar_path')
            .single();

        if (error) {
            console.log(error.message);
            return false;
        }

        setProfileDirectly(data);
        return true;
    }

    // Overall "loading" is true until both the session check AND the
    // profile fetch (if there is one to do) have finished.
    const loading = !sessionChecked || !profileChecked;

    return (
        <AuthContext.Provider value={{ session, profile, loading, refreshProfile, setProfileDirectly, completeOnboarding }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
