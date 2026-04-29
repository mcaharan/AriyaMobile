import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, TouchableOpacity, Text } from 'react-native';

import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import ChildrenScreen from '../screens/ChildrenScreen';
import ChildProfileScreen from '../screens/ChildProfileScreen';
import EmergencyScreen from '../screens/EmergencyScreen';
import MedicationScreen from '../screens/MedicationScreen';
import MandatoryTasksScreen from '../screens/MandatoryTasksScreen';
import TeamTrainingScreen from '../screens/TeamTrainingScreen';
import TeamTrainingDetailScreen from '../screens/TeamTrainingDetailScreen';

const Stack = createNativeStackNavigator();

function LogoutButton() {
  const { logout } = useAuth();
  return (
    <TouchableOpacity onPress={logout} style={{ marginRight: 4, padding: 4 }}>
      <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Logout</Text>
    </TouchableOpacity>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#4f46e5' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerBackTitleVisible: false,
        }}
      >
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen
              name="Children"
              component={ChildrenScreen}
              options={{ title: 'Ariya', headerRight: () => <LogoutButton /> }}
            />
            <Stack.Screen
              name="ChildProfile"
              component={ChildProfileScreen}
              options={({ route }) => ({ title: route.params?.child?.name ?? 'Profile' })}
            />
            <Stack.Screen name="Emergency" component={EmergencyScreen} options={{ title: 'Emergency' }} />
            <Stack.Screen name="Medication" component={MedicationScreen} options={{ title: 'Medication' }} />
            <Stack.Screen name="MandatoryTasks" component={MandatoryTasksScreen} options={{ title: 'Mandatory Tasks' }} />
            <Stack.Screen name="TeamTraining" component={TeamTrainingScreen} options={{ title: 'Team Training' }} />
            <Stack.Screen
              name="TeamTrainingDetail"
              component={TeamTrainingDetailScreen}
              options={({ route }) => ({ title: route.params?.teamItem?.title ?? 'Training' })}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
