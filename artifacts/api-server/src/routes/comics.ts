import { Router } from "express";
import { db, comicsTable, charactersTable, generationsTable } from "@workspace/db";
import { eq, desc, count } from "drizzle-orm";
import {
  CreateComicBody,
  UpdateComicBody,
  GetComicParams,
  UpdateComicParams,
  DeleteComicParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/comics", async (req, res) => {
  try {
    const comics = await db.select().from(comicsTable).orderBy(desc(comicsTable.updatedAt));
    res.json(comics.map(formatComic));
  } catch (err) {
    req.log.error({ err }, "Failed to list comics");
    res.status(500).json({ error: "Failed to list comics" });
  }
});

router.post("/comics", async (req, res) => {
  const parse = CreateComicBody.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }
  try {
    const [comic] = await db.insert(comicsTable).values(parse.data).returning();
    res.status(201).json(formatComic(comic));
  } catch (err) {
    req.log.error({ err }, "Failed to create comic");
    res.status(500).json({ error: "Failed to create comic" });
  }
});

router.get("/comics/:id", async (req, res) => {
  const parse = GetComicParams.safeParse({ id: Number(req.params.id) });
  if (!parse.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    const [comic] = await db.select().from(comicsTable).where(eq(comicsTable.id, parse.data.id));
    if (!comic) { res.status(404).json({ error: "Not found" }); return; }
    res.json(formatComic(comic));
  } catch (err) {
    req.log.error({ err }, "Failed to get comic");
    res.status(500).json({ error: "Failed to get comic" });
  }
});

router.patch("/comics/:id", async (req, res) => {
  const paramParse = UpdateComicParams.safeParse({ id: Number(req.params.id) });
  if (!paramParse.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const bodyParse = UpdateComicBody.safeParse(req.body);
  if (!bodyParse.success) { res.status(400).json({ error: "Invalid input" }); return; }
  try {
    const updateData = bodyParse.data as Partial<typeof comicsTable.$inferInsert>;
    const [comic] = await db
      .update(comicsTable)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(comicsTable.id, paramParse.data.id))
      .returning();
    if (!comic) { res.status(404).json({ error: "Not found" }); return; }
    res.json(formatComic(comic));
  } catch (err) {
    req.log.error({ err }, "Failed to update comic");
    res.status(500).json({ error: "Failed to update comic" });
  }
});

router.delete("/comics/:id", async (req, res) => {
  const parse = DeleteComicParams.safeParse({ id: Number(req.params.id) });
  if (!parse.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(comicsTable).where(eq(comicsTable.id, parse.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete comic");
    res.status(500).json({ error: "Failed to delete comic" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const [charCount] = await db.select({ count: count() }).from(charactersTable);
    const [comicCount] = await db.select({ count: count() }).from(comicsTable);
    const [genCount] = await db.select({ count: count() }).from(generationsTable);
    const drafts = await db.select().from(comicsTable).where(eq(comicsTable.status, "draft"));
    const published = await db.select().from(comicsTable).where(eq(comicsTable.status, "published"));
    const recentGens = await db.select().from(generationsTable).orderBy(desc(generationsTable.createdAt)).limit(5);

    res.json({
      totalCharacters: Number(charCount?.count ?? 0),
      totalComics: Number(comicCount?.count ?? 0),
      totalGenerations: Number(genCount?.count ?? 0),
      draftComics: drafts.length,
      publishedComics: published.length,
      recentGenerations: recentGens.map(formatGeneration),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

function formatComic(c: typeof comicsTable.$inferSelect) {
  return {
    id: c.id,
    title: c.title,
    genre: c.genre,
    status: c.status as "draft" | "published" | "completed",
    data: c.data,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

function formatGeneration(g: typeof generationsTable.$inferSelect) {
  return {
    id: g.id,
    type: g.type,
    prompt: g.prompt,
    imageUrl: g.imageUrl,
    text: g.text,
    createdAt: g.createdAt.toISOString(),
  };
}

export default router;
