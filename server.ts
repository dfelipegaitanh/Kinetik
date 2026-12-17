import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "1mb" }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

app.post("/api/adapt-prompt", async (req, res) => {
  try {
    const {
      exerciseName,
      discipline,
      muscles,
      basePrompt,
      stylePreset,
      customInstruction,
    } = req.body ?? {};

    if (
      typeof exerciseName !== "string" ||
      typeof basePrompt !== "string" ||
      exerciseName.trim().length === 0 ||
      basePrompt.trim().length === 0
    ) {
      res.status(400).json({ error: "Faltan datos del ejercicio para adaptar el prompt." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "La clave GEMINI_API_KEY no está configurada en el entorno. Puedes copiar el prompt base directamente.",
      });
      return;
    }

    const safeStyle =
      typeof stylePreset === "string" && stylePreset.trim().length > 0
        ? stylePreset.trim().slice(0, 120)
        : "Minimalist athletic manual illustration";
    const safeCustom =
      typeof customInstruction === "string" ? customInstruction.trim().slice(0, 260) : "";
    const safeMuscles = Array.isArray(muscles)
      ? muscles.filter((m): m is string => typeof m === "string").slice(0, 6).join(", ")
      : "";

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction:
        "You are an expert prompt engineer for Nano Banana image generation creating clean, consistent fitness exercise illustrations. Output ONLY the final ready-to-paste image generation prompt in English (optimal for Nano Banana), 1 crisp paragraph, 55-95 words, with zero quotes, zero markdown, zero intro text, and always ending with 'zero text, zero labels, zero watermarks'. Maintain strict anatomical form accuracy for the requested exercise.",
      input: [
        `Exercise: ${exerciseName.trim().slice(0, 100)} (${typeof discipline === "string" ? discipline.slice(0, 40) : "fitness"})`,
        safeMuscles ? `Target muscles to highlight in subtle burnt-orange (#EA580C): ${safeMuscles}` : "",
        `Requested visual style: ${safeStyle}`,
        safeCustom ? `User customization request: ${safeCustom}` : "",
        `Reference prompt to adapt: ${basePrompt.trim().slice(0, 800)}`,
      ]
        .filter(Boolean)
        .join("\n"),
      generation_config: {
        thinking_level: "low",
      },
      store: false,
    });

    const promptText = interaction.output_text?.trim();
    if (!promptText) {
      res.status(502).json({ error: "No se pudo generar una variación del prompt en este momento." });
      return;
    }

    res.json({ prompt: promptText });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error desconocido al adaptar el prompt.";
    console.error("[/api/adapt-prompt] Error:", message);
    res.status(500).json({
      error: "No se pudo conectar con la API gratuita de Gemini. Revisa tu clave o usa el prompt base.",
      details: message,
    });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kinetik server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
