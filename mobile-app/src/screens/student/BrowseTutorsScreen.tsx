import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { listSubjects, listTutors } from '../../api/tutors';
import { StudentStackParamList } from '../../navigation/types';
import { Subject, TutorProfile } from '../../types';

type Props = NativeStackScreenProps<StudentStackParamList, 'BrowseTutors'>;

export default function BrowseTutorsScreen({ navigation }: Props) {
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (subjectId?: number) => {
    const [tutorList, subjectList] = await Promise.all([listTutors(subjectId), subjects.length ? Promise.resolve(subjects) : listSubjects()]);
    setTutors(tutorList);
    if (!subjects.length) setSubjects(subjectList);
  }, [subjects]);

  useEffect(() => {
    load(selectedSubject).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubject]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load(selectedSubject);
    setRefreshing(false);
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
      <FlatList
        horizontal
        data={subjects}
        keyExtractor={(s) => String(s.id)}
        style={styles.subjectList}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chip, selectedSubject === item.id && styles.chipActive]}
            onPress={() => setSelectedSubject(selectedSubject === item.id ? undefined : item.id)}
          >
            <Text style={[styles.chipText, selectedSubject === item.id && styles.chipTextActive]}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={tutors}
        keyExtractor={(t) => String(t.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No approved tutors yet.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('TutorDetail', { tutorId: item.id })}>
            <Text style={styles.name}>
              {item.User?.firstName} {item.User?.lastName}
            </Text>
            <Text style={styles.bio} numberOfLines={2}>
              {item.bio || 'No bio provided yet.'}
            </Text>
            <Text style={styles.subjects}>{item.Subjects?.map((s) => s.name).join(', ')}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  subjectList: { flexGrow: 0, paddingVertical: 10, paddingHorizontal: 12 },
  chip: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },
  list: { padding: 12 },
  card: { borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 14, marginBottom: 10 },
  name: { fontSize: 16, fontWeight: '700' },
  bio: { color: '#555', marginTop: 4 },
  subjects: { color: '#2563eb', marginTop: 6, fontSize: 12 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
});
