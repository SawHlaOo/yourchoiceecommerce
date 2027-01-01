import bcrypt from "bcrypt";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { usersRepository } from "../repositories/usersRepository.js";

const verifyAdminPassword = async (password: string, hash: string) => {
  if (hash.startsWith("$argon2id$")) {
    return await argon2.verify(hash, password);
  }

  return await bcrypt.compare(password, hash);
};

const publicUser = (user: {
  id: number;
  name: string;
  username: string;
  email: string | null;
  bio: string | null;
  avatar: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: user.id,
  name: user.name,
  username: user.username,
  email: user.email,
  bio: user.bio,
  avatar: user.avatar,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const usersService = {
  async verify(id: number) {
    const user = await usersRepository.findById(id);
    if (!user) {
      return null;
    }

    return publicUser(user);
  },

  async login(input: { username: string }) {
    const user = await usersRepository.findByUsername(input.username);

    if (!user || user.role !== "USER") {
      return null;
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
    return {
      user: publicUser(user),
      token,
    };
  },

  async adminLogin(input: { username: string; password: string }) {
    const user = await usersRepository.findByUsername(input.username);
    if (!user || user.role !== "ADMIN" || !user.password) {
      return null;
    }

    if (!(await verifyAdminPassword(input.password, user.password))) {
      return null;
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
    return {
      user: publicUser(user),
      token,
    };
  },

  async register(input: {
    name: string;
    username: string;
    role: "USER";
  }) {
    const existing = await usersRepository.findByUsername(input.username);
    if (existing) {
      return null;
    }

    const user = await usersRepository.create({
      name: input.name,
      username: input.username,
      role: input.role,
    });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
    return {
      user: publicUser(user),
      token,
    };
  },

  async listRegisteredUsers() {
    return await usersRepository.findRegisteredUsers();
  },

  async deleteUser(id: number) {
    const existing = await usersRepository.findById(id);
    if (!existing) {
      return false;
    }

    await usersRepository.deleteById(id);
    return true;
  },
};
