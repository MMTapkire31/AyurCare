import apiClient from "./client";

export const getAppointments = () => apiClient.get("/appointments/");
export const createAppointment = (data: object) =>
  apiClient.post("/appointments/", data);
export const getTherapies = () => apiClient.get("/therapies/");
