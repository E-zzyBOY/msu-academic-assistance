import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { listMyBookingsAsTutor, updateBookingStatus } from '../../api/bookings';
import { Booking, BookingStatus } from '../../types';

const STATUS_COLOR: Record<string, string> = {
  pending: '#b45309',
  approved: '#15803d',
  declined: '#b91c1c',
  completed: '#1d4ed8',
  cancelled: '#6b7280',
};

export default function TutorBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listMyBookingsAsTutor();
    setBookings(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().finally(() => setLoading(false));
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const setStatus = async (id: number, status: BookingStatus) => {
    try {
      await updateBookingStatus(id, status);
      await load();
    } catch (err: any) {
      Alert.alert('Could not update booking', err?.response?.data?.message ?? 'Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={bookings}
      keyExtractor={(b) => String(b.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={styles.empty}>No booking requests yet.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.studentName}>
              {item.Student?.User?.firstName} {item.Student?.User?.lastName}
            </Text>
            <Text style={[styles.status, { color: STATUS_COLOR[item.status] }]}>{item.status.toUpperCase()}</Text>
          </View>
          <Text style={styles.meta}>{item.Subject?.name}</Text>
          <Text style={styles.meta}>
            {item.scheduledDate} • {item.startTime.slice(0, 5)}–{item.endTime.slice(0, 5)}
          </Text>
          {!!item.notes && <Text style={styles.notes}>"{item.notes}"</Text>}

          {item.status === 'pending' && (
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.actionButton} onPress={() => setStatus(item.id, 'approved')}>
                <Text style={styles.actionText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.declineButton]} onPress={() => setStatus(item.id, 'declined')}>
                <Text style={[styles.actionText, styles.declineText]}>Decline</Text>
              </TouchableOpacity>
            </View>
          )}

          {item.status === 'approved' && (
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.actionButton} onPress={() => setStatus(item.id, 'completed')}>
                <Text style={styles.actionText}>Mark completed</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.declineButton]} onPress={() => setStatus(item.id, 'cancelled')}>
                <Text style={[styles.actionText, styles.declineText]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 12 },
  card: { borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 14, marginBottom: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  studentName: { fontWeight: '700', fontSize: 16 },
  status: { fontWeight: '700', fontSize: 12 },
  meta: { color: '#555', marginTop: 4 },
  notes: { color: '#333', marginTop: 6, fontStyle: 'italic' },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionButton: { borderWidth: 1, borderColor: '#2563eb', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12 },
  actionText: { color: '#2563eb', fontWeight: '600' },
  declineButton: { borderColor: '#b91c1c' },
  declineText: { color: '#b91c1c' },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
});
