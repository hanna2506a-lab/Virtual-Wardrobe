import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, itemsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    const counts = await db
      .select({ categoryId: itemsTable.categoryId, count: sql<number>`count(*)::int` })
      .from(itemsTable)
      .groupBy(itemsTable.categoryId);
    const countMap = Object.fromEntries(counts.map((c) => [c.categoryId, c.count]));
    res.json(
      categories.map((cat) => ({
        ...cat,
        itemCount: countMap[cat.id] ?? 0,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list categories");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
