import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RoadmapProvider, useRoadmap } from './context/RoadmapContext';
import { View, ActivityIndicator } from 'react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

// Screens
import SplashScreen from './main/screens/SplashScreen';
import SignIn from './main/auth/Sign-In';
import SignUp from './main/auth/Sign-Up';
import HomeScreen from './main/screens/HomeScreen';
import RoadmapScreen from './main/screens/RoadmapScreen';
import MentorScreen from './main/screens/MentorScreen';
import AssignmentScreen from './main/screens/AssignmentScreen';
import ProfileScreen from './main/screens/ProfileScreen';
import NotificationScreen from './main/screens/NotificationScreen';

// Onboarding
import Language from './main/onboardings/Language';
import Topic from './main/onboardings/Topic';
import SubTopic from './main/onboardings/SubTopic';
import Level from './main/onboardings/Level';
import Goal from './main/onboardings/Goal';
import Generate from './main/onboardings/Generate';



const Stack = createNativeStackNavigator();

function Navigation() {
  const { user, loading } = useAuth();
  const { generatedRoadmap, roadmapFetched } = useRoadmap();

  if (loading || (user && !roadmapFetched)) {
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
        initialRouteName={!user ? "Splash" : (!generatedRoadmap ? "Topic" : "Home")}
      >
        {!user ? (
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="SignIn" component={SignIn} />
            <Stack.Screen name="SignUp" component={SignUp} />
          </>
        ) : (
          <>
            {/* Authenticated Stack */}
            {generatedRoadmap ? (
              <>
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="Topic" component={Topic} />
              </>
            ) : (
              <>
                <Stack.Screen name="Topic" component={Topic} />
                <Stack.Screen name="Home" component={HomeScreen} />
              </>
            )}
            <Stack.Screen name="SubTopic" component={SubTopic} />
            <Stack.Screen name="Level" component={Level} />
            <Stack.Screen name="Goal" component={Goal} />
            <Stack.Screen name="Generate" component={Generate} />
            <Stack.Screen name="Language" component={Language} />
            <Stack.Screen name="Roadmap" component={RoadmapScreen} />
            <Stack.Screen name="Mentor" component={MentorScreen} />
            <Stack.Screen name="Tasks" component={AssignmentScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Notification" component={NotificationScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RoadmapProvider>
          <Navigation />
        </RoadmapProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}