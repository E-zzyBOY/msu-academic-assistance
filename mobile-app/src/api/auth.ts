import { apiClient } from './client';
import { AuthUser, UserRole } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  role: UserRole extends 'admin' ? never : UserRole;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  studentNumber?: string;
  program?: string;
  yearLevel?: number;
  bio?: string;
}

interface AuthResponse {
  token: string;
  user: AuthUser;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>('/auth/me');
  return data;
}
