import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

const COLORS = {
  background: '#F5F7FF',
  primary: '#2351F5',
  primaryDark: '#1A3FD8',
  textDark: '#0D0F1A',
  textMuted: '#8A8FA8',
  textLight: '#B0B4C8',
  white: '#FFFFFF',
  inputBorder: '#DDE0EF',
  inputBorderFocus: '#2351F5',
  inputBg: '#FFFFFF',
  link: '#2351F5',
  dividerText: '#AAAABC',
  googleBorder: '#DDE0EF',
  legalText: '#AAAABC',
};

function GoogleIcon() {
  return (
    <View style={styles.googleIconWrapper}>
      <Text style={styles.googleIconText}>G</Text>
    </View>
  );
}

function LogoMark() {
  return (
    <View style={styles.logoMark}>
      <View style={styles.capBoard} />
      <View style={styles.capBrim} />
    </View>
  );
}

export default function SignUp({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);
  const [passFocus, setPassFocus] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const { signUp, signInWithGoogle } = useAuth();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(32)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 540,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 540,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSignUp = async () => {
    setPasswordError('');

    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const { error, data } = await signUp(email, password);
      
      if (error) {
        // CRITICAL: Handle user already exists with Alert box
        if (error.code === 'user_already_exists') {
          setLoading(false);
          Alert.alert(
            'Account Already Exists',
            'This email address is already registered. Please sign in to your account instead.',
            [
              {
                text: 'Cancel',
                onPress: () => {
                  // Keep user on sign-up screen
                },
                style: 'cancel'
              },
              {
                text: 'Go to Sign In',
                onPress: () => {
                  navigation?.navigate('SignIn');
                },
                style: 'default'
              }
            ]
          );
          return;
        }
        
        // Handle Clerk's pwned-password error with a helpful inline message
        if (error.code === 'form_password_pwned' || (error.message && error.message.toLowerCase().includes('breach'))) {
          setPasswordError(
            `This password was found in a data breach. Please choose a unique password you haven't used elsewhere.`
          );
        } else {
          // Log error for debugging but don't show alert to user for other errors
          console.log('[Sign-Up] Sign up error:', error.message);
        }
        setLoading(false);
        return;
      }

      // CRITICAL: Check if email verification is required
      if (data?.user && !data?.session) {
        // Email verification is required
        console.log('[Sign-Up] Email verification required');
        Alert.alert(
          'Verify Your Email',
          `We've sent a verification link to ${email}. Please check your email and click the link to activate your account.`,
          [
            {
              text: 'OK',
              onPress: () => {
                // Don't navigate yet - wait for user to verify email
                setEmail('');
                setPassword('');
              },
            },
          ]
        );
      } else if (data?.session?.user?.id) {
        // User is immediately signed in (email confirmation disabled)
        console.log('[Sign-Up] New user created and signed in:', data.session.user.id);
        // Navigation will be handled automatically by App.js when user state changes
      }
    } catch (err) {
      // Log error for debugging but don't show alert to user
      console.error('[Sign-Up] Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      // Log error for debugging but don't show alert to user
      console.error('[Sign-Up] Google sign-in error:', error);
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.card,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Logo */}
            <View style={styles.logoContainer}>
              <View style={styles.logoBox}>
                <LogoMark />
              </View>
            </View>

            {/* Heading */}
            <Text style={styles.heading}>Create your account</Text>
            <Text style={styles.subheading}>Start your learning journey today</Text>

            {/* Email Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email</Text>
              <View
                style={[
                  styles.inputWrapper,
                  emailFocus && styles.inputWrapperFocus,
                ]}
              >
                <TextInput
                  style={styles.input}
                  placeholder="name@example.com"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setEmailFocus(true)}
                  onBlur={() => setEmailFocus(false)}
                />
              </View>
            </View>

            {/* Password Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  passFocus && styles.inputWrapperFocus,
                  passwordError ? styles.inputWrapperError : null,
                ]}
              >
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Create a strong password"
                  placeholderTextColor={COLORS.textLight}
                  secureTextEntry={!showPass}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (passwordError) setPasswordError('');
                  }}
                  onFocus={() => setPassFocus(true)}
                  onBlur={() => setPassFocus(false)}
                />
                <TouchableOpacity
                  onPress={() => setShowPass(!showPass)}
                  style={styles.eyeBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <Text style={styles.errorText}>⚠️ {passwordError}</Text>
              ) : (
                <Text style={styles.hintText}>Use 8+ characters. Avoid common or reused passwords.</Text>
              )}
            </View>

            {/* Continue Button */}
            <TouchableOpacity
              style={[styles.continueBtn, loading && { opacity: 0.7 }]}
              activeOpacity={0.88}
              onPress={() => {handleSignUp()}}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.continueBtnText}>Continue</Text>
              )}
            </TouchableOpacity>


            {/* Divider 
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>
            */}

            {/* Google Button 
            <TouchableOpacity 
              style={[styles.googleBtn, loading && { opacity: 0.7 }]} 
              activeOpacity={0.85}
              onPress={handleGoogleSignIn}
              disabled={loading}
            >
              <GoogleIcon />
              <Text style={styles.googleBtnText}>Sign in with Google</Text>
            </TouchableOpacity>
            */}

            {/* Sign In Link */}
            <View style={styles.signinRow}>
              <Text style={styles.signinText}>Already have account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
                <Text style={styles.signinLink}>Sign in</Text>
              </TouchableOpacity>
            </View>

            {/* Legal */}
            <Text style={styles.legalText}>
              By clicking Continue, you agree to our{'\n'}
              <Text style={styles.legalLink}>Terms of Service</Text>
              <Text style={styles.legalText}> and </Text>
              <Text style={styles.legalLink}>Privacy Policy</Text>
              <Text style={styles.legalText}>.</Text>
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 28,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 20,
    elevation: 4,
  },

  // Logo
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#EEF1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoMark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  capBoard: {
    width: 24,
    height: 5,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    marginBottom: 3,
    transform: [{ rotate: '-8deg' }],
  },
  capBrim: {
    width: 28,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },

  // Headings
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  subheading: {
    fontSize: 14,
    fontWeight: '400',
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 28,
  },

  // Fields
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 7,
    letterSpacing: 0.1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.inputBorder,
    borderRadius: 10,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 14,
    height: 50,
  },
  inputWrapperFocus: {
    borderColor: COLORS.inputBorderFocus,
  },
  inputWrapperError: {
    borderColor: '#E53E3E',
  },
  errorText: {
    fontSize: 12,
    color: '#E53E3E',
    marginTop: 5,
    lineHeight: 17,
  },
  hintText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 5,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textDark,
    height: '100%',
  },
  eyeBtn: {
    paddingLeft: 8,
  },
  eyeIcon: {
    fontSize: 16,
  },

  // Continue
  continueBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.2,
  },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EAECF5',
  },
  dividerText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.dividerText,
    paddingHorizontal: 12,
  },

  // Google
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.googleBorder,
    borderRadius: 10,
    height: 50,
    gap: 10,
    backgroundColor: COLORS.white,
  },
  googleIconWrapper: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIconText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 16,
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
  },

  // Sign In row
  signinRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  signinText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  signinLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.link,
  },

  // Legal
  legalText: {
    fontSize: 12,
    color: COLORS.legalText,
    textAlign: 'center',
    lineHeight: 18,
  },
  legalLink: {
    fontSize: 12,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },
});