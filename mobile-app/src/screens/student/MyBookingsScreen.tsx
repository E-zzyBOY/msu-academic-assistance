import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { listMyBookingsAsStudent, rescheduleBooking, submitFeedback, updateBookingStatus } from '../../api/bookings';
import { Booking } from '../../types';

const STATUS_COLOR: Record<string, string> = {
  pending: '#b45309',
  approved: '#15803d',
  declined: '#b91c1c',
  completed: '#1d4ed8',
  cancelled: '#6b7280',
};

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reschedulingId, setReschedulingId] = useState<number | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [ratingDraft, setRatingDraft] = useState<Record<number, number>>({});

  const load = useCallback(async () => {
    const data = await listMyBookingsAsStudent();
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

  const cancelBooking = async (id: number) => {
    try {
      await updateBookingStatus(id, 'cancelled');
      await load();
    } catch (err: any) {
      Alert.alert('Could not cancel', err?.response?.data?.message ?? 'Please try again.');
    }
  };

  const submitReschedule = async (id: number) => {
    if (!newDate || !newStart || !newEnd) {
      Alert.alert('Missing info', 'Fill in date, start, and end time.');
      return;
    }
    try {
      await rescheduleBooking(id, { scheduledDate: newDate, startTime: newStart, endTime: newEnd });
      setReschedulingId(null);
      setNewDate('');
      setNewStart('');
      setNewEnd('');
      await load();
    } catch (err: any) {
      Alert.alert('Could not reschedule', err?.response?.data?.message ?? 'Please try again.');
    }
  };

  const sendFeedback = async (id: number) => {
    const rating = ratingDraft[id] ?? 5;
    try {
      await submitFeedback(id, { rating });
      await load();
    } catch (err: any) {
      Alert.alert('Could not submit feedback', err?.response?.data?.message ?? 'Please try again.');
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
      ListEmptyComponent={<Text style={styles.empty}>No bookings yet — browse tutors to book a session.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.tutorName}>
              {item.Tutor?.User?.firstName} {item.Tutor?.User?.lastName}
            </Text>
            <Text style={[styles.status, { color: STATUS_COLOR[item.status] }]}>{item.status.toUpperCase()}</Text>
          </View>
          <Text style={styles.meta}>{item.Subject?.name}</Text>
          <Text style={styles.meta}>
            {item.scheduledDate} • {item.startTime.slice(0, 5)}–{item.endTime.slice(0, 5)}
          </Text>

          {(item.status === 'pending' || item.status === 'approved') && (
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.actionButton} onPress={() => setReschedulingId(reschedulingId === item.id ? null : item.id)}>
                <Text style={styles.actionText}>Reschedule</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={() => cancelBooking(item.id)}>
                <Text style={[styles.actionText, styles.cancelText]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          {reschedulingId === item.id && (
            <View style={styles.rescheduleBox}>
              <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={newDate} onChangeText={setNewDate} />
              <View style={styles.row}>
                <TextInput style={[styles.input, styles.flex1]} placeholder="Start HH:mm" value={newStart} onChangeText={setNewStart} />
                <TextInput style={[styles.input, styles.flex1]} placeholder="End HH:mm" value={newEnd} onChangeText={setNewEnd} />
              </View>
              <TouchableOpacity style={styles.actionButton} onPress={() => submitReschedule(item.id)}>
                <Text style={styles.actionText}>Confirm new time</Text>
              </TouchableOpacity>
            </View>
          )}

          {item.status === 'completed' && !item.feedback && (
            <View style={styles.rescheduleBox}>
              <Text style={styles.meta}>Rate this session:</Text>
              <View style={styles.row}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <TouchableOpacity key={n} onPress={() => setRatingDraft((prev) => ({ ...prev, [item.id]: n }))}>
                    <Text style={styles.star}>{n <= (ratingDraft[item.id] ?? 5) ? '★' : '☆'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={styles.actionButton} onPress={() => sendFeedback(item.id)}>
                <Text style={styles.actionText}>Submit feedback</Text>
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
  tutorName: { fontWeight: '700', fontSize: 16 },
  status: { fontWeight: '700', fontSize: 12 },
  meta: { color: '#555', marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionButton: { borderWidth: 1, borderColor: '#2563eb', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, marginTop: 8 },
  actionText: { color: '#2563eb', fontWeight: '600' },
  cancelButton: { borderColor: '#b91c1c' },
  cancelText: { color: '#b91c1c' },
  rescheduleBox: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#f1f1f1', paddingTop: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8 },
  flex1: { flex: 1 },
  star: { fontSize: 24, color: '#f59e0b', marginRight: 4 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
});
