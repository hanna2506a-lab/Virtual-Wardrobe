import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tryonSessionsTable = pgTable("tryon_sessions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  avatarStyle: text("avatar_style"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tryonSessionItemsTable = pgTable("tryon_session_items", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => tryonSessionsTable.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull(),
});

export const insertTryonSessionSchema = createInsertSchema(tryonSessionsTable).omit({ id: true, createdAt: true });
export type InsertTryonSession = z.infer<typeof insertTryonSessionSchema>;
export type TryonSession = typeof tryonSessionsTable.$inferSelect;
