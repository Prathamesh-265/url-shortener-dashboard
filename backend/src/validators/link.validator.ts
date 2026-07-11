import { z } from "zod";

const aliasRegex = /^[a-zA-Z0-9_-]{3,32}$/;

export const createLinkSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1, "Title is required").max(150),
    originalUrl: z.string().trim().url("Must be a valid URL").max(2048),
    customAlias: z
      .string()
      .trim()
      .regex(aliasRegex, "Alias must be 3-32 characters: letters, numbers, - or _")
      .optional()
      .or(z.literal("")),
    expiresAt: z.coerce.date().optional().nullable(),
  }),
});

export const updateLinkSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(150).optional(),
    originalUrl: z.string().trim().url().max(2048).optional(),
    expiresAt: z.coerce.date().optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});

export const listLinksQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.enum(["all", "active", "disabled", "expired"]).default("all"),
  }),
});
