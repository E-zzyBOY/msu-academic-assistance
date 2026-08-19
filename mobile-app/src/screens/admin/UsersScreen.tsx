import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AdminUser, deleteUser, listUsers, setTutorStatus, setUserActive } from '../../api/admin';

type Filter = 'all' | 'student' | 'tutor' | 'admin';

export default function UsersScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (f: Filter) => {
    const data = await listUsers(f === 'all' ? undefined : f);
    setUsers(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(filter).finally(() => setLoading(false));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]),
  );

  const toggleActive = async (u: AdminUser) => {
    await setUserActive(u.id, !u.isActive);
    await load(filter);
  };

  const onDelete = (u: AdminUser) => {
    Alert.alert('Delete user', `Remove ${u.firstName} ${u.lastName}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteUser(u.id);
          await load(filter);
        },
      },
    ]);
  };

  const approveTutor = async (u: any) => {
    if (!u.Tutor) return;
    await setTutorStatus(u.Tutor.id, 'approved');
    await load(filter);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {(['all', 'student', 'tutor', 'admin'] as Filter[]).map((f) => (
          <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={users}
        keyExtractor={(u) => String(u.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>
              {item.firstName} {item.lastName} <Text style={styles.role}>({item.role})</Text>
            </Text>
            <Text style={styles.meta}>{item.email}</Text>
            <Text style={styles.meta}>{item.isActive ? 'Active' : 'Deactivated'}</Text>

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.actionButton} onPress={() => toggleActive(item)}>
                <Text style={styles.actionText}>{item.isActive ? 'Deactivate' : 'Activate'}</Text>
              </TouchableOpacity>
              {item.role === 'tutor' && (item as any).Tutor?.status !== 'approved' && (
                <TouchableOpacity style={styles.actionButton} onPress={() => approveTutor(item)}>
                  <Text style={styles.actionText}>Approve tutor</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={() => onDelete(item)}>
                <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  filterRow: { flexDirection: 'row', gap: 8, padding: 12 },
  chip: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { color: '#333', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },
  list: { padding: 12 },
  card: { borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 14, marginBottom: 10 },
  name: { fontWeight: '700', fontSize: 15 },
  role: { color: '#2563eb', fontWeight: '400' },
  meta: { color: '#555', marginTop: 2 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  actionButton: { borderWidth: 1, borderColor: '#2563eb', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
  actionText: { color: '#2563eb', fontWeight: '600', fontSize: 12 },
  deleteButton: { borderColor: '#b91c1c' },
  deleteText: { color: '#b91c1c' },
});
