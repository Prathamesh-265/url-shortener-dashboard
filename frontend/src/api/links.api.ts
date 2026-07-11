import { apiClient } from "./client";
import { Link, LinkStatusFilter, PaginationMeta } from "../types";

export interface ListLinksParams {
  search?: string;
  page?: number;
  limit?: number;
  status?: LinkStatusFilter;
}

export interface CreateLinkPayload {
  title: string;
  originalUrl: string;
  customAlias?: string;
  expiresAt?: string | null;
}

export interface UpdateLinkPayload {
  title?: string;
  originalUrl?: string;
  expiresAt?: string | null;
  isActive?: boolean;
}

export async function listLinks(params: ListLinksParams) {
  const res = await apiClient.get<{ data: Link[]; meta: PaginationMeta }>("/links", {
    params,
  });
  return { items: res.data.data, meta: res.data.meta };
}

export async function getLink(id: string) {
  const res = await apiClient.get<{ data: Link }>(`/links/${id}`);
  return res.data.data;
}

export async function createLink(payload: CreateLinkPayload) {
  const res = await apiClient.post<{ data: Link }>("/links", payload);
  return res.data.data;
}

export async function updateLink(id: string, payload: UpdateLinkPayload) {
  const res = await apiClient.patch<{ data: Link }>(`/links/${id}`, payload);
  return res.data.data;
}

export async function deleteLink(id: string) {
  await apiClient.delete(`/links/${id}`);
}
