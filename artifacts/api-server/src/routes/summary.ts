import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/summary", async (_req, res): Promise<void> => {
  const [featuredProducts, newArrivals, categories, countResult] = await Promise.all([
    db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        imageUrls: productsTable.imageUrls,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        inStock: productsTable.inStock,
        isFeatured: productsTable.isFeatured,
        sku: productsTable.sku,
        material: productsTable.material,
        dimensions: productsTable.dimensions,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.isFeatured, true))
      .limit(8),
    db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        imageUrls: productsTable.imageUrls,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        inStock: productsTable.inStock,
        isFeatured: productsTable.isFeatured,
        sku: productsTable.sku,
        material: productsTable.material,
        dimensions: productsTable.dimensions,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .orderBy(desc(productsTable.createdAt))
      .limit(8),
    db
      .select({
        id: categoriesTable.id,
        name: categoriesTable.name,
        slug: categoriesTable.slug,
        imageUrl: categoriesTable.imageUrl,
        productCount: sql<number>`count(${productsTable.id})`,
      })
      .from(categoriesTable)
      .leftJoin(productsTable, sql`${productsTable.categoryId} = ${categoriesTable.id}`)
      .groupBy(categoriesTable.id, categoriesTable.name, categoriesTable.slug, categoriesTable.imageUrl)
      .orderBy(categoriesTable.name),
    db.select({ count: sql<number>`count(*)` }).from(productsTable),
  ]);

  const mapProduct = (p: typeof featuredProducts[0]) => ({
    ...p,
    price: parseFloat(p.price),
    originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : null,
    imageUrls: p.imageUrls || [],
  });

  res.json({
    featuredProducts: featuredProducts.map(mapProduct),
    newArrivals: newArrivals.map(mapProduct),
    categories: categories.map((c) => ({ ...c, productCount: Number(c.productCount) })),
    totalProducts: Number(countResult[0]?.count ?? 0),
  });
});

export default router;
