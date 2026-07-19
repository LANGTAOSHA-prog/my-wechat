import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up Google Gen AI with the environment key
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json({ limit: '15mb' }));

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// AI Mini Program Generator / Editor API
app.post("/api/gemini/generate", async (req: express.Request, res: express.Response) => {
  try {
    const { prompt, currentFiles, activeFile, action } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "Prompt is required." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ 
        error: "GEMINI_API_KEY is not configured in the application environment. Please configure it in the Secrets panel." 
      });
      return;
    }

    const systemInstruction = `You are an expert WeChat Mini Program (微信小程序) developer and code generator.
Your task is to create, edit, or extend a WeChat Mini Program project based on the user's request.

WeChat Mini Program structure rules:
1. 'app.json' must list all active pages in the "pages" array (e.g. ["pages/index/index", "pages/logs/logs"]).
2. Pages have 4 files: .wxml (XML layout), .wxss (CSS style), .js (logic), .json (page config).
3. The root configuration must contain 'app.json', 'app.js', 'app.wxss'.
4. Do NOT use HTML tags in .wxml. Use standard WeChat components:
   - <view> (like div)
   - <text> (like span)
   - <button> (with bindtap attribute)
   - <image src="..." mode="...">
   - <input value="{{value}}" bindinput="onInput" placeholder="...">
   - <scroll-view scroll-y="true">
   - <swiper>, <swiper-item>
   - <block wx:if="{{condition}}">, <block wx:for="{{list}}" wx:key="index">
5. In page .js files, use the standard Page({ data: {...}, onLoad: function() {...}, methods }) structure. Use 'this.setData({ key: value })' to modify data.
6. In page .wxss files, use standard CSS. Note that wxss supports rpx unit (responsive pixel, where screen width is 750rpx).

Based on the user's request, analyze the current project files (provided as context) and return either modified or brand new files. 
You MUST return the COMPLETE file contents. Do not truncate.
Keep explanations brief, user-oriented, and in Chinese.`;

    const formattedContext = currentFiles 
      ? `Here are the current files in the WeChat Mini Program project:\n${Object.entries(currentFiles).map(([path, content]) => `--- File: ${path} ---\n${content}\n`).join("\n")}`
      : "No files exist in the project yet.";

    const activeFileInfo = activeFile ? `The user is currently editing the file: "${activeFile}"\n` : "";
    const actionInfo = action ? `The requested action is: "${action}"\n` : "";

    const userPrompt = `${actionInfo}${activeFileInfo}User Prompt/Instruction: "${prompt}"\n\n${formattedContext}\n\nPlease generate the appropriate files to fulfill this request. Return the modified or created files.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: {
              type: Type.STRING,
              description: "A brief, clear explanation in Chinese of the changes or code generated."
            },
            files: {
              type: Type.ARRAY,
              description: "The list of files to update or create.",
              items: {
                type: Type.OBJECT,
                properties: {
                  path: {
                    type: Type.STRING,
                    description: "The full relative file path, e.g. 'pages/index/index.wxml' or 'app.json'."
                  },
                  content: {
                    type: Type.STRING,
                    description: "The complete, unabridged content of the file."
                  }
                },
                required: ["path", "content"]
              }
            }
          },
          required: ["explanation", "files"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini API.");
    }

    const result = JSON.parse(text);
    res.json(result);

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({ 
      error: error?.message || "An error occurred while generating code with AI." 
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] WeChat simulator backend listening on port ${PORT}`);
  });
}

startServer();
