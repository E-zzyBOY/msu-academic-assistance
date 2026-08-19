import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { addMyAvailability, deleteMyAvailability, listMyAvailability } from '../../api/tutors';
import { AvailabilitySlot, DayOfWeek } from '../../types';

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function AvailabilityScreen() {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState<DayOfWeek>('monday');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const data = await listMyAvailability();
    setSlots(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().finally(() => setLoading(false));
    }, [load]),
  );

  const onAdd = async () => {
    if (!startTime || !endTime) {
      Alert.alert('Missing info', 'Enter a start and end time.');
      return;
    }
    setSubmitting(true);
    try {
      await addMyAvailability({ dayOfWeek: day, startTime, endTime });
      setStartTime('');
      setEndTime('');
      await load();
    } catch (err: any) {
      Alert.alert('Could not add slot', err?.response?.data?.message ?? 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (id: number) => {
    await deleteMyAvailability(id);
    await load();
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
      <Text style={styles.sectionTitle}>Add availability</Text>
      <FlatList
        horizontal
        data={DAYS}
        keyExtractor={(d) => d}
        showsHorizontalScrollIndicator={false}
        style={styles.dayList}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.chip, day === item && styles.chipActive]} onPress={() => setDay(item)}>
            <Text style={[styles.chipText, day === item && styles.chipTextActive]}>{item.slice(0, 3)}</Text>
          </TouchableOpacity>
        )}
      />
      <View style={styles.row}>
        <TextInput style={[styles.input, styles.flex1]} placeholder="Start HH:mm" value={startTime} onChangeText={setStartTime} />
        <TextInput style={[styles.input, styles.flex1]} placeholder="End HH:mm" value={endTime} onChangeText={setEndTime} />
      </View>
      <TouchableOpacity style={styles.button} onPress={onAdd} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Add slot</Text>}
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, styles.mt]}>Your slots</Text>
      <FlatList
        data={slots}
        keyExtractor={(s) => String(s.id)}
        ListEmptyComponent={<Text style={styles.empty}>No availability set yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.slotRow}>
            <Text style={styles.slotText}>
              {item.dayOfWeek.slice(0, 3).toUpperCase()} · {item.startTime.slice(0, 5)}–{item.endTime.slice(0, 5)}
            </Text>
            <TouchableOpacity onPress={() => onDelete(item.id)}>
              <Text style={styles.remove}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  mt: { marginTop: 20 },
  dayList: { flexGrow: 0, marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: 8 },
  flex1: { flex: 1 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12 },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: '600' },
  slotRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 10 },
  slotText: { fontWeight: '600' },
  remove: { color: '#b91c1c' },
  empty: { color: '#888' },
});
