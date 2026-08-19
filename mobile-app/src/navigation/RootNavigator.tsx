import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { usePushNotifications } from '../hooks/usePushNotifications';
import AuthStack from './AuthStack';
import StudentTabs from './StudentTabs';
import TutorTabs from './TutorTabs';
import AdminTabs from './AdminTabs';

export default function RootNavigator() {
  const { user, isLoading } = useAuth();
  usePushNotifications(!!user);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!user) return <AuthStack />;
  if (user.role === 'tutor') return <TutorTabs />;
  if (user.role === 'admin') return <AdminTabs />;
  return <StudentTabs />;
}
