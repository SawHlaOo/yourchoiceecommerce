import { z } from "zod";

const usernamePattern = /^[A-Za-z0-9._-]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\p{L}\p{N}\s])(?!.*\p{Cc})[\s\S]{8,128}$/u;

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(30),
  password: z.string().min(1).max(128),
});

export const registrationSchema = z.object({
  name: z.string().trim().min(1),
  username: z.string().trim().min(3).max(30).regex(usernamePattern, "Username may only contain letters, numbers, periods, underscores, and hyphens"),
  email: z.string().trim().max(254).email(),
  password: z.string().min(8).max(128).regex(passwordPattern, "Password must include uppercase and lowercase letters, a number, and a symbol, with no control characters"),
  bio: z.string().trim().optional(),
  role: z.literal("USER").default("USER"),
});
