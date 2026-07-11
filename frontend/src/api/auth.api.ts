import { apiClient } from "./client";
import { User } from "../types";

export async function loginRequest(email: string, password: string) {
  const res = await apiClient.post<{ data: { token: string; user: User } }>(
    "/auth/login",
    { email, password }
  );
  return res.data.data;
}
