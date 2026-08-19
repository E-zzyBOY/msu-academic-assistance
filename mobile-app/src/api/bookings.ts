import { apiClient } from './client';
import { Booking, BookingStatus } from '../types';

export interface CreateBookingPayload {
  tutorId: number;
  subjectId: number;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  notes?: string;
  location?: { latitude: number; longitude: number; label?: string };
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const { data } = await apiClient.post<Booking>('/bookings', payload);
  return data;
}

export async function listMyBookingsAsStudent(): Promise<Booking[]> {
  const { data } = await apiClient.get<Booking[]>('/bookings/mine');
  return data;
}

export async function listMyBookingsAsTutor(): Promise<Booking[]> {
  const { data } = await apiClient.get<Booking[]>('/bookings/tutor');
  return data;
}

export async function updateBookingStatus(id: number, status: BookingStatus): Promise<Booking> {
  const { data } = await apiClient.patch<Booking>(`/bookings/${id}/status`, { status });
  return data;
}

export async function rescheduleBooking(
  id: number,
  input: { scheduledDate: string; startTime: string; endTime: string },
): Promise<Booking> {
  const { data } = await apiClient.patch<Booking>(`/bookings/${id}/reschedule`, input);
  return data;
}

export async function submitFeedback(id: number, input: { rating: number; comment?: string }) {
  const { data } = await apiClient.post(`/bookings/${id}/feedback`, input);
  return data;
}
