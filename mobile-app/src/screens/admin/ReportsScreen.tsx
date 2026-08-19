import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { getTutorPerformance, TutorPerformance } from '../../api/admin';

export default function ReportsScreen() {
  const [rows, setRows] = useState<TutorPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getTutorPerformance()
        .then(setRows)
        .finally(() => setLoading(false));
    }, []),
  );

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
      data={rows}
      keyExtractor={(r) => String(r.tutorId)}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={styles.empty}>No tutors yet.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>
            {item.user.firstName} {item.user.lastName}
          </Text>
          <Text style={styles.meta}>Total sessions: {item.totalSessions}</Text>
          <Text style={styles.meta}>Completed: {item.completedSessions}</Text>
          <Text style={styles.meta}>Average rating: {item.averageRating ? item.averageRating.toFixed(1) : 'No feedback yet'}</Text>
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
  name: { fontWeight: '700', fontSize: 15 },
  meta: { color: '#555', marginTop: 2 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
});
