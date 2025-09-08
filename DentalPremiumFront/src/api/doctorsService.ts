// doctorsService.ts
import apiClient from "./apiClient";

import { DoctorDto } from '../models/DoctorDto';

export const getDoctors = () => apiClient.get("/Doctors");

export const getDoctorById = (id: number) => apiClient.get(`/Doctors/${id}`);

export const createDoctor = (data : DoctorDto ) =>
  apiClient.post("/Doctors", data);

export const updateDoctor = (id: number, data : DoctorDto ) =>
  apiClient.put(`/Doctors/${id}`, data);

export const deleteDoctor = (id: number) => apiClient.delete(`/Doctors/${id}`);
