import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getTutor } from '../../api/tutors';
import { createBooking } from '../../api/bookings';
import { StudentStackParamList } from '../../navigation/types';
import { TutorProfile } from '../../types';

type Props = NativeStackScreenProps<StudentStackParamList, 'BookSession'>;

export default function BookSessionScreen({ route, navigation }: Props) {
  const { tutorId, subjectId } = route.params;
  const [tutor, setTutor] = useState<TutorProfile | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | undefined>(subjectId);
  const [scheduledDate, setScheduledDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [notes, setNotes] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getTutor(tutorId).then(setTutor);
  }, [tutorId]);

  const onSubmit = async () => {
    if (!selectedSubjectId || !scheduledDate || !startTime || !endTime) {
      Alert.alert('Missing info', 'Please choose a subject, date, and time.');
      return;
    }
    const hasLocation = latitude.trim() !== '' && longitude.trim() !== '';
    if (hasLocation && (Number.isNaN(Number(latitude)) || Number.isNaN(Number(longitude)))) {
      Alert.alert('Invalid location', 'Latitude and longitude must be numbers.');
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({
        tutorId,
        subjectId: selectedSubjectId,
        scheduledDate,
        startTime,
        endTime,
        notes: notes || undefined,
        location: hasLocation ? { latitude: Number(latitude), longitude: Number(longitude), label: locationLabel || undefined } : undefined,
      });
      Alert.alert('Request sent', 'Your booking request was sent to the tutor.', [
        { text: 'OK', onPress: () => navigation.popToTop() },
      ]);
    } catch (err: any) {
      Alert.alert('Booking failed', err?.response?.data?.message ?? 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!tutor) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        Book {tutor.User?.firstName} {tutor.User?.lastName}
      </Text>

      <Text style={styles.label}>Subject</Text>
      <View style={styles.subjectRow}>
        {tutor.Subjects?.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={[styles.chip, selectedSubjectId === s.id && styles.chipActive]}
            onPress={() => setSelectedSubjectId(s.id)}
          >
            <Text style={[styles.chipText, selectedSubjectId === s.id && styles.chipTextActive]}>{s.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput style={styles.input} placeholder="2026-08-25" value={scheduledDate} onChangeText={setScheduledDate} />

      <Text style={styles.label}>Time</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, styles.flex1]} placeholder="Start (HH:mm)" value={startTime} onChangeText={setStartTime} />
        <TextInput style={[styles.input, styles.flex1]} placeholder="End (HH:mm)" value={endTime} onChangeText={setEndTime} />
      </View>

      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput style={[styles.input, styles.multiline]} placeholder="What do you need help with?" multiline value={notes} onChangeText={setNotes} />

      <Text style={styles.label}>Meeting point (optional — manual coordinates)</Text>
      <TextInput style={styles.input} placeholder="Label, e.g. CICS Library" value={locationLabel} onChangeText={setLocationLabel} />
      <View style={styles.row}>
        <TextInput style={[styles.input, styles.flex1]} placeholder="Latitude" keyboardType="numbers-and-punctuation" value={latitude} onChangeText={setLatitude} />
        <TextInput style={[styles.input, styles.flex1]} placeholder="Longitude" keyboardType="numbers-and-punctuation" value={longitude} onChangeText={setLongitude} />
      </View>

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send booking request</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  label: { fontWeight: '600', marginBottom: 6, marginTop: 12 },
  subjectRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12 },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 8 },
  flex1: { flex: 1 },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 24 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
