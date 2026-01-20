/**
 * App Navigator
 * Main navigation structure for the mobile app
 */

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '@contexts/AuthContext';

// Auth Screens
import { LoginScreen } from '@screens/LoginScreen';
import { RegisterScreen } from '@screens/RegisterScreen';

// Main Screens
import { QuizListScreen } from '@screens/QuizListScreen';
import { LeaderboardScreen } from '@screens/LeaderboardScreen';

// Placeholder screens - TODO: Implement these
const QuizDetailScreen = () => null;
const QuizTakingScreen = () => null;
const QuizResultScreen = () => null;
const ProfileScreen = () => null;

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home';

          if (route.name === 'Quizzes') {
            iconName = 'format-list-checkbox';
          } else if (route.name === 'Leaderboard') {
            iconName = 'trophy';
          } else if (route.name === 'Profile') {
            iconName = 'account';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1976d2',
        tabBarInactiveTintColor: 'gray',
      })}>
      <Tab.Screen
        name="Quizzes"
        component={QuizListScreen}
        options={{ headerTitle: 'Available Quizzes' }}
      />
      <Tab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{ headerTitle: 'Leaderboard' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerTitle: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // TODO: Add loading screen
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen
            name="QuizDetail"
            component={QuizDetailScreen}
            options={{ headerShown: true, title: 'Quiz Details' }}
          />
          <Stack.Screen
            name="QuizTaking"
            component={QuizTakingScreen}
            options={{ headerShown: true, title: 'Take Quiz' }}
          />
          <Stack.Screen
            name="QuizResult"
            component={QuizResultScreen}
            options={{ headerShown: true, title: 'Quiz Results' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ headerShown: true, title: 'Create Account' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};
