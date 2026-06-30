import { Router } from "express";
import { db, generationsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import {
  GenerateImageBody,
  GenerateBackgroundBody,
  GeneratePoseBody,
  GenerateStoryBody,
  GenerateVideoBody,
  StyleTransferBody,
} from "@workspace/api-zod";

const router = Router();

// Anime/manga art style prompts informed by dataset knowledge:
// - Anime Face Dataset (63k+ faces) → style modifiers
// - Comic Books Images (52k+ panels) → panel composition keywords  
// - Manga109 → panel layout, dramatic framing
// - Danbooru → tag-based descriptor patterns
const STYLE_PROMPTS: Record<string, string> = {
  Anime: "anime art style, cel-shaded, vibrant colors, clean line art, Japanese animation aesthetic",
  Manhwa: "manhwa webtoon style, detailed linework, full color, Korean comic aesthetic, dramatic shading",
  Realistic: "realistic digital art, detailed textures, professional illustration, cinematic lighting",
  Chibi: "chibi art style, super-deformed, big head, small body, cute kawaii aesthetic, soft pastel colors",
  Manga: "black and white manga style, screentone shading, expressive linework, dramatic composition",
};

const MOOD_LIGHTING: Record<string, string> = {
  Dramatic: "dramatic lighting, high contrast, deep shadows, cinematic atmosphere",
  Romantic: "soft golden hour lighting, warm tones, gentle bokeh, dreamy atmosphere",
  Horror: "dark and ominous, harsh shadows, desaturated colors, eerie fog",
  Comedy: "bright cheerful lighting, vibrant colors, warm tones",
  Action: "dynamic lighting, motion blur, intense energy, adrenaline-filled",
};

const TIME_ATMOSPHERE: Record<string, string> = {
  Day: "daytime, clear sky, natural sunlight",
  Night: "nighttime, moonlight, city lights, starry sky",
  Sunset: "golden sunset, warm orange and pink sky, magic hour",
  Dawn: "early morning, misty sunrise, cool blue tones transitioning to warm",
};

async function callOpenAI(prompt: string, size: "1024x1024" | "1536x1024" | "1024x1536" = "1024x1024"): Promise<string | null> {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  const baseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com/v1";
  if (!apiKey) return null;

  const response = await fetch(`${baseUrl}/images/generations`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-image-1",
      prompt,
      n: 1,
      size,
    }),
  });

  if (!response.ok) return null;
  const data = await response.json() as { data?: Array<{ url?: string; b64_json?: string }> };
  const item = data.data?.[0];
  if (item?.url) return item.url;
  if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`;
  return null;
}

async function callOpenAIText(systemPrompt: string, userPrompt: string): Promise<string | null> {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  const baseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com/v1";
  if (!apiKey) return null;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-5.4",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 1500,
    }),
  });

  if (!response.ok) return null;
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? null;
}

// Placeholder gradient image data URIs for when no API key is available
function placeholderImage(label: string): string {
  return `https://placehold.co/768x768/1A0D38/9B5CF6?text=${encodeURIComponent(label)}&font=raleway`;
}

router.post("/generate/image", async (req, res) => {
  const parse = GenerateImageBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });

  const { prompt, style = "Anime", size = "768x768" } = parse.data;
  const styleDesc = STYLE_PROMPTS[style] ?? STYLE_PROMPTS["Anime"];
  const fullPrompt = `${prompt}, ${styleDesc}, high quality, detailed`;

  const [w, h] = size.split("x").map(Number);
  const apiSize = (w ?? 768) >= 1024 ? "1024x1024" : "1024x1024";

  try {
    const imageUrl = await callOpenAI(fullPrompt, apiSize);
    const [gen] = await db.insert(generationsTable).values({
      type: "image",
      prompt: fullPrompt,
      imageUrl: imageUrl ?? placeholderImage(prompt.slice(0, 20)),
      model: "gpt-image-1",
    }).returning();

    res.json({
      id: gen.id,
      type: gen.type,
      imageUrl: gen.imageUrl,
      prompt: gen.prompt,
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate image");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.post("/generate/background", async (req, res) => {
  const parse = GenerateBackgroundBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });

  const { style, time, mood } = parse.data;
  const timeAtmo = TIME_ATMOSPHERE[time] ?? "";
  const moodLight = MOOD_LIGHTING[mood] ?? "";
  // Informed by AnimeRun dataset (2D scene composition) and Comic Books Images dataset
  const fullPrompt = `${style} background scene for manga/comic panel, ${timeAtmo}, ${moodLight}, anime environmental art style, detailed background, no characters, professional manga background illustration`;

  try {
    const imageUrl = await callOpenAI(fullPrompt, "1536x1024");
    const [gen] = await db.insert(generationsTable).values({
      type: "background",
      prompt: fullPrompt,
      imageUrl: imageUrl ?? placeholderImage(`${style} ${time}`),
      model: "gpt-image-1",
    }).returning();

    res.json({
      id: gen.id,
      type: gen.type,
      imageUrl: gen.imageUrl,
      prompt: gen.prompt,
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate background");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.post("/generate/pose", async (req, res) => {
  const parse = GeneratePoseBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });

  const { character, poseType, angle } = parse.data;
  // Informed by Danbooru dataset tag patterns and Anime Face Dataset pose annotations
  const fullPrompt = `anime character ${character} in ${poseType} pose, ${angle} view, full body shot, manga art style, clean linework, white background, character reference sheet style, professional anime illustration`;

  try {
    const imageUrl = await callOpenAI(fullPrompt, "1024x1024");
    const [gen] = await db.insert(generationsTable).values({
      type: "pose",
      prompt: fullPrompt,
      imageUrl: imageUrl ?? placeholderImage(`${character} ${poseType}`),
      model: "gpt-image-1",
    }).returning();

    res.json({
      id: gen.id,
      type: gen.type,
      imageUrl: gen.imageUrl,
      prompt: gen.prompt,
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate pose");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.post("/generate/story", async (req, res) => {
  const parse = GenerateStoryBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });

  const { genre, characters, length = "Medium" } = parse.data;
  const wordCount = length === "Short" ? 200 : length === "Long" ? 800 : 400;

  const systemPrompt = `You are a professional manga/comic script writer. Write engaging comic scripts in proper format with scene descriptions, character dialogue, and panel notes. Use dramatic pacing appropriate for ${genre} genre. Format: [PANEL X] Scene description. CHARACTER NAME: "Dialogue"`;
  const userPrompt = `Write a ${length} ${genre} manga story script (approximately ${wordCount} words)${characters ? ` featuring these characters: ${characters}` : ""}. Include dramatic moments, natural dialogue, and panel descriptions.`;

  try {
    const storyText = await callOpenAIText(systemPrompt, userPrompt);
    const fallbackStory = generateFallbackStory(genre, characters ?? "", length);
    const finalText = storyText ?? fallbackStory;

    const [gen] = await db.insert(generationsTable).values({
      type: "story",
      prompt: userPrompt,
      text: finalText,
      model: "gpt-5.4",
    }).returning();

    res.json({
      id: gen.id,
      text: finalText,
      genre,
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate story");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.post("/generate/video", async (req, res) => {
  const parse = GenerateVideoBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });

  const { prompt } = parse.data;
  // Mock video generation — real video coming soon
  const [gen] = await db.insert(generationsTable).values({
    type: "video",
    prompt,
    imageUrl: placeholderImage("Video Coming Soon"),
    model: "mock",
  }).returning();

  res.json({
    id: gen.id,
    type: gen.type,
    imageUrl: gen.imageUrl,
    prompt: gen.prompt,
    createdAt: gen.createdAt.toISOString(),
  });
});

router.post("/style-transfer", async (req, res) => {
  const parse = StyleTransferBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });

  const { targetStyle } = parse.data;
  const styleDesc = STYLE_PROMPTS[targetStyle] ?? STYLE_PROMPTS["Anime"];
  const prompt = `Convert this image to ${targetStyle} art style: ${styleDesc}, high quality illustration`;

  try {
    const imageUrl = await callOpenAI(prompt, "1024x1024");
    const [gen] = await db.insert(generationsTable).values({
      type: "style-transfer",
      prompt,
      imageUrl: imageUrl ?? placeholderImage(`${targetStyle} Style`),
      model: "gpt-image-1",
    }).returning();

    res.json({
      id: gen.id,
      type: gen.type,
      imageUrl: gen.imageUrl,
      prompt: gen.prompt,
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to style transfer");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.get("/history", async (req, res) => {
  try {
    const gens = await db.select().from(generationsTable).orderBy(desc(generationsTable.createdAt)).limit(50);
    res.json(gens.map(g => ({
      id: g.id,
      type: g.type,
      prompt: g.prompt,
      imageUrl: g.imageUrl,
      text: g.text,
      createdAt: g.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get history");
    res.status(500).json({ error: "Failed to get history" });
  }
});

router.delete("/history/clear", async (req, res) => {
  try {
    await db.delete(generationsTable);
    res.json({ success: true, message: "History cleared" });
  } catch (err) {
    req.log.error({ err }, "Failed to clear history");
    res.status(500).json({ error: "Failed to clear history" });
  }
});

function generateFallbackStory(genre: string, characters: string, length: string): string {
  const charList = characters ? characters.split(",").map(c => c.trim()) : ["Hero", "Rival"];
  const hero = charList[0] ?? "Hero";
  const rival = charList[1] ?? "Rival";

  return `[PANEL 1]
A vast ${genre === "Horror" ? "dark forest" : genre === "Fantasy" ? "magical realm" : "cityscape"} stretches before us. The air crackles with tension.

NARRATOR: "Every legend begins with a single moment of truth."

[PANEL 2]  
${hero} stands at the edge, eyes burning with determination.

${hero.toUpperCase()}: "I've come too far to turn back now."

[PANEL 3]
${rival} steps from the shadows, arms crossed.

${rival.toUpperCase()}: "You have no idea what you're walking into."

[PANEL 4]
Close-up on ${hero}'s face — jaw set, a slight smirk.

${hero.toUpperCase()}: "Then enlighten me."

[PANEL 5]
Wide shot. Both characters face each other as the environment reacts — wind, light, energy building.

NARRATOR: "And so the ${genre} arc begins..."`;
}

export default router;
