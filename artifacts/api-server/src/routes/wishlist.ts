import { Router } from "express";
import { db } from "@workspace/db";
import { wishlistTable, itemsTable, categoriesTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { AddToWishlistBody, RemoveFromWishlistParams } from "@workspace/api-zod";

const router = Router();

router.get("/wishlist", async (req, res) => {
  try {
    const entries = await db.select().from(wishlistTable).orderBy(wishlistTable.addedAt);
    if (entries.length === 0) { res.json([]); return; }
    const itemIds = entries.map((e) => e.itemId);
    const itemRows = await db
      .select({
        id: itemsTable.id,
        name: itemsTable.name,
        categoryId: itemsTable.categoryId,
        categoryName: categoriesTable.name,
        description: itemsTable.description,
        price: itemsTable.price,
        gender: itemsTable.gender,
        imageUrl: itemsTable.imageUrl,
        bodyPart: itemsTable.bodyPart,
        brand: itemsTable.brand,
        colors: itemsTable.colors,
        sizes: itemsTable.sizes,
        isNew: itemsTable.isNew,
        isFeatured: itemsTable.isFeatured,
      })
      .from(itemsTable)
      .innerJoin(categoriesTable, eq(itemsTable.categoryId, categoriesTable.id))
      .where(eq(itemsTable.id, itemIds[0]));

    const itemMap = Object.fromEntries(itemRows.map((i) => [i.id, i]));
    const result = entries.map((e) => ({
      id: e.id,
      itemId: e.itemId,
      addedAt: e.addedAt.toISOString(),
      item: itemMap[e.itemId],
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list wishlist");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/wishlist", async (req, res) => {
  try {
    const parsed = AddToWishlistBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }
    const [entry] = await db.insert(wishlistTable).values({ itemId: parsed.data.itemId }).returning();
    const itemRows = await db
      .select({
        id: itemsTable.id,
        name: itemsTable.name,
        categoryId: itemsTable.categoryId,
        categoryName: categoriesTable.name,
        description: itemsTable.description,
        price: itemsTable.price,
        gender: itemsTable.gender,
        imageUrl: itemsTable.imageUrl,
        bodyPart: itemsTable.bodyPart,
        brand: itemsTable.brand,
        colors: itemsTable.colors,
        sizes: itemsTable.sizes,
        isNew: itemsTable.isNew,
        isFeatured: itemsTable.isFeatured,
      })
      .from(itemsTable)
      .innerJoin(categoriesTable, eq(itemsTable.categoryId, categoriesTable.id))
      .where(eq(itemsTable.id, entry.itemId))
      .limit(1);
    res.status(201).json({ id: entry.id, itemId: entry.itemId, addedAt: entry.addedAt.toISOString(), item: itemRows[0] });
  } catch (err) {
    req.log.error({ err }, "Failed to add to wishlist");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/wishlist/:id", async (req, res) => {
  try {
    const parsed = RemoveFromWishlistParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(wishlistTable).where(eq(wishlistTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to remove from wishlist");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
