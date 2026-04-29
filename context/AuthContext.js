import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth as useClerkAuth, useUser, useSignIn, useSignUp, useOAuth } from '@clerk/clerk-expo';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const { isLoaded: authLoaded, userId, sessionId, signOut: clerkSignOut } = useClerkAuth();
  const { isLoaded: userLoaded, user } = useUser();
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  // Google OAuth
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoaded && userLoaded) {
      setLoading(false);
    }
  }, [authLoaded, userLoaded]);

  const handleSignIn = async (email, password) => {
    if (!signInLoaded) return { error: { message: 'Sign in not loaded' } };

    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === 'complete') {
        await setSignInActive({ session: result.createdSessionId });
        return { data: result, error: null };
      } else {
        return { data: null, error: { message: `Sign in status: ${result.status}` } };
      }
    } catch (err) {
      console.error('Clerk Sign In Error:', err);
      return { data: null, error: err };
    }
  };

  const handleSignUp = async (email, password) => {
    if (!signUpLoaded) return { error: { message: 'Sign up not loaded' } };

    try {
      const result = await signUp.create({
        emailAddress: email,
        password,
      });

      if (result.status === 'complete') {
        await setSignUpActive({ session: result.createdSessionId });
        return { data: result, error: null };
      } else {
        return { data: result, error: null, needsVerification: true };
      }
    } catch (err) {
      console.error('Clerk Sign Up Error:', err);
      return { data: null, error: err };
    }
  };

  const signInWithGoogle = useCallback(async () => {
    try {
      const { createdSessionId, signIn, signUp, setActive } = await startOAuthFlow({
        redirectUrl: Linking.createURL('/dashboard', { scheme: 'myapp' }),
      });

      if (createdSessionId) {
        setActive({ session: createdSessionId });
      } else {
        // Use signIn or signUp for next steps such as MFA
      }
    } catch (err) {
      console.error('OAuth error', err);
      throw err;
    }
  }, [startOAuthFlow]);

  const value = {
    session: sessionId,
    user: user,
    loading: loading || !authLoaded || !userLoaded,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: clerkSignOut,
    signInWithGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};


