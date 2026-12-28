CREATE TABLE "Hairstyle" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "imageAlt" TEXT NOT NULL,
    "caption" TEXT,
    "category" TEXT,
    "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Hairstyle_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Hairstyle_slug_key" ON "Hairstyle"("slug");
CREATE INDEX "Hairstyle_isPublished_isFeatured_sortOrder_idx" ON "Hairstyle"("isPublished", "isFeatured", "sortOrder");
CREATE INDEX "Hairstyle_category_idx" ON "Hairstyle"("category");
CREATE TABLE "HairstyleProduct" (
    "hairstyleId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "HairstyleProduct_pkey" PRIMARY KEY ("hairstyleId", "productId")
);
CREATE INDEX "HairstyleProduct_productId_idx" ON "HairstyleProduct"("productId");
ALTER TABLE "HairstyleProduct" ADD CONSTRAINT "HairstyleProduct_hairstyleId_fkey" FOREIGN KEY ("hairstyleId") REFERENCES "Hairstyle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HairstyleProduct" ADD CONSTRAINT "HairstyleProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ProductCard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
