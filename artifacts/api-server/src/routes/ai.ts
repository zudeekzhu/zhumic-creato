import { Router } from "express";
import { db, generationsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import Groq from "groq-sdk";
import {
  GenerateImageBody,
  GenerateBackgroundBody,
  GeneratePoseBody,
  GenerateStoryBody,
  GenerateVideoBody,
  StyleTransferBody,
} from "@workspace/api-zod";

const router = Router();

function getGroq(): Groq | null {
  if (!process.env.GROQ_API_KEY) return null;
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function callGroqText(systemPrompt: string, userPrompt: string, maxTokens = 1500): Promise<string | null> {
  const groq = getGroq();
  if (!groq) return null;
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.85,
    });
    return completion.choices[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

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
    body: JSON.stringify({ model: "gpt-image-1", prompt, n: 1, size }),
  });

  if (!response.ok) return null;
  const data = await response.json() as { data?: Array<{ url?: string; b64_json?: string }> };
  const item = data.data?.[0];
  if (item?.url) return item.url;
  if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`;
  return null;
}

function placeholderImage(label: string): string {
  return `https://placehold.co/768x768/1A0D38/9B5CF6?text=${encodeURIComponent(label)}&font=raleway`;
}

router.post("/generate/image", async (req, res) => {
  const parse = GenerateImageBody.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { prompt, style = "Anime", size = "768x768" } = parse.data;
  const styleDesc = STYLE_PROMPTS[style] ?? STYLE_PROMPTS["Anime"];

  let enhancedPrompt = prompt;
  const groqEnhancement = await callGroqText(
    "You are a professional manga/anime art director. Enhance the user's image prompt to be more detailed, vivid and specific for AI image generation. Output ONLY the enhanced prompt text, no explanation, no quotes, max 120 words.",
    `Enhance this prompt for ${style} style: "${prompt}"`
  );
  if (groqEnhancement) enhancedPrompt = groqEnhancement.trim();

  const fullPrompt = `${enhancedPrompt}, ${styleDesc}, high quality, detailed`;
  const [w] = size.split("x").map(Number);
  const apiSize: "1024x1024" = (w ?? 768) >= 1024 ? "1024x1024" : "1024x1024";

  try {
    const imageUrl = await callOpenAI(fullPrompt, apiSize);
    const [gen] = await db.insert(generationsTable).values({
      type: "image",
      prompt: fullPrompt,
      imageUrl: imageUrl ?? placeholderImage(prompt.slice(0, 20)),
      model: "gpt-image-1+groq",
    }).returning();

    res.json({
      id: gen.id,
      type: gen.type,
      imageUrl: gen.imageUrl,
      prompt: gen.prompt,
      enhancedPrompt: groqEnhancement ? enhancedPrompt : undefined,
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate image");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.post("/generate/background", async (req, res) => {
  const parse = GenerateBackgroundBody.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { style, time, mood } = parse.data;
  const timeAtmo = TIME_ATMOSPHERE[time] ?? "";
  const moodLight = MOOD_LIGHTING[mood] ?? "";

  const groqScene = await callGroqText(
    "You are a manga background artist. Given a scene type, time of day, and mood, write a vivid, detailed background description for an AI image generator. Output ONLY the description, no preamble, max 80 words.",
    `Scene: ${style}, Time: ${time}, Mood: ${mood}`
  );
  const sceneDescription = groqScene?.trim() ?? style;
  const fullPrompt = `${sceneDescription}, ${timeAtmo}, ${moodLight}, anime environmental art style, detailed background, no characters, professional manga background illustration`;

  try {
    const imageUrl = await callOpenAI(fullPrompt, "1536x1024");
    const [gen] = await db.insert(generationsTable).values({
      type: "background",
      prompt: fullPrompt,
      imageUrl: imageUrl ?? placeholderImage(`${style} ${time}`),
      model: "gpt-image-1+groq",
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
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { character, poseType, angle } = parse.data;

  const groqPose = await callGroqText(
    "You are a manga character artist. Given a character name, pose type, and camera angle, write a detailed pose description for AI image generation. Include body language, expression, and energy. Output ONLY the description, no preamble, max 60 words.",
    `Character: ${character}, Pose: ${poseType}, Angle: ${angle}`
  );
  const poseDescription = groqPose?.trim() ?? `${character} in ${poseType} pose, ${angle} view`;
  const fullPrompt = `anime character, ${poseDescription}, full body shot, manga art style, clean linework, white background, character reference sheet style, professional anime illustration`;

  try {
    const imageUrl = await callOpenAI(fullPrompt, "1024x1024");
    const [gen] = await db.insert(generationsTable).values({
      type: "pose",
      prompt: fullPrompt,
      imageUrl: imageUrl ?? placeholderImage(`${character} ${poseType}`),
      model: "gpt-image-1+groq",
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
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { genre, characters, length = "Medium" } = parse.data;
  const wordCount = length === "Short" ? 200 : length === "Long" ? 800 : 400;

  const systemPrompt = `You are a professional manga/comic script writer. Write engaging comic scripts in proper format with scene descriptions, character dialogue, and panel notes. Use dramatic pacing appropriate for ${genre} genre. Format each panel as:

[PANEL X]
Scene description here.

CHARACTER NAME: "Dialogue here."

Make it vivid, emotionally charged, and true to the ${genre} genre conventions.`;

  const userPrompt = `Write a ${length} ${genre} manga story script (approximately ${wordCount} words)${characters ? ` featuring these characters: ${characters}` : ""}. Include dramatic moments, natural dialogue, and detailed panel descriptions with visual cues.`;

  try {
    const storyText = await callGroqText(systemPrompt, userPrompt, length === "Long" ? 2000 : 1200);
    const finalText = storyText ?? generateFallbackStory(genre, characters ?? "", length);

    const [gen] = await db.insert(generationsTable).values({
      type: "story",
      prompt: userPrompt,
      text: finalText,
      model: "llama-3.3-70b-versatile",
    }).returning();

    res.json({
      id: gen.id,
      text: finalText,
      genre,
      model: "llama-3.3-70b-versatile",
      createdAt: gen.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate story");
    res.status(500).json({ error: "Generation failed" });
  }
});

router.post("/generate/video", async (req, res) => {
  const parse = GenerateVideoBody.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { prompt } = parse.data;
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
  if (!parse.success) { res.status(400).json({ error: "Invalid input" }); return; }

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

router.post("/enhance-prompt", async (req, res) => {
  const { prompt, context } = req.body as { prompt?: string; context?: string };
  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({ error: "prompt is required" });
    return;
  }

  const enhanced = await callGroqText(
    "You are a creative AI art director for manga and anime. Enhance the user's prompt to be more vivid, specific, and effective for AI image/story generation. Keep the core idea but add artistic direction, mood, and detail. Output ONLY the enhanced prompt, no explanation, max 150 words.",
    context ? `Context: ${context}\n\nPrompt: ${prompt}` : prompt
  );

  if (!enhanced) {
    res.status(503).json({ error: "Groq unavailable", original: prompt });
    return;
  }

  res.json({ original: prompt, enhanced: enhanced.trim() });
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
