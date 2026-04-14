import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config({ path: ".env.local" });
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const PRIMARY_MODEL = "gemini-3-flash-preview";
const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type GenerationResult = {
  jobDescription: string;
  interviewGuide: string;
};

type ApiErrorPayload = {
  error: string;
};

const app = express();
app.use(express.json({ limit: "1mb" }));

app.post("/api/generate", async (request, response) => {
  try {
    const rawNotes = typeof request.body?.rawNotes === "string" ? request.body.rawNotes.trim() : "";

    if (!rawNotes) {
      response.status(400).json({ error: "rawNotes is required." } satisfies ApiErrorPayload);
      return;
    }

    const result = await generateRecruitmentMaterials(rawNotes);
    response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate recruitment materials.";
    console.error("Error generating recruitment materials:", error);
    response.status(500).json({ error: message } satisfies ApiErrorPayload);
  }
});

if (!isProduction) {
  const vite = await createViteServer({
    appType: "custom",
    server: {
      middlewareMode: true,
    },
  });

  app.use(vite.middlewares);

  app.use("*", async (request, response) => {
    try {
      const template = fs.readFileSync(path.resolve(__dirname, "..", "index.html"), "utf-8");
      const html = await vite.transformIndexHtml(request.originalUrl, template);
      response.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (error) {
      vite.ssrFixStacktrace(error as Error);
      response.status(500).end((error as Error).message);
    }
  });
} else {
  const distPath = path.resolve(__dirname, "..", "dist");
  const indexHtmlPath = path.join(distPath, "index.html");

  app.use(express.static(distPath));

  app.use("*", (_request, response) => {
    response.status(200).set({ "Content-Type": "text/html" }).end(fs.readFileSync(indexHtmlPath, "utf-8"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

async function generateRecruitmentMaterials(rawNotes: string): Promise<GenerationResult> {
  if (!ai) {
    throw new Error("GEMINI_API_KEY is missing. Add it to .env.local and restart the server.");
  }

  const prompt = buildPrompt(rawNotes);

  for (const model of [PRIMARY_MODEL, ...FALLBACK_MODELS]) {
    const result = await tryGenerate(model, prompt);
    if (result) {
      return result;
    }
  }

  throw new Error("Gemini is currently unavailable for your key and models.");
}

async function tryGenerate(model: string, prompt: string): Promise<GenerationResult | null> {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await ai!.models.generateContent({
        model,
        contents: prompt,
        config: {
          ...(model === PRIMARY_MODEL ? { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } } : {}),
          responseMimeType: "application/json",
        },
      });

      const content = response.text || "";
      return parseGenerationResult(content);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const retryable = message.includes("429") || message.includes("503") || message.includes("quota");

      if (retryable && attempt < 3) {
        await sleep(attempt * 1000);
        continue;
      }

      const modelNotAvailable = message.includes("404") || message.includes("NOT_FOUND");
      if (modelNotAvailable) {
        return null;
      }

      if (retryable) {
        return null;
      }

      throw error;
    }
  }

  return null;
}

function buildPrompt(rawNotes: string) {
  return `
You are an expert HR Specialist and Technical Recruiter.
Based on the following raw notes about a desired role, generate two distinct outputs:

1) A polished, correctly formatted Job Description tailored for LinkedIn.
   Include sections like: About the Role, Responsibilities, Requirements (Hard & Soft Skills), and Benefits.
   Use a professional yet engaging tone.

2) An Interview Guide containing exactly 10 behavioral questions specifically targeting the soft and hard skills mentioned in the new Job Description.
   Each question should include a brief "What to look for" section for the interviewer.

Raw Notes:
"""
${rawNotes}
"""

Return the result as a JSON object with two keys: "jobDescription" and "interviewGuide".
The values should be formatted in Markdown.
`;
}

function parseGenerationResult(content: string): GenerationResult {
  const jsonText = extractJsonObject(content);

  try {
    const parsed = JSON.parse(jsonText) as Partial<GenerationResult>;
    return {
      jobDescription: typeof parsed.jobDescription === "string" ? parsed.jobDescription : "Failed to generate job description.",
      interviewGuide: typeof parsed.interviewGuide === "string" ? parsed.interviewGuide : "Failed to generate interview guide.",
    };
  } catch {
    return {
      jobDescription: "Failed to parse job description from model response.",
      interviewGuide: "Failed to parse interview guide from model response.",
    };
  }
}

function extractJsonObject(content: string) {
  const trimmed = content.trim();

  if (trimmed.startsWith("{")) {
    return trimmed;
  }

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const startIndex = trimmed.indexOf("{");
  const endIndex = trimmed.lastIndexOf("}");

  if (startIndex >= 0 && endIndex > startIndex) {
    return trimmed.slice(startIndex, endIndex + 1);
  }

  return trimmed;
}

function sleep(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}