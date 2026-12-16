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
import { clearAvatarCache, getAvatarUrl } from '../lib/avatar';

export type UserRole = 'member' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_path: string | null;
  updated_at?: string | null;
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
  avatarUrl: string | null;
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
  refreshProfile: () => Promise<void>;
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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>('member');
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [roleLoading, setRoleLoading] = useState<boolean>(isSupabaseConfigured);
  const [isRecoverySession, setIsRecoverySession] = useState<boolean>(false);

  const loadedUserIdRef = useRef<string | null>(null);
  const profileLoadedRef = useRef<boolean>(false);
  const roleLoadedRef = useRef<boolean>(false);
  const inflightUserIdRef = useRef<string | null>(null);
  const profilesHasUpdatedAtRef = useRef<boolean>(true);
  const activeUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeUserIdRef.current = user?.id ?? null;
  }, [user]);

  const resetLoadedState = useCallback(() => {
    loadedUserIdRef.current = null;
    profileLoadedRef.current = false;
    roleLoadedRef.current = false;
    inflightUserIdRef.current = null;
  }, []);

  const fetchUserProfile = useCallback(
    async (activeUser: User): Promise<UserProfile> => {
      const fallbackName = getMetadataFullName(activeUser);
      const client = supabase;
      if (!client) {
        return {
          id: activeUser.id,
          full_name: fallbackName,
          avatar_path: null,
          updated_at: null,
        };
      }

      try {
        if (profilesHasUpdatedAtRef.current) {
          const { data, error } = await client
            .from('profiles')
            .select('id, full_name, avatar_path, updated_at')
            .eq('id', activeUser.id)
            .maybeSingle();

          if (!error) {
            if (!data) {
              return {
                id: activeUser.id,
                full_name: fallbackName,
                avatar_path: null,
                updated_at: null,
              };
            }
            return {
              id: data.id,
              full_name:
                typeof data.full_name === 'string' ? data.full_name : fallbackName,
              avatar_path:
                typeof data.avatar_path === 'string' && data.avatar_path
                  ? data.avatar_path
                  : null,
              updated_at:
                typeof data.updated_at === 'string' ? data.updated_at : null,
            };
          }

          const msg = error.message?.toLowerCase() ?? '';
          if (
            msg.includes('updated_at') ||
            error.code === '42703' ||
            error.code === 'PGRST204'
          ) {
            profilesHasUpdatedAtRef.current = false;
          } else {
            return {
              id: activeUser.id,
              full_name: fallbackName,
              avatar_path: null,
              updated_at: null,
            };
          }
        }

        const { data, error } = await client
          .from('profiles')
          .select('id, full_name, avatar_path')
          .eq('id', activeUser.id)
          .maybeSingle();

        if (error || !data) {
          return {
            id: activeUser.id,
            full_name: fallbackName,
            avatar_path: null,
            updated_at: null,
          };
        }

        return {
          id: data.id,
          full_name:
            typeof data.full_name === 'string' ? data.full_name : fallbackName,
          avatar_path:
            typeof data.avatar_path === 'string' && data.avatar_path
              ? data.avatar_path
              : null,
          updated_at: null,
        };
      } catch {
        return {
          id: activeUser.id,
          full_name: fallbackName,
          avatar_path: null,
          updated_at: null,
        };
      }
    },
    []
  );

  const loadProfileAndRole = useCallback(
    async (activeUser: User | null) => {
      if (!activeUser || !supabase) {
        resetLoadedState();
        setProfile(null);
        setAvatarUrl(null);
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

      const profilePromise = fetchUserProfile(activeUser);

      const client = supabase;
      const rolePromise = (async (): Promise<UserRole> => {
        try {
          const { data, error } = await client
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
    [fetchUserProfile, resetLoadedState]
  );

  useEffect(() => {
    const avatarPath = profile?.avatar_path ?? null;
    const updatedAt = profile?.updated_at ?? null;

    if (!user || !avatarPath) {
      setAvatarUrl(null);
      return;
    }

    let cancelled = false;
    void getAvatarUrl(avatarPath, updatedAt).then((resolved) => {
      if (!cancelled) {
        setAvatarUrl(resolved);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user, profile?.avatar_path, profile?.updated_at]);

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
    clearAvatarCache();
    resetLoadedState();
    setIsRecoverySession(false);
    setProfile(null);
    setAvatarUrl(null);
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

      setProfile((prev) => ({
        id: user.id,
        full_name: trimmedName,
        avatar_path: prev?.avatar_path ?? null,
        updated_at: prev?.updated_at ?? null,
      }));
      return { error: null };
    },
    [user]
  );

  const refreshProfile = useCallback(async (): Promise<void> => {
    if (!supabase || !user) {
      setProfile(null);
      setAvatarUrl(null);
      return;
    }

    const targetUserId = user.id;
    const latestProfile = await fetchUserProfile(user);
    if (activeUserIdRef.current !== targetUserId) {
      return;
    }

    loadedUserIdRef.current = targetUserId;
    profileLoadedRef.current = true;
    setProfile(latestProfile);

    if (latestProfile.avatar_path) {
      const nextUrl = await getAvatarUrl(
        latestProfile.avatar_path,
        latestProfile.updated_at
      );
      if (activeUserIdRef.current === targetUserId) {
        setAvatarUrl(nextUrl);
      }
    } else {
      setAvatarUrl(null);
    }
  }, [fetchUserProfile, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      avatarUrl,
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
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      avatarUrl,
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
      refreshProfile,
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
