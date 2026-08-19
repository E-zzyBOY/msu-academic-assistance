import React from 'react';
import { listMyBookingsAsTutor } from '../../api/bookings';
import BookingLocationsMap from '../shared/BookingLocationsMap';

export default function TutorMapScreen() {
  return (
    <BookingLocationsMap
      fetchBookings={listMyBookingsAsTutor}
      emptyLabel="No student locations submitted yet."
      markerTitle={(b) => (b.Student?.User ? `${b.Student.User.firstName} ${b.Student.User.lastName}` : 'Student request')}
    />
  );
}
