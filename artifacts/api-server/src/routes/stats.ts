import { Router } from "express";
import { db } from "@workspace/db";
import { itemsTable, categoriesTable, tryonSessionsTable, wishlistTable, tryonSessionItemsTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";

const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const [totalItemsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(itemsTable);
    const [totalCategoriesRow] = await db.select({ count: sql<number>`count(*)::int` }).from(categoriesTable);
    const [totalTryonsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(tryonSessionsTable);
    const [totalWishlistedRow] = await db.select({ count: sql<number>`count(*)::int` }).from(wishlistTable);

    const popularCats = await db
      .select({ name: categoriesTable.name, count: sql<number>`count(${itemsTable.id})::int` })
      .from(categoriesTable)
      .leftJoin(itemsTable, eq(itemsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.name)
      .orderBy(desc(sql`count(${itemsTable.id})`))
      .limit(5);

    const recentSessions = await db
      .select()
      .from(tryonSessionsTable)
      .orderBy(desc(tryonSessionsTable.createdAt))
      .limit(3);

    const recentTryons = await Promise.all(
      recentSessions.map(async (s) => {
        const sessionItems = await db.select().from(tryonSessionItemsTable).where(eq(tryonSessionItemsTable.sessionId, s.id));
        return {
          ...s,
          createdAt: s.createdAt.toISOString(),
          items: [],
        };
      })
    );

    const featuredItems = await db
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
      .where(eq(itemsTable.isFeatured, true))
      .limit(6);

    res.json({
      totalItems: totalItemsRow.count,
      totalCategories: totalCategoriesRow.count,
      totalTryons: totalTryonsRow.count,
      totalWishlisted: totalWishlistedRow.count,
      popularCategories: popularCats,
      recentTryons,
      featuredItems,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
