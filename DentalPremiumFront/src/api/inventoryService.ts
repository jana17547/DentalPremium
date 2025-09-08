// inventoryService.ts
import apiClient from "./apiClient";

import { InventoryDto } from '../models/InventoryDto';

export const getInventories = () => apiClient.get("/Inventories");

export const getInventoryById = (id: number) =>
  apiClient.get(`/Inventories/${id}`);

export const createInventory = (data : InventoryDto ) =>
  apiClient.post("/Inventories", data);

export const updateInventory = (id: number, data : InventoryDto ) =>
  apiClient.put(`/Inventories/${id}`, data);

export const deleteInventory = (id: number) =>
  apiClient.delete(`/Inventories/${id}`);
