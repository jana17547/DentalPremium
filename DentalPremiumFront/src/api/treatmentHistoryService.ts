// treatmentHistoryService.ts
import apiClient from "./apiClient";

import { TreatmentHistoryDto } from "../models/TreatmentHistoryDto";

export const getTreatmentHistories = () => apiClient.get("/TreatmentHistory");

export const getTreatmentHistoryById = (id: number) =>
  apiClient.get(`/TreatmentHistory/${id}`);

export const getTreatmentHistoriesByPatientId = (patientId: number | string) =>
  apiClient.get(`/TreatmentHistory/patient/${patientId}`);

export const createTreatmentHistory = (data: TreatmentHistoryDto) =>
  apiClient.post("/TreatmentHistory", data);

export const updateTreatmentHistory = (id: number, data: TreatmentHistoryDto) =>
  apiClient.put(`/TreatmentHistory/${id}`, data);

export const deleteTreatmentHistory = (id: number) =>
  apiClient.delete(`/TreatmentHistory/${id}`);
