import React from 'react';
import { listMyBookingsAsStudent } from '../../api/bookings';
import BookingLocationsMap from '../shared/BookingLocationsMap';

export default function StudentMapScreen() {
  return (
    <BookingLocationsMap
      fetchBookings={listMyBookingsAsStudent}
      emptyLabel="You haven't shared a location on any booking yet."
      markerTitle={(b) => b.Tutor?.User ? `Session with ${b.Tutor.User.firstName}` : 'Tutoring session'}
    />
  );
}
