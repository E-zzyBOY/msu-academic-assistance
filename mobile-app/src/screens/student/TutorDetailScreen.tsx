import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getTutor, getTutorAvailability } from '../../api/tutors';
import { StudentStackParamList } from '../../navigation/types';
import { AvailabilitySlot, TutorProfile } from '../../types';

type Props = NativeStackScreenProps<StudentStackParamList, 'TutorDetail'>;

const DAY_LABEL: Record<string, string> = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
};

export default function TutorDetailScreen({ route, navigation }: Props) {
  const { tutorId } = route.params;
  const [tutor, setTutor] = useState<TutorProfile | null>(null);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTutor(tutorId), getTutorAvailability(tutorId)])
      .then(([t, a]) => {
        setTutor(t);
        setAvailability(a);
      })
      .finally(() => setLoading(false));
  }, [tutorId]);

  if (loading || !tutor) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.name}>
        {tutor.User?.firstName} {tutor.User?.lastName}
      </Text>
      <Text style={styles.bio}>{tutor.bio || 'No bio provided yet.'}</Text>
      <Text style={styles.subjects}>{tutor.Subjects?.map((s) => s.name).join(', ')}</Text>

      <Text style={styles.sectionTitle}>Weekly availability</Text>
      <FlatList
        data={availability}
        keyExtractor={(a) => String(a.id)}
        ListEmptyComponent={<Text style={styles.empty}>This tutor hasn't set availability yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.slot}>
            <Text style={styles.slotDay}>{DAY_LABEL[item.dayOfWeek]}</Text>
            <Text>
              {item.startTime.slice(0, 5)} – {item.endTime.slice(0, 5)}
            </Text>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('BookSession', { tutorId: tutor.id, subjectId: tutor.Subjects?.[0]?.id })}
      >
        <Text style={styles.buttonText}>Book a session</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  name: { fontSize: 22, fontWeight: '700' },
  bio: { color: '#555', marginTop: 8 },
  subjects: { color: '#2563eb', marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  slot: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  slotDay: { fontWeight: '600' },
  empty: { color: '#888' },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 24 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
