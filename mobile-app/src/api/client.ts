import axios from 'axios';
import { API_BASE_URL } from '../config/constants';

export const apiClient = axios.create({ baseURL: API_BASE_URL });

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

apiClient.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});
