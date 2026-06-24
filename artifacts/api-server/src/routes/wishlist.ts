import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, wishlistTable, productsTable, categoriesTable } from "@workspace/db";
import { AddToWishlistParams, RemoveFromWishlistParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/wishlist", requireAuth, async (req, res): Promise<void> => {
  const items = await db
    .select({
      id: wishlistTable.id,
      productId: wishlistTable.productId,
      product: {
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
      },
    })
    .from(wishlistTable)
    .innerJoin(productsTable, eq(wishlistTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(wishlistTable.userId, req.session.userId!));

  res.json(
    items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        price: parseFloat(item.product.price),
        originalPrice: item.product.originalPrice ? parseFloat(item.product.originalPrice) : null,
        imageUrls: item.product.imageUrls || [],
      },
    }))
  );
});

router.post("/wishlist/:productId", requireAuth, async (req, res): Promise<void> => {
  const params = AddToWishlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(wishlistTable)
    .where(
      and(
        eq(wishlistTable.userId, req.session.userId!),
        eq(wishlistTable.productId, params.data.productId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    res.status(201).json(existing[0]);
    return;
  }

  const [item] = await db
    .insert(wishlistTable)
    .values({
      userId: req.session.userId!,
      productId: params.data.productId,
    })
    .returning();

  res.status(201).json(item);
});

router.delete("/wishlist/:productId", requireAuth, async (req, res): Promise<void> => {
  const params = RemoveFromWishlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(wishlistTable)
    .where(
      and(
        eq(wishlistTable.userId, req.session.userId!),
        eq(wishlistTable.productId, params.data.productId)
      )
    );

  res.json({ message: "Removed from wishlist" });
});

export default router;
