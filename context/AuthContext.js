import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

// AppState listener to handle automatic token refresh
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

const AuthContext = createContext({});

/**
 * CRITICAL: Clear all stored session and profile data
 * This prevents old session tokens or cached profile data from persisting
 * across sign-out, sign-up, or user switches.
 */
async function clearAllAuthData() {
  try {
    // Clear all SecureStore profile and auth data
    const allKeys = await SecureStore.getAllKeysAsync?.() || [];
    for (const key of allKeys) {
      if (key.includes('_profile_') || key.includes('auth_') || key.includes('token')) {
        await SecureStore.deleteItemAsync(key);
      }
    }
    // Clear AsyncStorage as well
    await AsyncStorage.clear();
  } catch (err) {
    console.error('[clearAllAuthData] Error clearing auth data:', err);
  }
}

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previousUserId, setPreviousUserId] = useState(null);

  // Global Profile State
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [profileImageB64, setProfileImageB64] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setPreviousUserId(session?.user?.id ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const newUserId = session?.user?.id ?? null;
      
      // CRITICAL: If user has changed (sign out → sign in, or new signup)
      // AND there was a previous user, clear their cached data
      if (previousUserId && newUserId !== previousUserId) {
        console.log(`[AuthContext] User switched from ${previousUserId} to ${newUserId}. Clearing old session data.`);
        await clearAllAuthData();
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      setPreviousUserId(newUserId);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Load profile from SecureStore when user changes
  // CRITICAL: This useEffect ensures profile data is isolated per user
  useEffect(() => {
    let isMounted = true;

    if (!user?.id) {
      // CRITICAL: When user is null (logged out), clear all profile data immediately
      if (isMounted) {
        setDisplayName('');
        setBio('');
        setProfileImageB64(null);
        setProfileLoaded(true);
      }
      return;
    }

    (async () => {
      try {
        // CRITICAL: Load profile data specific to this user only
        const [storedName, storedBio, storedImage] = await Promise.all([
          SecureStore.getItemAsync(`${user.id}_profile_display_name`),
          SecureStore.getItemAsync(`${user.id}_profile_bio`),
          SecureStore.getItemAsync(`${user.id}_profile_image_b64`),
        ]);
        if (isMounted) {
          setDisplayName(storedName || '');
          setBio(storedBio || '');
          setProfileImageB64(storedImage || null);
          console.log(`[AuthContext] Loaded profile for user ${user.id}`);
        }
      } catch (err) {
        console.error('Failed to load profile from SecureStore:', err);
        // On error, clear profile to prevent stale data
        if (isMounted) {
          setDisplayName('');
          setBio('');
          setProfileImageB64(null);
        }
      } finally {
        if (isMounted) setProfileLoaded(true);
      }
    })();
    return () => { isMounted = false; };
  }, [user?.id]);

  const updateProfile = useCallback(({ name, bio: newBio, imageUri }) => {
    if (name !== undefined) setDisplayName(name);
    if (newBio !== undefined) setBio(newBio);
    if (imageUri?.base64) {
      setProfileImageB64(imageUri.base64);
    } else if (imageUri === null) {
      setProfileImageB64(null);
    }
  }, []);

  const handleSignIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { data: null, error: { message: error.message } };
      }
      
      // Verify we got a valid session with correct user
      if (data?.session?.user?.id) {
        console.log(`[AuthContext] Sign in successful for user ${data.session.user.id}`);
      }
      
      return { data, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message || 'An unexpected error occurred.' } };
    }
  };

  /**
   * CRITICAL: Sign up implementation with proper session management
   * 
   * Issues fixed:
   * 1. Clear old session before attempting new signup
   * 2. Force wait for Supabase to update auth state
   * 3. Verify new user session is established
   * 4. Clear any cached data from previous user
   */
  const handleSignUp = async (email, password) => {
    try {
      // CRITICAL FIX #1: Clear all old session data BEFORE signup
      console.log('[AuthContext] handleSignUp: Clearing old session data...');
      await clearAllAuthData();
      
      // CRITICAL FIX #2: Ensure old session is signed out
      await supabase.auth.signOut({ scope: 'local' });
      
      // Give Supabase a moment to process logout
      await new Promise(resolve => setTimeout(resolve, 100));

      // CRITICAL FIX #3: Now attempt signup with clean state
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error('[AuthContext] Sign up error:', error);
        
        // CRITICAL: Detect duplicate email error and mark it specifically
        let errorCode = 'signup_error';
        let userMessage = error.message;
        
        // Check for various Supabase error patterns for duplicate email
        if (error.message?.toLowerCase().includes('already exists') || 
            error.message?.toLowerCase().includes('already registered') ||
            error.message?.toLowerCase().includes('user already') ||
            error.code === 'user_already_exists') {
          errorCode = 'user_already_exists';
          userMessage = `An account with this email address already exists. Please sign in instead.`;
        }
        
        return { data: null, error: { message: userMessage, code: errorCode } };
      }

      // CRITICAL FIX #4: Verify we have the correct new user ID
      const newUserId = data?.user?.id;
      if (!newUserId) {
        console.warn('[AuthContext] Sign up returned no user ID');
        return { data: null, error: { message: 'Sign up successful but no user ID returned' } };
      }
      
      console.log(`[AuthContext] Sign up successful for NEW user ${newUserId}`);
      
      // CRITICAL FIX #5: Update previous user ID to prevent accidental data cleanup
      setPreviousUserId(newUserId);
      
      return { data, error: null };
    } catch (err) {
      console.error('[AuthContext] Sign up exception:', err);
      return { data: null, error: { message: err.message || 'An unexpected error occurred.' } };
    }
  };

  const handleSignOut = async () => {
    try {
      // Clear all auth data BEFORE signing out
      await clearAllAuthData();
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
        return;
      }
      
      // Clear local state
      setDisplayName('');
      setBio('');
      setProfileImageB64(null);
      setPreviousUserId(null);
      
      console.log('[AuthContext] Sign out successful and all data cleared');
    } catch (err) {
      console.error('[AuthContext] Error during sign out:', err);
    }
  };

  const signInWithGoogle = useCallback(async () => {
    try {
      // Create a deep link using our scheme
      const redirectUrl = Linking.createURL('/dashboard', { scheme: 'roadmapfinder' });
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        throw error;
      }
      
      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
        
        if (result.type === 'success' && result.url) {
          const params = Linking.parse(result.url);
          // Supabase handles the session via deep link URL tokens automatically or we need to extract them
          // Usually auto-handled if deep links are configured right, but to be safe:
          if (params.queryParams?.access_token || params.fragment) {
            // Fragment usually holds access_token for Implicit grant
            const urlWithSession = result.url.replace('#', '?');
            const { error: sessionError } = await supabase.auth.getSessionFromUrl({ url: urlWithSession });
            if (sessionError) {
              throw sessionError;
            }
          }
        }
      }
    } catch (err) {
      console.error('OAuth error', err);
      throw err;
    }
  }, []);

  const value = {
    session: session,
    user: user,
    loading: loading || !profileLoaded,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    signInWithGoogle,
    profile: {
      displayName,
      bio,
      profileImageB64,
    },
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
