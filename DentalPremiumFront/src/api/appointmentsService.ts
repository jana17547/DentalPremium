// api/appointmentsService.ts
import apiClient from "./apiClient";
import {
  AppointmentDto,
  AppointmentCreateRequest,
  PatientDto,
} from "../models/AppointmentDto";

// Dobavljanje svih termina
export const getAppointments = async (): Promise<AppointmentDto[]> => {
  const response = await apiClient.get("/Appointments");
  return response.data;
};

// Dobavljanje pacijenata
// api/appointmentsService.ts
export const getPatients = async (): Promise<PatientDto[]> => {
  const response = await apiClient.get("/Patients");
  return response.data;
};

// Dobavljanje termina po ID-u
export const getAppointmentById = async (
  id: number
): Promise<AppointmentDto> => {
  const response = await apiClient.get(`/Appointments/${id}`);
  return response.data;
};

// Kreiranje novog termina (payload tipa AppointmentCreateRequest)
export const createAppointment = async (
  data: AppointmentCreateRequest
): Promise<AppointmentDto> => {
  const response = await apiClient.post("/Appointments", data);
  return response.data;
};

// Ažuriranje postojećeg termina
export const updateAppointment = async (
  id: number,
  data: AppointmentDto
): Promise<AppointmentDto> => {
  const response = await apiClient.put(`/Appointments/${id}`, data);
  return response.data;
};

// Brisanje termina
export const deleteAppointment = async (id: number): Promise<void> => {
  await apiClient.delete(`/Appointments/${id}`);
};
