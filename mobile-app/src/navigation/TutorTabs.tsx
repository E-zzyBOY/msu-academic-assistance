import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AvailabilityScreen from '../screens/tutor/AvailabilityScreen';
import TutorBookingsScreen from '../screens/tutor/TutorBookingsScreen';
import TutorMapScreen from '../screens/tutor/MapScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { TutorTabParamList } from './types';

const Tab = createBottomTabNavigator<TutorTabParamList & { Map: undefined }>();

export default function TutorTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Bookings" component={TutorBookingsScreen} />
      <Tab.Screen name="Availability" component={AvailabilityScreen} />
      <Tab.Screen name="Map" component={TutorMapScreen} options={{ title: 'Student locations' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
