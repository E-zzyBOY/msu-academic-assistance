import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { listMyNotifications, markNotificationRead } from '../../api/notifications';
import { AppNotification } from '../../types';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useFocusEffect(
    useCallback(() => {
      listMyNotifications().then(setNotifications).catch(() => {});
    }, []),
  );

  const onLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  const onOpenNotification = async (n: AppNotification) => {
    if (!n.isRead) {
      await markNotificationRead(n.id);
      setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item)));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={styles.meta}>{user?.email}</Text>
        <Text style={styles.role}>{user?.role.toUpperCase()}</Text>
      </View>

      <Text style={styles.sectionTitle}>Notifications</Text>
      <FlatList
        data={notifications}
        keyExtractor={(n) => String(n.id)}
        ListEmptyComponent={<Text style={styles.empty}>No notifications yet.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.notif, !item.isRead && styles.notifUnread]} onPress={() => onOpenNotification(item)}>
            <Text style={styles.notifTitle}>{item.title}</Text>
            <Text style={styles.notifBody}>{item.body}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  header: { marginBottom: 20 },
  name: { fontSize: 20, fontWeight: '700' },
  meta: { color: '#555', marginTop: 4 },
  role: { color: '#2563eb', fontWeight: '600', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  notif: { borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 12, marginBottom: 8 },
  notifUnread: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  notifTitle: { fontWeight: '700' },
  notifBody: { color: '#555', marginTop: 2 },
  empty: { color: '#888' },
  logoutButton: { borderWidth: 1, borderColor: '#b91c1c', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 16 },
  logoutText: { color: '#b91c1c', fontWeight: '700' },
});
