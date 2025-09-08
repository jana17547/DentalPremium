// equipmentMaintenanceService.ts
import apiClient from "./apiClient";

import { EquipmentMaintenanceDto } from "../models/EquipmentMaintenanceDto";

export const getEquipmentMaintenances = () =>
  apiClient.get("/EquipmentMaintenance");

export const getEquipmentMaintenanceById = (id: number) =>
  apiClient.get(`/EquipmentMaintenance/${id}`);

export const createEquipmentMaintenance = (data: EquipmentMaintenanceDto) =>
  apiClient.post("/EquipmentMaintenance", data);

export const updateEquipmentMaintenance = (
  id: number,
  data: EquipmentMaintenanceDto
) => apiClient.put(`/EquipmentMaintenance/${id}`, data);

export const deleteEquipmentMaintenance = (id: number) =>
  apiClient.delete(`/EquipmentMaintenance/${id}`);
