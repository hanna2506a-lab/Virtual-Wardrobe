import { Router } from "express";
import { db } from "@workspace/db";
import { tryonSessionsTable, tryonSessionItemsTable, itemsTable, categoriesTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { CreateTryonBody, UpdateTryonBody, UpdateTryonParams, DeleteTryonParams, GetTryonParams } from "@workspace/api-zod";

const router = Router();

async function getSessionWithItems(sessionId: number) {
  const session = await db.select().from(tryonSessionsTable).where(eq(tryonSessionsTable.id, sessionId)).limit(1);
  if (session.length === 0) return null;
  const sessionItems = await db.select().from(tryonSessionItemsTable).where(eq(tryonSessionItemsTable.sessionId, sessionId));
  let items: Record<string, unknown>[] = [];
  if (sessionItems.length > 0) {
    const itemIds = sessionItems.map((si) => si.itemId);
    items = await db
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
      .where(inArray(itemsTable.id, itemIds));
  }
  return {
    ...session[0],
    createdAt: session[0].createdAt.toISOString(),
    items,
  };
}

router.get("/tryon", async (req, res) => {
  try {
    const sessions = await db.select().from(tryonSessionsTable).orderBy(tryonSessionsTable.createdAt);
    const results = await Promise.all(sessions.map((s) => getSessionWithItems(s.id)));
    res.json(results.filter(Boolean));
  } catch (err) {
    req.log.error({ err }, "Failed to list try-on sessions");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/tryon", async (req, res) => {
  try {
    const parsed = CreateTryonBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }
    const { name, itemIds, avatarStyle } = parsed.data;
    const [session] = await db.insert(tryonSessionsTable).values({ name, avatarStyle }).returning();
    if (itemIds && itemIds.length > 0) {
      await db.insert(tryonSessionItemsTable).values(itemIds.map((id: number) => ({ sessionId: session.id, itemId: id })));
    }
    const result = await getSessionWithItems(session.id);
    res.status(201).json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to create try-on session");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/tryon/:id", async (req, res) => {
  try {
    const parsed = GetTryonParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
    const result = await getSessionWithItems(parsed.data.id);
    if (!result) { res.status(404).json({ error: "Not found" }); return; }
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get try-on session");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/tryon/:id", async (req, res) => {
  try {
    const paramsParsed = UpdateTryonParams.safeParse({ id: Number(req.params.id) });
    if (!paramsParsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
    const bodyParsed = UpdateTryonBody.safeParse(req.body);
    if (!bodyParsed.success) { res.status(400).json({ error: "Invalid body" }); return; }
    const { name, itemIds, avatarStyle } = bodyParsed.data;
    const sessionId = paramsParsed.data.id;
    const existing = await db.select().from(tryonSessionsTable).where(eq(tryonSessionsTable.id, sessionId)).limit(1);
    if (existing.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    if (name !== undefined || avatarStyle !== undefined) {
      await db.update(tryonSessionsTable).set({ ...(name !== undefined ? { name } : {}), ...(avatarStyle !== undefined ? { avatarStyle } : {}) }).where(eq(tryonSessionsTable.id, sessionId));
    }
    if (itemIds !== undefined) {
      await db.delete(tryonSessionItemsTable).where(eq(tryonSessionItemsTable.sessionId, sessionId));
      if (itemIds.length > 0) {
        await db.insert(tryonSessionItemsTable).values(itemIds.map((id: number) => ({ sessionId, itemId: id })));
      }
    }
    const result = await getSessionWithItems(sessionId);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to update try-on session");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/tryon/:id", async (req, res) => {
  try {
    const parsed = DeleteTryonParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(tryonSessionsTable).where(eq(tryonSessionsTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete try-on session");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
