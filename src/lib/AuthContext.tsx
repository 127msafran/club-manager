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
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    profile: null,
    loading: true,
    refreshProfile: async () => {},
    setProfileDirectly: () => {},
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

    async function fetchProfile(userId: string): Promise<Profile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, role, school_id')
            .eq('id', userId)
            .maybeSingle();

        if (error) {
            console.log(error.message);
            return null;
        }

        return data;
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

        const thisRequestId = ++profileRequestId.current;
        fetchProfile(session.user.id).then((data) => {
            if (thisRequestId !== profileRequestId.current) return; // superseded by a newer update
            setProfile(data);
            setProfileChecked(true);
        });
    }, [session, sessionChecked]);

    // Network-based refresh — re-fetches from the database. Prefer
    // setProfileDirectly when the caller already has the correct data on
    // hand (e.g. right after inserting it themselves), since that has no
    // race window at all.
    async function refreshProfile() {
        if (!session) return;

        const thisRequestId = ++profileRequestId.current;
        const data = await fetchProfile(session.user.id);
        if (thisRequestId !== profileRequestId.current) return;
        setProfile(data);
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

    // Overall "loading" is true until both the session check AND the
    // profile fetch (if there is one to do) have finished.
    const loading = !sessionChecked || !profileChecked;

    return (
        <AuthContext.Provider value={{ session, profile, loading, refreshProfile, setProfileDirectly }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
