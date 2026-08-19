export type UserRole = 'student' | 'tutor' | 'admin';

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface Subject {
  id: number;
  name: string;
}

export interface TutorProfile {
  id: number;
  userId: number;
  bio: string | null;
  status: 'pending' | 'approved' | 'rejected';
  User?: AuthUser;
  Subjects?: Subject[];
}

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface AvailabilitySlot {
  id: number;
  tutorId: number;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export type BookingStatus = 'pending' | 'approved' | 'declined' | 'completed' | 'cancelled';

export interface BookingLocation {
  id: number;
  latitude: number;
  longitude: number;
  label: string | null;
}

export interface Booking {
  id: number;
  studentId: number;
  tutorId: number;
  subjectId: number;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes: string | null;
  Student?: { id: number; User?: AuthUser };
  Tutor?: { id: number; User?: AuthUser };
  Subject?: Subject;
  Location?: BookingLocation | null;
  feedback?: { id: number; rating: number; comment: string | null } | null;
}

export interface AppNotification {
  id: number;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}
