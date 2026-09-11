import { createContext, useContext, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../supabaseClient";
import { useEffect } from "react";

type AuthContextType = {
    session: Session | null;

    signUpNewUser: (
        email: string,
        password: string,
        passwordConfirm: string
    ) => Promise<{
        success: boolean;
        data?: any;
        error?: any;
    }>;

    signInUser: ({
        email,
        password,
    }: {
        email: string;
        password: string;
    }) => Promise<{
        success: boolean;
        data?: any;
        error?: string;
    }>;

    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null);

    // Sign up
    const signUpNewUser = async (email: string, password: string, passwordConfirm: string) => {
        if (password !== passwordConfirm) {
            return { success: false, error: "Passwords do not match." };
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: "http://localhost:5173/dashboard",
            },
        });

        if (error) {
            console.error("Error signing up:", error);
            return { success: false, error };
        }

        return { success: true, data };
    };

    // Sign in
    const signInUser = async ({ email, password, }: {email: string; password: string; }) => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                console.error("Error signing in:", error);
                return {
                    success: false,
                    error: error.message,
                };
            }

            console.log("Sign-in successful:", data);

            return {
                success: true,
                data,
            };
        } catch (error) {
            console.error("Error signing in:", error);

            return {
                success: false,
                error: "An unexpected error occurred.",
            };
        }
    };
    
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    // Sign out 
    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error("Error signing out:", error);
        }
    };

    return (
        <AuthContext.Provider value={{ session, signUpNewUser, signInUser, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const UserAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("UserAuth must be used inside AuthContextProvider");
    }

    return context;
};