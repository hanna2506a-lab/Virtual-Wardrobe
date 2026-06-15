import { Router } from "express";
import { db } from "@workspace/db";
import { itemsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { ListItemsQueryParams, CreateItemBody } from "@workspace/api-zod";

const router = Router();

router.get("/items", async (req, res) => {
  try {
    const parsed = ListItemsQueryParams.safeParse({
      categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
      search: req.query.search,
      gender: req.query.gender,
    });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query params" });
      return;
    }
    const { categoryId, search, gender } = parsed.data;

    const conditions: SQL[] = [];
    if (categoryId != null) conditions.push(eq(itemsTable.categoryId, categoryId));
    if (search) conditions.push(ilike(itemsTable.name, `%${search}%`));
    if (gender) conditions.push(eq(itemsTable.gender, gender));

    const items = await db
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
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to list items");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/items", async (req, res) => {
  try {
    const parsed = CreateItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const [item] = await db.insert(itemsTable).values(parsed.data).returning();
    const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.id, item.categoryId)).limit(1);
    res.status(201).json({ ...item, categoryName: cat[0]?.name ?? "" });
  } catch (err) {
    req.log.error({ err }, "Failed to create item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/items/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const rows = await db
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
      .where(eq(itemsTable.id, id))
      .limit(1);
    if (rows.length === 0) { res.status(404).json({ error: "Not found" }); return; }
    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
