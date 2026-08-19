import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Booking } from '../../types';

interface Props {
  fetchBookings: () => Promise<Booking[]>;
  emptyLabel: string;
  markerTitle: (booking: Booking) => string;
}

// Read-only point map: plots manually provided booking-request locations.
// No routing or distance calculation, per the project's GIS scope.
export default function BookingLocationsMap({ fetchBookings, emptyLabel, markerTitle }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings()
      .then(setBookings)
      .finally(() => setLoading(false));
  }, [fetchBookings]);

  const points = bookings.filter((b) => b.Location);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!points.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>{emptyLabel}</Text>
      </View>
    );
  }

  const first = points[0].Location!;

  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: first.latitude,
        longitude: first.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
    >
      {points.map((b) => (
        <Marker
          key={b.id}
          coordinate={{ latitude: b.Location!.latitude, longitude: b.Location!.longitude }}
          title={markerTitle(b)}
          description={b.Location!.label ?? `${b.scheduledDate} ${b.startTime.slice(0, 5)}`}
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  empty: { color: '#888', textAlign: 'center' },
});
