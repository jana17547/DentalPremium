// patientsService.ts
import apiClient from "./apiClient";

import { PatientCreateDto } from "../models/PatientCreateDto";
import { PatientDto } from "../models/PatientDto";
import { PatientWithHistoryDto } from "../models/PatientWithHistoryDto";

export const getPatients = () => apiClient.get("/Patients");

export const getPatientById = (id: number) => apiClient.get(`/Patients/${id}`);

export const createPatient = (data: PatientCreateDto) =>
  apiClient.post("/Patients", data);

export const updatePatient = (id: number, data: PatientDto) =>
  apiClient.put(`/Patients/${id}`, data);

export const deletePatient = (id: number) =>
  apiClient.delete(`/Patients/${id}`);

export const updatePatientWithHistory = (
  id: number,
  data: PatientWithHistoryDto
) => apiClient.put(`/Patients/${id}`, data);
