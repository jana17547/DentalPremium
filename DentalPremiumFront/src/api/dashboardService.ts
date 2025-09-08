// dashboardService.ts
import apiClient from "./apiClient";

export const getDashboardStats = () => apiClient.get("/Dashboard");
