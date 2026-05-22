import { Platform } from 'react-native';

export const BASE_URL = Platform.select({
  web: 'http://127.0.0.1:8000/api',
  android: 'https://abc123.ngrok.io/api',  // ← ngrok URL for phone
  ios: 'https://abc123.ngrok.io/api',
}) || 'http://127.0.0.1:8000/api';
