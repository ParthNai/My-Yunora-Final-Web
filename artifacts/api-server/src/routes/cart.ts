import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, cartTable, productsTable, categoriesTable } from "@workspace/db";
import { AddToCartParams, AddToCartBody, UpdateCartItemParams, UpdateCartItemBody, RemoveFromCartParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

async function getCartItems(userId: number) {
  const items = await db
    .select({
      id: cartTable.id,
      productId: cartTable.productId,
      quantity: cartTable.quantity,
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
    .from(cartTable)
    .innerJoin(productsTable, eq(cartTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartTable.userId, userId));

  return items.map((item) => ({
    ...item,
    product: {
      ...item.product,
      price: parseFloat(item.product.price),
      originalPrice: item.product.originalPrice ? parseFloat(item.product.originalPrice) : null,
      imageUrls: item.product.imageUrls || [],
    },
  }));
}

router.get("/cart", requireAuth, async (req, res): Promise<void> => {
  const items = await getCartItems(req.session.userId!);
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  res.json({ items, total, itemCount });
});

router.post("/cart/:productId", requireAuth, async (req, res): Promise<void> => {
  const params = AddToCartParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = AddToCartBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(cartTable)
    .where(
      and(
        eq(cartTable.userId, req.session.userId!),
        eq(cartTable.productId, params.data.productId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(cartTable)
      .set({ quantity: existing[0].quantity + body.data.quantity })
      .where(eq(cartTable.id, existing[0].id))
      .returning();
    res.status(201).json(updated);
    return;
  }

  const [item] = await db
    .insert(cartTable)
    .values({
      userId: req.session.userId!,
      productId: params.data.productId,
      quantity: body.data.quantity,
    })
    .returning();

  res.status(201).json(item);
});

router.patch("/cart/:productId", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateCartItemBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [item] = await db
    .update(cartTable)
    .set({ quantity: body.data.quantity })
    .where(
      and(
        eq(cartTable.userId, req.session.userId!),
        eq(cartTable.productId, params.data.productId)
      )
    )
    .returning();

  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  res.json(item);
});

router.delete("/cart/:productId", requireAuth, async (req, res): Promise<void> => {
  const params = RemoveFromCartParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(cartTable)
    .where(
      and(
        eq(cartTable.userId, req.session.userId!),
        eq(cartTable.productId, params.data.productId)
      )
    );

  res.json({ message: "Removed from cart" });
});

router.delete("/cart", requireAuth, async (req, res): Promise<void> => {
  await db.delete(cartTable).where(eq(cartTable.userId, req.session.userId!));
  res.json({ message: "Cart cleared" });
});

export default router;
