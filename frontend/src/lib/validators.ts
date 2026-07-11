import { z } from "zod";

export const createLinkFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150, "Title is too long"),
  originalUrl: z.string().trim().url("Enter a valid URL, e.g. https://example.com"),
  customAlias: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{3,32}$/, "3-32 characters: letters, numbers, - or _")
    .optional()
    .or(z.literal("")),
  expiresAt: z.string().optional().or(z.literal("")),
});

export type CreateLinkFormValues = z.infer<typeof createLinkFormSchema>;

export const editLinkFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150, "Title is too long"),
  originalUrl: z.string().trim().url("Enter a valid URL, e.g. https://example.com"),
  expiresAt: z.string().optional().or(z.literal("")),
});

export type EditLinkFormValues = z.infer<typeof editLinkFormSchema>;

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
