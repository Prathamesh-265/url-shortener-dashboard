import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Must be a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  }),
});
