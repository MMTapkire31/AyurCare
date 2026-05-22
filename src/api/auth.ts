import { Platform } from "react-native";

export const BASE_URL =
  Platform.select({
    web: "http://127.0.0.1:8000/api",
    android: "http://10.0.2.2:8000/api",
    ios: "http://127.0.0.1:8000/api",
  }) || "http://127.0.0.1:8000/api";
