import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import { ClerkProvider, ClerkLoaded } from '@clerk/clerk-expo';
import { tokenCache } from './lib/tokenCache';

// Screens
import SplashScreen from './main/screens/SplashScreen';
import SignIn from './main/auth/Sign-In';
import SignUp from './main/auth/Sign-Up';
import HomeScreen from './main/screens/HomeScreen';
import RoadmapScreen from './main/screens/RoadmapScreen';
import MentorScreen from './main/screens/MentorScreen';
import AssignmentScreen from './main/screens/AssignmentScreen';
import ProfileScreen from './main/screens/ProfileScreen';
import PricingScreen from './main/screens/PricingScreen';
import NotificationScreen from './main/screens/NotificationScreen';

// Onboarding
import Language from './main/onboardings/Language';
import Topic from './main/onboardings/Topic';
import Level from './main/onboardings/Level';
import Commitment from './main/onboardings/Commitment';
import Goal from './main/onboardings/Goal';
import Generate from './main/onboardings/Generate';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error(
    'Missing Publishable Key. Please set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env',
  );
}

const Stack = createNativeStackNavigator();

function Navigation() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2351F5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="SignIn" component={SignIn} />
            <Stack.Screen name="SignUp" component={SignUp} />
          </>
        ) : (
          <>
            {/* Main App Tabs (Flat Stack Navigation) */}
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ animation: 'fade', gestureEnabled: false }}
            />
            {/* Onboarding Flow - accessible if needed or if user is new */}
            <Stack.Screen
              name="Language"
              component={Language}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="Topic"
              component={Topic}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="Level"
              component={Level}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="Commitment"
              component={Commitment}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="Goal"
              component={Goal}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="Generate"
              component={Generate}
              options={{ animation: 'fade', gestureEnabled: false }}
            />
            
            <Stack.Screen
              name="Roadmap"
              component={RoadmapScreen}
              options={{ animation: 'none', gestureEnabled: false }}
            />
            <Stack.Screen
              name="Mentor"
              component={MentorScreen}
              options={{ animation: 'none', gestureEnabled: false }}
            />
            <Stack.Screen
              name="Tasks"
              component={AssignmentScreen}
              options={{ animation: 'none', gestureEnabled: false }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ animation: 'none', gestureEnabled: false }}
            />

            {/* Other Screens */}
            <Stack.Screen
              name="Pricing"
              component={PricingScreen}
              options={{ animation: 'none', gestureEnabled: false }}
            />
            <Stack.Screen
              name="Notification"
              component={NotificationScreen}
              options={{ animation: 'none', gestureEnabled: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ClerkLoaded>
        <AuthProvider>
          <Navigation />
        </AuthProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}