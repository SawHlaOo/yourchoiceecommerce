import { z } from "zod";

const image = z.string().trim().refine((value) => /^https?:\/\//i.test(value) || /^data:image\/(png|jpeg|webp);base64,/i.test(value), "Image must be a valid URL or uploaded image");
const slug = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const fields = {
  name: z.string().trim().min(1).max(120),
  slug,
  imageUrl: image,
  imageAlt: z.string().trim().min(1).max(240),
  caption: z.string().trim().max(300).optional(),
  category: z.string().trim().max(60).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(100000).optional(),
  productIds: z.array(z.number().int().positive()).max(30).optional(),
};

export const createHairstyleSchema = z.object(fields);
export const updateHairstyleSchema = z.object(fields).partial();
export const hairstyleQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  productType: z.string().trim().max(100).optional(),
  sort: z.enum(["featured", "newest", "az"]).optional(),
});
