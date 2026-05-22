import axios from "axios";
import { BASE_URL } from "./config";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to every request automatically
apiClient.interceptors.request.use(async (config) => {
  const AsyncStorage = (
    await import("@react-native-async-storage/async-storage")
  ).default;
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
