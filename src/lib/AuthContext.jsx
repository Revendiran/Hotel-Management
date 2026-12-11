import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { supabase } from '@/api/supabaseClient';

const AuthContext = createContext();

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  const activeFetchingId = useRef(null);
  const loadedUserId = useRef(null);

  const fetchProfile = useCallback(async (userId, force = false) => {
    if (!userId) {
      setProfile(null);
      loadedUserId.current = null;
      return null;
    }

    if (!force && (loadedUserId.current === userId || activeFetchingId.current === userId)) {
      return null;
    }

    activeFetchingId.current = userId;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;

      loadedUserId.current = userId;
      setProfile(data || null);
      return data;
    } catch (err) {
      console.error('Error fetching user profile:', err);
      return null;
    } finally {
      activeFetchingId.current = null;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (error) {
          setAuthError(error.message);
          return;
        }

        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id, true);
        } else {
          setUser(null);
          setProfile(null);
          loadedUserId.current = null;
        }
      } catch (err) {
        console.error('Session init error:', err);
      } finally {
        if (isMounted) setIsLoadingAuth(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;

      if (session?.user) {
        setUser(session.user);
        if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || loadedUserId.current !== session.user.id) {
          await fetchProfile(session.user.id, true);
        }
      } else {
        loadedUserId.current = null;
        setUser(null);
        setProfile(null);
      }

      setIsLoadingAuth(false);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [fetchProfile]);

  const login = async (email, password) => {
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    await fetchProfile(data.user.id, true);
    return data;
  };

  const signUp = async (email, password, fullName) => {
    setAuthError(null);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: 'guest',
        },
      },
    });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    return data;
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      loadedUserId.current = null;
      setUser(null);
      setProfile(null);
    }
  };

  const resetPassword = async (email) => {
    setAuthError(null);
    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    return data;
  };

  const refreshProfile = useCallback(() => {
    if (user?.id) {
      return fetchProfile(user.id, true);
    }
    return Promise.resolve(null);
  }, [user?.id, fetchProfile]);

  // Robust multi-source role extraction
  const rawRole =
    profile?.role ||
    user?.user_metadata?.role ||
    user?.app_metadata?.role ||
    'guest';
  const userRole = String(rawRole).toLowerCase().trim();

  const isStaff = STAFF_ROLES.includes(userRole);
  const isAdmin = userRole === 'admin';

  const value = {
    user,
    profile,
    role: userRole,
    isStaff,
    isAdmin,
    isAuthenticated: !!user,
    isLoadingAuth,
    loading: isLoadingAuth,
    authError,
    login,
    signUp,
    logout,
    signOut: logout,
    resetPassword,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}