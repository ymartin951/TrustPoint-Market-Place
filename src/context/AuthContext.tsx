import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { supabase } from '../lib/supabase';
import { normalizeGhanaPhone } from '../lib/phoneUtils';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('[AUTH] Initializing auth session...');

      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.error('[AUTH] Session error:', sessionError.message);
          setLoading(false);
          return;
        }

        if (session?.user) {
          console.log('[AUTH] Session found. User ID:', session.user.id);

          let { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          if (userError) {
            console.error('[AUTH] Error loading user profile:', userError.message);
          }

          if (!userData && session.user) {
            console.log('[AUTH] Profile missing on session init. Creating profile...');

            const { data: newUser, error: insertError } = await supabase
              .from('users')
              .insert([{
                id: session.user.id,
                email: session.user.email!,
                full_name: session.user.email!.split('@')[0],
                phone: null,
              }])
              .select()
              .single();

            if (!insertError && newUser) {
              userData = newUser;
              console.log('[AUTH] Profile created on session init');
            } else {
              console.error('[AUTH] Failed to create profile on session init:', insertError?.message);
            }
          }

          if (userData) {
            console.log('[AUTH] User profile loaded on init:', { id: userData.id, email: userData.email });
            setUser(userData);
          }
        } else {
          console.log('[AUTH] No active session found');
        }
      } catch (error: any) {
        console.error('[AUTH] Initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[AUTH] Auth state changed:', event);

      (async () => {
        try {
          if (session?.user) {
            console.log('[AUTH] User authenticated. User ID:', session.user.id);

            let { data: userData, error: userError } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle();

            if (userError) {
              console.error('[AUTH] Error loading user profile:', userError.message);
            }

            if (!userData && session.user) {
              console.log('[AUTH] Profile missing on auth change. Creating profile...');

              const { data: newUser, error: insertError } = await supabase
                .from('users')
                .insert([{
                  id: session.user.id,
                  email: session.user.email!,
                  full_name: session.user.email!.split('@')[0],
                  phone: null,
                }])
                .select()
                .single();

              if (!insertError && newUser) {
                userData = newUser;
                console.log('[AUTH] Profile created on auth change');
              } else {
                console.error('[AUTH] Failed to create profile on auth change:', insertError?.message);
              }
            }

            if (userData) {
              console.log('[AUTH] User profile set:', { id: userData.id, email: userData.email });
              setUser(userData);
            }
          } else {
            console.log('[AUTH] User signed out');
            setUser(null);
          }
        } catch (error: any) {
          console.error('[AUTH] Auth state change error:', error);
        } finally {
          setLoading(false);
        }
      })();
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    console.log('[AUTH] Attempting login for:', email);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) {
      console.error('[AUTH] Login failed:', error.message);
      throw error;
    }

    if (!data.session) {
      console.error('[AUTH] No session returned after login');
      throw new Error('No session returned. Please try again.');
    }

    console.log('[AUTH] Login successful. User ID:', data.user.id);

    if (data.user) {
      let { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (userError) {
        console.error('[AUTH] Error fetching user profile:', userError.message);
        throw userError;
      }

      if (!userData) {
        console.log('[AUTH] Profile not found. Creating profile for user:', data.user.id);

        const { data: newUser, error: insertError } = await supabase
          .from('users')
          .insert([{
            id: data.user.id,
            email: data.user.email!,
            full_name: data.user.email!.split('@')[0],
            phone: null,
          }])
          .select()
          .single();

        if (insertError) {
          console.error('[AUTH] Failed to create profile:', insertError.message);
          throw new Error('Failed to create user profile. Please contact support.');
        }

        userData = newUser;
        console.log('[AUTH] Profile created successfully:', userData);
      }

      if (userData) {
        console.log('[AUTH] User profile loaded:', { id: userData.id, email: userData.email, name: userData.full_name });
        setUser(userData);
      }
    }
  };

  const register = async (email: string, password: string, fullName: string, phone?: string) => {
    console.log('[AUTH] Attempting registration for:', email);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
    });

    if (authError) {
      console.error('[AUTH] Registration failed:', authError.message);
      throw authError;
    }

    if (!authData.user) {
      console.error('[AUTH] No user returned after registration');
      throw new Error('Registration failed. Please try again.');
    }

    console.log('[AUTH] Auth user created. User ID:', authData.user.id);

    let normalizedPhone: string | null = null;
    if (phone) {
      normalizedPhone = normalizeGhanaPhone(phone) || phone;
    }

    const { data: newUser, error: userError } = await supabase
      .from('users')
      .insert([{
        id: authData.user.id,
        email: authData.user.email!,
        full_name: fullName,
        phone: normalizedPhone,
      }])
      .select()
      .single();

    if (userError) {
      console.error('[AUTH] Failed to create user profile:', userError.message);
      throw new Error('Failed to create user profile. Please try again.');
    }

    console.log('[AUTH] User profile created:', { id: newUser.id, email: newUser.email, name: newUser.full_name });

    if (authData.session && newUser) {
      setUser(newUser);
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  const refreshUser = async () => {
    if (!user?.id) return;

    console.log('[AUTH] Refreshing user profile...');

    try {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (userError) {
        console.error('[AUTH] Error refreshing user profile:', userError.message);
        return;
      }

      if (userData) {
        console.log('[AUTH] User profile refreshed:', { id: userData.id, seller_status: userData.seller_verification_status });
        setUser(userData);
      }
    } catch (error: any) {
      console.error('[AUTH] Refresh user error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
