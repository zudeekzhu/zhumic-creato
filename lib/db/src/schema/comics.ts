import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const comicsTable = pgTable("comics", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  genre: text("genre"),
  status: text("status").notNull().default("draft"),
  data: text("data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertComicSchema = createInsertSchema(comicsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertComic = z.infer<typeof insertComicSchema>;
export type Comic = typeof comicsTable.$inferSelect;
