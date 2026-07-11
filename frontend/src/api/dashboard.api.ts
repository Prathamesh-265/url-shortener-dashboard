import { apiClient } from "./client";
import { DashboardStats } from "../types";

export async function getDashboardStats() {
  const res = await apiClient.get<{ data: DashboardStats }>("/dashboard/stats");
  return res.data.data;
}
