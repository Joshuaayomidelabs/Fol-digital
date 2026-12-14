import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type UserRole = 'member' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
}

interface SignUpResult {
  error: AuthError | Error | null;
  needsEmailConfirmation: boolean;
}

interface SignInResult {
  error: AuthError | Error | null;
  isEmailNotConfirmed: boolean;
}

interface AuthActionResult {
  error: AuthError | Error | null;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  role: UserRole;
  isAdmin: boolean;
  loading: boolean;
  roleLoading: boolean;
  isConfigured: boolean;
  isRecoverySession: boolean;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<SignUpResult>;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (fullName: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getMetadataFullName(user: User | null): string {
  const raw = user?.user_metadata?.full_name;
  return typeof raw === 'string' ? raw : '';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>('member');
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [roleLoading, setRoleLoading] = useState<boolean>(isSupabaseConfigured);
  const [isRecoverySession, setIsRecoverySession] = useState<boolean>(false);

  const loadedUserIdRef = useRef<string | null>(null);
  const profileLoadedRef = useRef<boolean>(false);
  const roleLoadedRef = useRef<boolean>(false);
  const inflightUserIdRef = useRef<string | null>(null);

  const resetLoadedState = useCallback(() => {
    loadedUserIdRef.current = null;
    profileLoadedRef.current = false;
    roleLoadedRef.current = false;
    inflightUserIdRef.current = null;
  }, []);

  const loadProfileAndRole = useCallback(
    async (activeUser: User | null) => {
      if (!activeUser || !supabase) {
        resetLoadedState();
        setProfile(null);
        setRole('member');
        setRoleLoading(false);
        return;
      }

      if (
        loadedUserIdRef.current === activeUser.id &&
        profileLoadedRef.current &&
        roleLoadedRef.current
      ) {
        setRoleLoading(false);
        return;
      }

      if (inflightUserIdRef.current === activeUser.id) {
        return;
      }

      inflightUserIdRef.current = activeUser.id;
      setRoleLoading(true);

      const fallbackName = getMetadataFullName(activeUser);

      const profilePromise = (async (): Promise<UserProfile> => {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name')
            .eq('id', activeUser.id)
            .maybeSingle();

          if (error || !data) {
            return { id: activeUser.id, full_name: fallbackName };
          }

          return {
            id: data.id,
            full_name:
              typeof data.full_name === 'string' ? data.full_name : fallbackName,
          };
        } catch {
          return { id: activeUser.id, full_name: fallbackName };
        }
      })();

      const rolePromise = (async (): Promise<UserRole> => {
        try {
          const { data, error } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', activeUser.id)
            .maybeSingle();

          if (error || !data) {
            return 'member';
          }

          return data.role === 'admin' ? 'admin' : 'member';
        } catch {
          return 'member';
        }
      })();

      const [resolvedProfile, resolvedRole] = await Promise.all([
        profilePromise,
        rolePromise,
      ]);

      if (inflightUserIdRef.current !== activeUser.id) {
        return;
      }

      loadedUserIdRef.current = activeUser.id;
      profileLoadedRef.current = true;
      roleLoadedRef.current = true;
      inflightUserIdRef.current = null;

      setProfile(resolvedProfile);
      setRole(resolvedRole);
      setRoleLoading(false);
    },
    [resetLoadedState]
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      setRoleLoading(false);
      return;
    }

    let mounted = true;

    async function initAuth() {
      if (!supabase) return;
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        const initialSession = data.session ?? null;
        const initialUser = initialSession?.user ?? null;
        setSession(initialSession);
        setUser(initialUser);
        await loadProfileAndRole(initialUser);
      } finally {
        if (mounted) {
          setLoading(false);
          if (inflightUserIdRef.current === null) {
            setRoleLoading(false);
          }
        }
      }
    }

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      const nextUser = nextSession?.user ?? null;
      const nextUserId = nextUser?.id ?? null;

      setSession(nextSession);

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoverySession(true);
      } else if (event === 'SIGNED_OUT') {
        setIsRecoverySession(false);
      }

      if (!nextUser || event === 'SIGNED_OUT') {
        setUser(null);
        void loadProfileAndRole(null).finally(() => {
          if (mounted) {
            setLoading(false);
            setRoleLoading(false);
          }
        });
        return;
      }

      const isAlreadyLoadedSameUser =
        loadedUserIdRef.current === nextUserId &&
        profileLoadedRef.current &&
        roleLoadedRef.current;

      if (isAlreadyLoadedSameUser) {
        if (event === 'USER_UPDATED') {
          setUser(nextUser);
        }
        setLoading(false);
        return;
      }

      setUser(nextUser);

      if (inflightUserIdRef.current === nextUserId) {
        return;
      }

      setRoleLoading(true);
      void loadProfileAndRole(nextUser).finally(() => {
        if (mounted) {
          setLoading(false);
          if (inflightUserIdRef.current === null) {
            setRoleLoading(false);
          }
        }
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfileAndRole]);

  const signUp = useCallback(
    async (
      fullName: string,
      email: string,
      password: string
    ): Promise<SignUpResult> => {
      if (!supabase) {
        return {
          error: new Error('Sign-in is not available right now.'),
          needsEmailConfirmation: false,
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        return { error, needsEmailConfirmation: false };
      }

      return {
        error: null,
        needsEmailConfirmation: !data.session,
      };
    },
    []
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignInResult> => {
      if (!supabase) {
        return {
          error: new Error('Sign-in is not available right now.'),
          isEmailNotConfirmed: false,
        };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const messageLower = error.message.toLowerCase();
        const errorCode = (error as { code?: string }).code;
        const isEmailNotConfirmed =
          errorCode === 'email_not_confirmed' ||
          messageLower.includes('email not confirmed');
        return { error, isEmailNotConfirmed };
      }

      return { error: null, isEmailNotConfirmed: false };
    },
    []
  );

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: null };
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
    }
    resetLoadedState();
    setIsRecoverySession(false);
    setProfile(null);
    setRole('member');
    setRoleLoading(false);
    setSession(null);
    setUser(null);
    return { error: null };
  }, [resetLoadedState]);

  const resetPassword = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: new Error('Sign-in is not available right now.') };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      return { error };
    },
    []
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: new Error('Sign-in is not available right now.') };
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (!error) {
        setIsRecoverySession(false);
      }

      return { error };
    },
    []
  );

  const updateProfile = useCallback(
    async (fullName: string): Promise<{ error: Error | null }> => {
      if (!supabase || !user) {
        return { error: new Error('You must be signed in to update your profile.') };
      }

      const trimmedName = fullName.trim();
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: trimmedName })
        .eq('id', user.id);

      if (error) {
        return { error: new Error(error.message) };
      }

      setProfile({ id: user.id, full_name: trimmedName });
      return { error: null };
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      role,
      isAdmin: role === 'admin',
      loading,
      roleLoading,
      isConfigured: isSupabaseConfigured,
      isRecoverySession,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
    }),
    [
      user,
      session,
      profile,
      role,
      loading,
      roleLoading,
      isRecoverySession,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
