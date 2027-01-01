import { z } from "zod";

const telegramUsernamePattern = /^@?[A-Za-z0-9_]{5,32}$/;

export const loginSchema = z.object({
  username: z.string().trim().max(33).transform((value) => value.replace(/^@/, "").toLowerCase()).pipe(z.string().min(1).max(32)),
});

export const adminLoginSchema = loginSchema.extend({
  password: z.string().min(1).max(72),
});

export const registrationSchema = z.object({
  name: z.string().trim().min(1),
  username: z.string().trim().regex(telegramUsernamePattern, "Enter a valid Telegram username (5-32 letters, numbers, or underscores)").transform((value) => value.replace(/^@/, "").toLowerCase()),
  role: z.literal("USER").default("USER"),
});
