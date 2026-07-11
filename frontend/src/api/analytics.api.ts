import { apiClient } from "./client";
import { LinkAnalytics } from "../types";

export async function getLinkAnalytics(linkId: string) {
  const res = await apiClient.get<{ data: LinkAnalytics }>(`/links/${linkId}/analytics`);
  return res.data.data;
}
