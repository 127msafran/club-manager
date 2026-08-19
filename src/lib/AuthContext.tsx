import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types/types';

type AuthContextType = {
    session: Session | null;
    profile: Profile | null;
    loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    profile: null,
    loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [sessionChecked, setSessionChecked] = useState(false);
    const [profileChecked, setProfileChecked] = useState(false);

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

    useEffect(() => {
        // Don't try loading a profile until we know whether a session exists
        if (!sessionChecked) return;

        if (!session) {
            setProfile(null);
            setProfileChecked(true);
            return;
        }

        setProfileChecked(false);
        loadProfile();

        async function loadProfile() {
            const { data, error } = await supabase
                .from('profiles')
                .select('full_name, role, school_id')
                .eq('id', session!.user.id)
                .single();

            if (error) {
                console.log(error.message);
                setProfileChecked(true);
                return;
            }

            setProfile(data);
            setProfileChecked(true);
        }
    }, [session, sessionChecked]);

    // Overall "loading" is true until both the session check AND the
    // profile fetch (if there is one to do) have finished.
    const loading = !sessionChecked || !profileChecked;

    return (
        <AuthContext.Provider value={{ session, profile, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}