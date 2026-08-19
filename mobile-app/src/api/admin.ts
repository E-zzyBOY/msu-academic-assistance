import { apiClient } from './client';
import { AuthUser } from '../types';

export interface AdminUser extends AuthUser {
  isActive: boolean;
  createdAt: string;
}

export interface ReportSummary {
  usersByRole: { role: string; count: string }[];
  bookingsByStatus: { status: string; count: string }[];
}

export interface TutorPerformance {
  tutorId: number;
  user: AuthUser;
  totalSessions: number;
  completedSessions: number;
  averageRating: number | null;
}

export async function listUsers(role?: string): Promise<AdminUser[]> {
  const { data } = await apiClient.get<AdminUser[]>('/admin/users', { params: role ? { role } : undefined });
  return data;
}

export async function setUserActive(id: number, isActive: boolean): Promise<AdminUser> {
  const { data } = await apiClient.patch<AdminUser>(`/admin/users/${id}/status`, { isActive });
  return data;
}

export async function deleteUser(id: number): Promise<void> {
  await apiClient.delete(`/admin/users/${id}`);
}

export async function setTutorStatus(tutorId: number, status: 'pending' | 'approved' | 'rejected') {
  const { data } = await apiClient.patch(`/admin/tutors/${tutorId}/status`, { status });
  return data;
}

export async function getReportSummary(): Promise<ReportSummary> {
  const { data } = await apiClient.get<ReportSummary>('/admin/reports/summary');
  return data;
}

export async function getTutorPerformance(): Promise<TutorPerformance[]> {
  const { data } = await apiClient.get<TutorPerformance[]>('/admin/reports/tutor-performance');
  return data;
}
