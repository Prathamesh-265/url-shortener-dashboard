export interface Link {
  id: string;
  title: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  isCustomAlias: boolean;
  isActive: boolean;
  expiresAt: string | null;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  totalLinks: number;
  totalClicks: number;
  activeLinks: number;
  expiredLinks: number;
}

export interface DailyClick {
  date: string;
  count: number;
}

export interface NamedCount {
  name: string;
  count: number;
}

export interface LinkAnalytics {
  link: {
    id: string;
    title: string;
    shortCode: string;
    originalUrl: string;
  };
  totalClicks: number;
  dailyClicks: DailyClick[];
  topReferrers: NamedCount[];
  browserDistribution: NamedCount[];
  deviceDistribution: NamedCount[];
  countryDistribution: NamedCount[];
}

export type LinkStatusFilter = "all" | "active" | "disabled" | "expired";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error: { message: string; details?: unknown } | null;
  meta: PaginationMeta | null;
}
