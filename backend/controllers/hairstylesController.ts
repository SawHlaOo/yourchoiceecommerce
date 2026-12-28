import type { RequestHandler } from "express";
import { createHairstyleSchema, hairstyleQuerySchema, updateHairstyleSchema } from "../lib/dtos_hairstyles.js";
import { hairstylesService } from "../services/hairstylesService.js";
const id = (value: string) => Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
export const hairstylesController = {
  list: (async (_req, res) => res.json({ success: true, data: await hairstylesService.listPublic(res.locals.validatedQuery ?? {}) })) as RequestHandler,
  listAdmin: (async (_req, res) => res.json({ success: true, data: await hairstylesService.listAdmin() })) as RequestHandler,
  create: (async (req, res) => res.status(201).json({ success: true, data: await hairstylesService.create(req.body) })) as RequestHandler,
  update: (async (req, res) => { const value = id(String(req.params.id)); if (!value) return res.status(400).json({ success: false, error: "Invalid hairstyle id" }); return res.json({ success: true, data: await hairstylesService.update(value, req.body) }); }) as RequestHandler,
  delete: (async (req, res) => { const value = id(String(req.params.id)); if (!value) return res.status(400).json({ success: false, error: "Invalid hairstyle id" }); await hairstylesService.delete(value); return res.status(204).send(); }) as RequestHandler,
  schemas: { createHairstyleSchema, updateHairstyleSchema, hairstyleQuerySchema },
};
