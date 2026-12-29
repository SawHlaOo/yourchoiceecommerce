import { Prisma } from "../lib/prisma.js";
import { hairstylesRepository } from "../repositories/hairstylesRepository.js";

type Input = { name?: string; slug?: string; imageUrl?: string; imageAlt?: string; caption?: string; category?: string; tags?: string[]; isPublished?: boolean; isFeatured?: boolean; sortOrder?: number; productIds?: number[] };
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100) || "hairstyle";
async function uniqueSlug(value: string, currentId?: number) { const base = slugify(value); let candidate = base; let suffix = 1; while (true) { const found = await hairstylesRepository.findSlug(candidate); if (!found || found.id === currentId) return candidate; candidate = `${base}-${suffix++}`; } }
async function connections(productIds: number[] | undefined, forUpdate = false) {
  if (productIds === undefined) return undefined;
  const ids = [...new Set(productIds)];
  if (await hairstylesRepository.activeProductCount(ids) !== ids.length) {
    throw Object.assign(new Error("One or more selected products are unavailable"), { status: 400 });
  }
  const create = ids.map((productId, sortOrder) => ({ productId, sortOrder }));
  if (forUpdate) return { deleteMany: {}, create };
  return create.length ? { create } : undefined;
}
function response(record: any) { return { ...record, products: (record.products ?? []).filter((entry: any) => entry.product.isActive && entry.product.stock > 0).map((entry: any) => ({ ...entry.product, productType: entry.product.categories?.[0] || entry.product.name })) }; }

export const hairstylesService = {
  async listPublic(filters: { search?: string; category?: string; productType?: string; sort?: string }) { return (await hairstylesRepository.listPublic(filters)).map(response); },
  async listAdmin() { return (await hairstylesRepository.listAdmin()).map((record) => ({ ...record, products: record.products.map((entry) => entry.product), productIds: record.products.map((entry) => entry.productId) })); },
  async create(input: Input) { const linked = await connections(input.productIds); const slug = await uniqueSlug(input.slug || input.name || "hairstyle"); return response(await hairstylesRepository.create({ name: input.name!, slug, imageUrl: input.imageUrl!, imageAlt: input.imageAlt!, caption: input.caption, category: input.category, tags: input.tags ?? [], isPublished: input.isPublished ?? false, isFeatured: input.isFeatured ?? false, sortOrder: input.sortOrder ?? 0, ...(linked ? { products: linked } : {}) })); },
  async update(id: number, input: Input) { const found = await hairstylesRepository.find(id); if (!found) throw Object.assign(new Error("Hairstyle not found"), { status: 404 }); const { productIds, ...fields } = input; const linked = await connections(productIds, true); const slug = input.slug !== undefined || input.name !== undefined ? await uniqueSlug(input.slug || input.name || found.name, id) : undefined; return response(await hairstylesRepository.update(id, { ...fields, ...(slug ? { slug } : {}), ...(linked ? { products: linked } : {}) } as Prisma.HairstyleUpdateInput)); },
  delete: (id: number) => hairstylesRepository.delete(id),
};
