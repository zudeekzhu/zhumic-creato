import { Router } from "express";
import { db, charactersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateCharacterBody,
  UpdateCharacterBody,
  GetCharacterParams,
  UpdateCharacterParams,
  DeleteCharacterParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/characters", async (req, res) => {
  try {
    const characters = await db.select().from(charactersTable).orderBy(charactersTable.createdAt);
    res.json(characters.map(formatCharacter));
  } catch (err) {
    req.log.error({ err }, "Failed to list characters");
    res.status(500).json({ error: "Failed to list characters" });
  }
});

router.post("/characters", async (req, res) => {
  const parse = CreateCharacterBody.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }
  try {
    const [character] = await db.insert(charactersTable).values(parse.data).returning();
    res.status(201).json(formatCharacter(character));
  } catch (err) {
    req.log.error({ err }, "Failed to create character");
    res.status(500).json({ error: "Failed to create character" });
  }
});

router.get("/characters/:id", async (req, res) => {
  const parse = GetCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!parse.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    const [character] = await db.select().from(charactersTable).where(eq(charactersTable.id, parse.data.id));
    if (!character) { res.status(404).json({ error: "Not found" }); return; }
    res.json(formatCharacter(character));
  } catch (err) {
    req.log.error({ err }, "Failed to get character");
    res.status(500).json({ error: "Failed to get character" });
  }
});

router.patch("/characters/:id", async (req, res) => {
  const paramParse = UpdateCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!paramParse.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const bodyParse = UpdateCharacterBody.safeParse(req.body);
  if (!bodyParse.success) { res.status(400).json({ error: "Invalid input" }); return; }
  try {
    const updateData = bodyParse.data as Partial<typeof charactersTable.$inferInsert>;
    const [character] = await db
      .update(charactersTable)
      .set(updateData)
      .where(eq(charactersTable.id, paramParse.data.id))
      .returning();
    if (!character) { res.status(404).json({ error: "Not found" }); return; }
    res.json(formatCharacter(character));
  } catch (err) {
    req.log.error({ err }, "Failed to update character");
    res.status(500).json({ error: "Failed to update character" });
  }
});

router.delete("/characters/:id", async (req, res) => {
  const parse = DeleteCharacterParams.safeParse({ id: Number(req.params.id) });
  if (!parse.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(charactersTable).where(eq(charactersTable.id, parse.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete character");
    res.status(500).json({ error: "Failed to delete character" });
  }
});

function formatCharacter(c: typeof charactersTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    gender: c.gender,
    bodyType: c.bodyType,
    faceType: c.faceType,
    hairStyle: c.hairStyle,
    hairColor: c.hairColor,
    eyeStyle: c.eyeStyle,
    eyeColor: c.eyeColor,
    skinTone: c.skinTone,
    outfit: c.outfit,
    accessories: c.accessories,
    role: c.role,
    artStyle: c.artStyle,
    data: c.data,
    createdAt: c.createdAt.toISOString(),
  };
}

export default router;
