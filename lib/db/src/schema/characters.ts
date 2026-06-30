import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const charactersTable = pgTable("characters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  gender: text("gender"),
  bodyType: text("body_type"),
  faceType: text("face_type"),
  hairStyle: text("hair_style"),
  hairColor: text("hair_color"),
  eyeStyle: text("eye_style"),
  eyeColor: text("eye_color"),
  skinTone: text("skin_tone"),
  outfit: text("outfit"),
  accessories: text("accessories"),
  role: text("role"),
  artStyle: text("art_style"),
  data: text("data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCharacterSchema = createInsertSchema(charactersTable).omit({ id: true, createdAt: true });
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;
export type Character = typeof charactersTable.$inferSelect;
