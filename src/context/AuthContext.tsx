import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';
import type { User, UserRole } from '../types';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    loginWithQR: (code: string) => Promise<void>;
    logout: () => Promise<void>;
    register: (email: string, password: string, username: string) => Promise<void>;
    updateProfile: (updates: Partial<User>) => Promise<void>;
    updatePassword: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    // DEV MODE: Bypass login for development
    const DEV_MODE = true; // Set to true to bypass login

    const [user, setUser] = useState<User | null>(DEV_MODE ? {
        id: 'dev-user',
        email: 'dev@example.com',
        username: 'DevUser',
        role: 'admin'
    } : null);
    const [isLoading, setIsLoading] = useState(!DEV_MODE);

    useEffect(() => {
        if (DEV_MODE) return;

        // Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                fetchProfile(session.user.id, session.user.email!);
            } else {
                setIsLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                fetchProfile(session.user.id, session.user.email!);
            } else {
                setUser(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId: string, email: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                console.error('Error fetching profile:', error);
                // Fallback if profile doesn't exist yet (e.g. just registered)
                setUser({
                    id: userId,
                    email,
                    username: email.split('@')[0],
                    role: 'viewer'
                });
            } else {
                setUser({
                    id: userId,
                    email,
                    username: data.username || email.split('@')[0],
                    role: data.role as UserRole,
                    qrCode: data.qr_code
                });
            }
        } catch (error) {
            console.error('Error in fetchProfile:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        setIsLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            setIsLoading(false);
            throw error;
        }
    };

    const loginWithQR = async (code: string) => {
        console.warn('QR Login not fully implemented with Supabase yet');
        alert('QR Login requires backend implementation. Please use Email/Password.');
    };

    const logout = async () => {
        setIsLoading(true);
        await supabase.auth.signOut();
    };

    const register = async (email: string, password: string, username: string) => {
        setIsLoading(true);
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username
                }
            }
        });

        if (error) {
            setIsLoading(false);
            throw error;
        }

        if (data.user) {
            // Create profile
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({
                    id: data.user.id,
                    username,
                    role: 'operator' // Default role for demo
                });

            if (profileError) {
                console.error('Error creating profile:', profileError);
            }
        }
    };

    const updateProfile = async (updates: Partial<User>) => {
        if (!user) return;

        if (user.id === 'dev-user') {
            // Mock update for dev user
            setUser(prev => prev ? { ...prev, ...updates } : null);
            return;
        }

        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    username: updates.username,
                })
                .eq('id', user.id);

            if (error) throw error;

            // Optimistic update
            setUser(prev => prev ? { ...prev, ...updates } : null);
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    };

    const updatePassword = async (password: string) => {
        if (user?.id === 'dev-user') {
            // Mock update for dev user
            return;
        }

        const { error } = await supabase.auth.updateUser({
            password: password
        });

        if (error) throw error;
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isLoading,
            login,
            loginWithQR,
            logout,
            register,
            updateProfile,
            updatePassword
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
