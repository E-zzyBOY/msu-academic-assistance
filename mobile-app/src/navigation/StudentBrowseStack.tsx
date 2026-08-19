import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BrowseTutorsScreen from '../screens/student/BrowseTutorsScreen';
import TutorDetailScreen from '../screens/student/TutorDetailScreen';
import BookSessionScreen from '../screens/student/BookSessionScreen';
import { StudentStackParamList } from './types';

const Stack = createNativeStackNavigator<StudentStackParamList>();

export default function StudentBrowseStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="BrowseTutors" component={BrowseTutorsScreen} options={{ title: 'Find a tutor' }} />
      <Stack.Screen name="TutorDetail" component={TutorDetailScreen} options={{ title: 'Tutor profile' }} />
      <Stack.Screen name="BookSession" component={BookSessionScreen} options={{ title: 'Book session' }} />
    </Stack.Navigator>
  );
}
