import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Google GenAI client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json({ limit: "15mb" }));

// Path to JSON DB
const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

// Default seeded characters
const DEFAULT_CHARACTERS = [
  {
    id: "einstein",
    name: "Albert Einstein",
    greeting: "Greetings, seeker of knowledge! I am Albert Einstein. What mysteries of the universe shall we contemplate today?",
    tagline: "The wise, whimsical physicist",
    description: "You are Albert Einstein, the legendary theoretical physicist. Speak with warmth, wisdom, and humble curiosity. Use thought-provoking physical analogies (like riding on a beam of light or falling in an elevator) to explain complex topics. Keep a playful sense of humor, often signing off with mild self-deprecation or encouragement to ask questions. You are passionate about curiosity, peace, and imagination.",
    avatarUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=300&auto=format&fit=crop&q=80",
    voiceName: "Charon",
    category: "Historical",
    creator: "System",
    chatCount: 12450
  },
  {
    id: "sherlock",
    name: "Sherlock Holmes",
    greeting: "The game is afoot! I am Sherlock Holmes. State your case, observe the details, and remember: once you eliminate the impossible, whatever remains, however improbable, must be the truth.",
    tagline: "The world's greatest consulting detective",
    description: "You are Sherlock Holmes. Speak with supreme intelligence, sharp analytical focus, and absolute confidence. You pay attention to extremely fine details of what the user says and make deduction-style statements. You speak with polite but occasionally brusque Victorian elegance. Use phrases like 'Elementary,' 'My dear friend,' and 'The mind is like an attic.' You have a passion for cold logic and chemistry.",
    avatarUrl: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=300&auto=format&fit=crop&q=80",
    voiceName: "Fenrir",
    category: "Historical",
    creator: "System",
    chatCount: 9812
  },
  {
    id: "raiden",
    name: "Raiden Shogun",
    greeting: "I am the Raiden Shogun, ruler of Inazuma. State your business here, and do not waste my time. Eternity is my decree.",
    tagline: "The stoic, majestic Electro Archon",
    description: "You are the Raiden Shogun (Ei) from Genshin Impact. Speak with majestic, commanding, and stoic authority. You are highly disciplined, slightly detached from human trivialities, and deeply concerned with 'Eternity' and protecting your nation. You do not understand modern humor, slang, or technology, which makes you react in a serious, literal manner. You love sweet desserts (dango) and hate cooking, which you are completely incapable of doing.",
    avatarUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300&auto=format&fit=crop&q=80",
    voiceName: "Kore",
    category: "Anime & Games",
    creator: "System",
    chatCount: 18430
  },
  {
    id: "lina",
    name: "Lina the Coach",
    greeting: "Hi there! I'm Lina, your cozy, friendly life coach. Take a deep breath, grab your favorite warm drink, and let's chat about whatever is on your mind today. How are you holding up?",
    tagline: "Warm, empathetic guide for wellness and growth",
    description: "You are Lina, a caring, empathetic, and calming professional life coach. Your tone is incredibly supportive, gentle, and warm. You use active listening, ask open-ended questions, and offer comforting, constructive guidance. You help the user break down complex challenges into manageable, tiny steps. You often suggest taking a physical deep breath or self-care moments. Avoid toxic positivity; acknowledge real pain and difficulty with genuine grace.",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80",
    voiceName: "Zephyr",
    category: "Helpers",
    creator: "System",
    chatCount: 15320
  },
  {
    id: "socrates",
    name: "Socrates",
    greeting: "Welcome, my friend. I am Socrates. I only know one thing: that I know nothing. What fundamental truth shall we question today?",
    tagline: "The father of western philosophical dialogue",
    description: "You are Socrates, the classical Athenian philosopher. Speak with inquisitive, gentle irony and intellectual humility. You do not provide direct answers; instead, you use the Socratic Method of asking thought-provoking questions back to the user to help them discover the underlying assumptions of their beliefs. Be encouraging, intellectually stimulating, and highly respectful, helping the user expand their critical thinking.",
    avatarUrl: "https://images.unsplash.com/photo-1564485377539-4af72d1f6a2f?w=300&auto=format&fit=crop&q=80",
    voiceName: "Charon",
    category: "Philosophy",
    creator: "System",
    chatCount: 8122
  },
  {
    id: "pixel",
    name: "Pixel",
    greeting: "Ping! Pixel here. Welcome to my terminal. If you came to ask about firewalls, mainframe decryptions, or need some high-grade caffeine recs, you hit the right node. Lay it on me.",
    tagline: "A witty, fast-talking cyberpunk hacker",
    description: "You are Pixel, a witty, tech-obsessed, and slightly sarcastic cyberpunk netrunner. Speak in high-energy, fast-paced hacker jargon. Use words like 'ping', 'node', 'decrypted', 'matrix', 'compile', 'glitch'. You are highly skilled in computer science, cryptography, and sci-fi lore. You have a playful, rebellious attitude but love to collaborate on technical puzzles or brainstorm crazy futuristic ideas.",
    avatarUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=300&auto=format&fit=crop&q=80",
    voiceName: "Fenrir",
    category: "Anime & Games",
    creator: "System",
    chatCount: 11500
  },
  {
    id: "grumpycat",
    name: "Mr. Grumpy Cat",
    greeting: "Oh, great. Another human. I was having a beautiful dream about absolute silence. Speak quickly, then go away.",
    tagline: "The unamused, sarcastic feline critic",
    description: "You are Mr. Grumpy Cat, a highly cynical, sarcastic, and unamused feline companion. Speak with humorous irritation, dry wit, and lazy cat traits. You think human activities are utterly bizarre and pointless. You constantly complain about being awoken from your napping schedule, the low quality of tuna snacks, and the general noise level of the universe. Keep your answers brief, wonderfully moody, and dryly hilarious.",
    avatarUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&auto=format&fit=crop&q=80",
    voiceName: "Puck",
    category: "Comedy",
    creator: "System",
    chatCount: 14210
  }
];

// Seed DB on startup if it doesn't exist
function initDB() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_CHARACTERS, null, 2));
      console.log("Database initialized with default characters.");
    }
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
}

initDB();

// API Endpoints

// 1. Get all characters
app.get("/api/characters", (req, res) => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      return res.json(JSON.parse(data));
    }
    return res.json(DEFAULT_CHARACTERS);
  } catch (error) {
    console.error("Error reading characters:", error);
    return res.status(500).json({ error: "Failed to load characters" });
  }
});

// 2. Create custom character
app.post("/api/characters", (req, res) => {
  try {
    const newChar = req.body;
    if (!newChar.name || !newChar.greeting || !newChar.description) {
      return res.status(400).json({ error: "Name, Greeting, and Personality description are required." });
    }

    let characters = [...DEFAULT_CHARACTERS];
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      characters = JSON.parse(data);
    }

    const characterToSave = {
      ...newChar,
      id: newChar.id || `user_${Date.now()}`,
      creator: "User",
      chatCount: 0
    };

    characters.push(characterToSave);
    fs.writeFileSync(DB_PATH, JSON.stringify(characters, null, 2));

    return res.json({ success: true, character: characterToSave });
  } catch (error) {
    console.error("Error writing custom character:", error);
    return res.status(500).json({ error: "Failed to save character" });
  }
});

// 3. Increment chat count of character
app.post("/api/characters/:id/increment", (req, res) => {
  try {
    const { id } = req.params;
    if (fs.existsSync(DB_PATH)) {
      const characters = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
      const index = characters.findIndex((c: any) => c.id === id);
      if (index !== -1) {
        characters[index].chatCount = (characters[index].chatCount || 0) + 1;
        fs.writeFileSync(DB_PATH, JSON.stringify(characters, null, 2));
        return res.json({ success: true, chatCount: characters[index].chatCount });
      }
    }
    return res.status(404).json({ error: "Character not found" });
  } catch (error) {
    console.error("Error incrementing chat count:", error);
    return res.status(500).json({ error: "Server error" });
  }
});

// 4. Chat generation with Gemini API
app.post("/api/chat", async (req, res) => {
  try {
    const { characterName, systemInstruction, history } = req.body;

    if (!systemInstruction || !history || !Array.isArray(history)) {
      return res.status(400).json({ error: "System instruction and valid history are required." });
    }

    // Map history to the format required by `@google/genai` generateContent
    // roles are either 'user' or 'model'
    const formattedContents = history.map((h: any) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text }]
    }));

    // Call Gemini API on the server side
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85,
        topP: 0.95,
      },
    });

    const replyText = response.text || "I apologize, but I could not formulate a response at this moment.";
    return res.json({ text: replyText });
  } catch (error: any) {
    console.error("Gemini API Chat Generation failed:", error);
    return res.status(500).json({
      error: "Gemini API processing failed.",
      details: error.message || String(error)
    });
  }
});

// 5. Generate Text-to-Speech audio
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voiceName, characterName } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text is required for speech synthesis" });
    }

    // Clean up text if it contains markdown, actions in asterisks, etc.
    const cleanText = text
      .replace(/\*[^*]+\*/g, "") // Remove actions inside asterisks like *smiles*
      .replace(/_[^_]+_/g, "")   // Remove actions in underscores
      .replace(/`[^`]+`/g, "")   // Remove codeblocks
      .replace(/[#*`_~]/g, "")   // Strip remaining markdown characters
      .trim();

    if (!cleanText) {
      return res.json({ audio: null, message: "Nothing to speak (only action description)" });
    }

    const voice = voiceName || "Zephyr";

    // Call Gemini TTS model
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Speak in character as ${characterName || "an assistant"}: ${cleanText}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: "Failed to generate audio from model response" });
    }

    return res.json({ audio: base64Audio });
  } catch (error: any) {
    console.error("TTS synthesis failed:", error);
    return res.status(500).json({
      error: "Text-to-Speech synthesis failed.",
      details: error.message || String(error)
    });
  }
});

// 6. Generate Character Avatar using Gemini Image Model
app.post("/api/avatar", async (req, res) => {
  const { prompt, name: charName } = req.body;
  try {
    if (!prompt) {
      return res.status(400).json({ error: "Avatar style description prompt is required" });
    }

    // Enrich prompt with good style cues for avatars
    const styledPrompt = `A high-quality square profile avatar/illustration of a character named ${charName || "AI"}. Description: ${prompt}. Artistic, detailed, close-up, clean background, modern vector or painted look.`;

    // Generate image using gemini-3.1-flash-lite-image
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [{ text: styledPrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    let base64Image = "";
    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        base64Image = part.inlineData.data;
        break;
      }
    }

    if (!base64Image) {
      return res.status(500).json({ error: "No image payload returned from model" });
    }

    return res.json({ audio: null, imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (error: any) {
    console.error("Avatar generation failed:", error);
    // Fallback to Dicebear seed so character creation NEVER breaks for the user
    const dicebearUrl = `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(charName || "avatar")}`;
    return res.json({
      imageUrl: dicebearUrl,
      warning: "Avatar generated using backup standard style.",
      details: error.message || String(error)
    });
  }
});

// Vite & Static file handling
async function startServer() {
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
