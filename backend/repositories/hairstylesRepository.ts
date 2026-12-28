import { Prisma, prisma } from "../lib/prisma.js";

const productSelect = { id: true, name: true, slug: true, categories: true, thumbnail: true, isActive: true, stock: true } satisfies Prisma.ProductCardSelect;
const include = { products: { orderBy: { sortOrder: "asc" as const }, include: { product: { select: productSelect } } } } satisfies Prisma.HairstyleInclude;

export const hairstylesRepository = {
  listPublic(filters: { search?: string; category?: string; productType?: string; sort?: string }) {
    const search = filters.search?.trim();
    return prisma.hairstyle.findMany({
      where: { isPublished: true, ...(filters.category ? { category: filters.category } : {}), ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { caption: { contains: search, mode: "insensitive" } }, { tags: { has: search } }] } : {}), ...(filters.productType ? { products: { some: { product: { categories: { has: filters.productType }, isActive: true } } } } : {}) },
      include,
      orderBy: filters.sort === "newest" ? { createdAt: "desc" } : filters.sort === "az" ? { name: "asc" } : [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    });
  },
  listAdmin() { return prisma.hairstyle.findMany({ include, orderBy: [{ updatedAt: "desc" }] }); },
  find(id: number) { return prisma.hairstyle.findUnique({ where: { id }, include }); },
  findSlug(slug: string) { return prisma.hairstyle.findUnique({ where: { slug } }); },
  create(data: Prisma.HairstyleCreateInput) { return prisma.hairstyle.create({ data, include }); },
  update(id: number, data: Prisma.HairstyleUpdateInput) { return prisma.hairstyle.update({ where: { id }, data, include }); },
  delete(id: number) { return prisma.hairstyle.delete({ where: { id } }); },
  activeProductCount(ids: number[]) { return prisma.productCard.count({ where: { id: { in: ids }, isActive: true } }); },
};
