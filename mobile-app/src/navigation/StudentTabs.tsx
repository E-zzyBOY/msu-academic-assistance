import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import StudentBrowseStack from './StudentBrowseStack';
import MyBookingsScreen from '../screens/student/MyBookingsScreen';
import StudentMapScreen from '../screens/student/MapScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { StudentTabParamList } from './types';

const Tab = createBottomTabNavigator<StudentTabParamList>();

export default function StudentTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Browse" component={StudentBrowseStack} />
      <Tab.Screen name="MyBookings" component={MyBookingsScreen} options={{ headerShown: true, title: 'My Bookings' }} />
      <Tab.Screen name="Map" component={StudentMapScreen} options={{ headerShown: true, title: 'Locations' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, title: 'Profile' }} />
    </Tab.Navigator>
  );
}
