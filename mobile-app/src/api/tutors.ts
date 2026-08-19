import { apiClient } from './client';
import { AvailabilitySlot, DayOfWeek, Subject, TutorProfile } from '../types';

export async function listTutors(subjectId?: number): Promise<TutorProfile[]> {
  const { data } = await apiClient.get<TutorProfile[]>('/tutors', { params: subjectId ? { subjectId } : undefined });
  return data;
}

export async function getTutor(id: number): Promise<TutorProfile> {
  const { data } = await apiClient.get<TutorProfile>(`/tutors/${id}`);
  return data;
}

export async function getTutorAvailability(id: number): Promise<AvailabilitySlot[]> {
  const { data } = await apiClient.get<AvailabilitySlot[]>(`/tutors/${id}/availability`);
  return data;
}

export async function listSubjects(): Promise<Subject[]> {
  const { data } = await apiClient.get<Subject[]>('/tutors/subjects');
  return data;
}

export async function listMyAvailability(): Promise<AvailabilitySlot[]> {
  const { data } = await apiClient.get<AvailabilitySlot[]>('/tutors/me/availability');
  return data;
}

export async function addMyAvailability(input: { dayOfWeek: DayOfWeek; startTime: string; endTime: string }) {
  const { data } = await apiClient.post<AvailabilitySlot>('/tutors/me/availability', input);
  return data;
}

export async function deleteMyAvailability(id: number): Promise<void> {
  await apiClient.delete(`/tutors/me/availability/${id}`);
}

export async function updateMyTutorProfile(input: { bio?: string; subjectIds?: number[] }): Promise<TutorProfile> {
  const { data } = await apiClient.patch<TutorProfile>('/tutors/me', input);
  return data;
}
