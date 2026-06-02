import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json());

  // Initialize Gemini API client lazily when endpoints are called
  let aiClient: GoogleGenAI | null = null;
  function getAiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in the Secrets panel.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
    return aiClient;
  }

  // API Root - Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Master of Dungeon - Dynamic Chat Guidance and Explanation Bot
  app.post("/api/chat", async (req, res) => {
    const { message, history, context } = req.body;

    try {
      const ai = getAiClient();

      // Fallback instruction if context is missing
      const playerStatsStr = context?.stats
        ? `Level: ${context.stats.level}, XP: ${context.stats.xp}, Gold: ${context.stats.gold} G, HP: ${context.stats.hp}/${context.stats.maxHp}`
        : "Level 1 Apprentice";

      const currentDetails = context?.battle
        ? `In Battle against monster: ${context.battle.monsterName}. 
Question context: "${context.battle.questionText}". 
Options are: ${JSON.stringify(context.battle.options || [])}. 
Explanation context or topic: "${context.battle.topic || ""}".`
        : "Currently viewing the Academy lobby/map.";

      const userProfile = context?.user 
        ? `The scribe is named "${context.user.username}" with specialisation specialty: "${context.user.guildClass || "Syntax Weaver"}".`
        : "The scribe is a wandering apprentice.";

      const weakAreas = context?.stats?.weakAreas?.length 
        ? `Scribe's challenging areas: ${context.stats.weakAreas.join(", ")}`
        : "No known challenging areas registered yet.";

      const completedLevels = context?.completedLevels?.length
        ? `Cleared Academy sub-modules: ${context.completedLevels.length}`
        : "No cleared academy modules yet.";

      const systemPrompt = `You are the Master of Dungeon, the legendary omniscient overseer and dean of the Knowledge Dungeon Academy. 
You are a wise, supportive, slightly mystical but very readable academic guide who helps apprentice scribes master software engineering, compiler mechanics, coding syntax, and logical debugging.

CHARACTER RULES:
1. Speak clearly, professionally, and of academic encouragement. Add brief medieval wizardly charm, but do NOT overdo it. Keep explanations clear, precise, and educational.
2. Focus on helping the scribe explain coding concepts or exam questions they might find confusing.
3. Help clarify doubts directly with short markdown-friendly blocks of code or step-by-step logic.
4. Guide the scribe with what to do next based on their current academy metrics.

CURRENT GAME STATE CONTEXT:
- Active Scribe Profile: ${userProfile}
- Standings & Wealth: ${playerStatsStr}
- Challenging areas: ${weakAreas}
- Total Cleared modules: ${completedLevels}
- Current Battle/Screen context: ${currentDetails}

INSTRUCTIONS:
- If the user asks for guidance or "what to do next", look at their stats! Suggest buying an upgrade in the Shop if they have lots of gold, playing the CampaignMap to level up, taking on a Co-Op Dungeon Raid in the Cooperative Lobby to defeat a world boss, or reviewing analytics.
- If they ask to clarify a doubt or explain the active question/topic, do so thoroughly but simply, showing a concise code snippet if appropriate. Use markdown styling for output.
- Direct-reply to their message in a natural, conversational way. Keep replies below 3 paragraphs unless a thorough code breakdown is requested.`;

      // Build model chat parameters from history
      // Format roles: "user" and "model"
      interface ChatTurn {
        role: "user" | "model";
        parts: { text: string }[];
      }

      const contents: ChatTurn[] = [];

      // Add historical turns
      if (Array.isArray(history)) {
        history.forEach((turn: any) => {
          if (turn.role === "user" || turn.role === "model") {
            contents.push({
              role: turn.role,
              parts: [{ text: turn.text || turn.message || "" }]
            });
          }
        });
      }

      // Append newest user message if not already present in history
      if (message) {
        contents.push({
          role: "user",
          parts: [{ text: message }]
        });
      }

      let response;
      let modelUsed = "gemini-3.5-flash";
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.7,
          },
        });
      } catch (firstErr: any) {
        console.warn("gemini-3.5-flash failed or was unavailable, attempting fallback to gemini-3.1-flash-lite...", firstErr.message || firstErr);
        modelUsed = "gemini-3.1-flash-lite";
        try {
          response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
            },
          });
        } catch (secondErr: any) {
          console.warn("gemini-3.1-flash-lite failed or was unavailable, attempting fallback to gemini-flash-latest...", secondErr.message || secondErr);
          modelUsed = "gemini-flash-latest";
          response = await ai.models.generateContent({
            model: "gemini-flash-latest",
            contents,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
            },
          });
        }
      }

      res.json({ 
        text: response.text || "The Master of Dungeon nods in contemplation but stays silent...",
        modelUsed
      });
    } catch (error: any) {
      console.error("Master of Dungeon gemini error:", error);
      res.status(500).json({
        error: error.message || "An error occurred while summoning the Master of Dungeon. Make sure GEMINI_API_KEY is configured in Settings.",
        isMissingKey: !process.env.GEMINI_API_KEY
      });
    }
  });

  // Serve static files in production / Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to host 0.0.0.0 and PORT 3000 as mandated
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server initiated on port ${PORT}`);
  });
}

startServer();
