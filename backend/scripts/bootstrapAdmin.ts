import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";

export async function bootstrapAdmin() {
  const name = process.env.ADMIN_NAME?.trim() || "Admin";
  const username = process.env.ADMIN_USERNAME?.trim().replace(/^@/, "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!username) {
    return { bootstrapped: false, reason: "ADMIN_USERNAME is not configured" };
  }
  if (!password?.trim()) {
    return { bootstrapped: false, reason: "ADMIN_PASSWORD is not configured" };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await prisma.user.findFirst({
    where: { username: { equals: username, mode: "insensitive" } },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { name, username, password: passwordHash, role: "ADMIN" },
    });
  } else {
    await prisma.user.create({
      data: { name, username, password: passwordHash, role: "ADMIN" },
    });
  }

  console.log(`Admin account ready: ${username}`);
  return { bootstrapped: true, username };
}

if (process.argv[1]?.includes("bootstrapAdmin.ts")) {
  bootstrapAdmin()
    .then((result) => {
      if (!result.bootstrapped) {
        console.error(`Admin bootstrap not completed: ${result.reason}`);
        process.exitCode = 1;
      }
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}