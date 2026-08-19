import Constants from 'expo-constants';

// Android emulator: 10.0.2.2 maps to the host machine's localhost.
// Physical device on the same Wi-Fi: replace with your machine's LAN IP, e.g. http://192.168.1.23:4000/api.
// iOS simulator: http://localhost:4000/api works directly.
export const API_BASE_URL: string = (Constants.expoConfig?.extra?.apiUrl as string) ?? 'http://10.0.2.2:4000/api';
