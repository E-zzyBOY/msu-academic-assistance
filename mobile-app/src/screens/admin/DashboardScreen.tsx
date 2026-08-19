import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getReportSummary, ReportSummary } from '../../api/admin';
import { useAuth } from '../../context/AuthContext';

export default function DashboardScreen() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getReportSummary()
        .then(setSummary)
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
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome, {user?.firstName}</Text>

      <Text style={styles.sectionTitle}>Users by role</Text>
      <View style={styles.grid}>
        {summary?.usersByRole.map((row) => (
          <View key={row.role} style={styles.statCard}>
            <Text style={styles.statValue}>{row.count}</Text>
            <Text style={styles.statLabel}>{row.role}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Bookings by status</Text>
      <View style={styles.grid}>
        {summary?.bookingsByStatus.map((row) => (
          <View key={row.status} style={styles.statCard}>
            <Text style={styles.statValue}>{row.count}</Text>
            <Text style={styles.statLabel}>{row.status}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 14, minWidth: 90, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', color: '#2563eb' },
  statLabel: { color: '#555', textTransform: 'capitalize', marginTop: 2 },
});
