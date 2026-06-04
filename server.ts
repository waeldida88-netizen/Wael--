import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("GEMINI_API_KEY is not defined. AI features will fall back to local templates.");
  }
} catch (err) {
  console.error("Failed to initialize Google GenAI client:", err);
}

// Simulated data templates
const DEFAULT_MONGODB_CODE = `// MongoDB Connection & Leaders Schema //
const mongoose = require('mongoose');

const connectionString = "mongodb+srv://gov-cluster:******@sovereign-db.mongodb.net/leaders";

const LeadersSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rank: String,
  protocol_level: Number,
  last_active: Date,
  biometric_verified: Boolean
});

module.exports = mongoose.model('Leader', LeadersSchema);`;

const DEFAULT_TAILWIND_CODE = `// Sovereign Tailwind Configuration Rules //
module.exports = {
  theme: {
    extend: {
      colors: {
        royalBlue: '#004ac6',
        diplomaticGold: '#d4af37',
        sovereignWhite: '#faf8ff',
        heavyNavy: '#131b2e'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Amiri', 'sans-serif'],
      }
    }
  }
};`;

const DEFAULT_LAYOUT_CODE = `<!-- Dynamic Sovereign Layout -->
<div class="sovereign-card rounded-xl p-6 shadow-lg bg-white/40 backdrop-blur-md border border-white/20">
  <div class="flex justify-between items-center mb-4">
    <h3 class="text-xl font-bold text-royalBlue">بطاقة بروتوكول القيادات</h3>
    <span class="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full">بروتوكول نشط</span>
  </div>
  <p class="text-sm text-gray-700">مرحباً بك في النظام السيادي للمراسم. يتم تحميل وتنظيم الكود هنا تلقائياً لعمليات النشر السلسة.</p>
</div>`;

// State to store active codes
let currentCodes = {
  mongodb: DEFAULT_MONGODB_CODE,
  tailwind: DEFAULT_TAILWIND_CODE,
  html: DEFAULT_LAYOUT_CODE
};

// State for deployment checklist
let checklist = [
  { id: 'ssl', label: 'SSL Certificate', desc: 'تفعيل شهادة التشفير الآمن للموقع.', checked: true },
  { id: 'db', label: 'Database Connection', desc: 'الربط مع خادم قاعدة بيانات الوزارة.', checked: true },
  { id: 'whatsapp', label: 'WhatsApp API Setup', desc: 'ربط بوابة إرسال الإشعارات التلقائية.', checked: false },
  { id: 'ldap', label: 'LDAP Integration', desc: 'تكامل الدخول الموحد مع أنظمة الوزارة.', checked: false },
];

// Active Server Status properties
let serverStatus = {
  location: "Riyadh DC-01",
  uptime: "99.99%",
  activeServerIndex: 0
};

// API endpoints
app.get("/api/state", (req, res) => {
  res.json({
    codes: currentCodes,
    checklist,
    serverStatus
  });
});

app.post("/api/checklist/toggle", (req, res) => {
  const { id } = req.body;
  const item = checklist.find(c => c.id === id);
  if (item) {
    item.checked = !item.checked;
  }
  res.json({ success: true, checklist });
});

app.post("/api/server/change", (req, res) => {
  const { index } = req.body;
  const locations = [
    { name: "Riyadh DC-01", uptime: "99.99%" },
    { name: "Jeddah DC-02", uptime: "99.95%" },
    { name: "Dammam DC-03", uptime: "99.98%" }
  ];
  if (index >= 0 && index < locations.length) {
    serverStatus.location = locations[index].name;
    serverStatus.uptime = locations[index].uptime;
    serverStatus.activeServerIndex = index;
  }
  res.json({ success: true, serverStatus });
});

app.post("/api/mongodb/test", (req, res) => {
  const random = Math.random() > 0.05; // 95% simulated success
  if (random) {
    res.json({
      success: true,
      message: "تم الاتصال بنجاح بقاعدة البيانات السيادية (gov-cluster.mongodb.net)",
      timestamp: new Date().toISOString()
    });
  } else {
    res.status(500).json({
      success: false,
      message: "فشل الاتصال: خطأ في تأصيل بروتوكول الحماية العسكري للموقع.",
    });
  }
});

app.post("/api/mongodb/sync", (req, res) => {
  res.json({
    success: true,
    syncedCollections: ["Leaders", "ProtocolLevels", "BiometricAssets", "AccessLogs"],
    recordCount: 1482,
    message: "تمت مزامنة الجداول بنجاح مع السحابة الحكومية الآمنة.",
    timestamp: new Date().toISOString()
  });
});

app.post("/api/system/sync", (req, res) => {
  res.json({
    success: true,
    message: "تمت مزامنة جميع الحزم الأمنية وملفات التصدير مع نظام إدارة المواقع المركزي بنجاح.",
    timestamp: new Date().toISOString()
  });
});

// Reset templates to default
app.post("/api/state/reset", (req, res) => {
  currentCodes = {
    mongodb: DEFAULT_MONGODB_CODE,
    tailwind: DEFAULT_TAILWIND_CODE,
    html: DEFAULT_LAYOUT_CODE
  };
  res.json({ success: true, codes: currentCodes });
});

// Dynamic AI-powered generator for custom protocol code with Gemini
app.post("/api/gemini/generate-schema", async (req, res) => {
  const { prompt, fileType } = req.body;
  if (!prompt || !fileType) {
    return res.status(400).json({ error: "Missing required fields: prompt and fileType" });
  }

  // Define instruction based on fileType
  let fileInstruction = "";
  let baseTemplate = "";
  if (fileType === "mongodb") {
    baseTemplate = DEFAULT_MONGODB_CODE;
    fileInstruction = "Return ONLY valid Node.js / Mongoose database schema code file. Use schema names matching sovereign diplomatic protocols, e.g. Leaders, Banquets, Emblems or Invitee protocols. Keep connection string similar to 'mongodb+srv://gov-cluster:******@sovereign-db.mongodb.net/leaders' or prompt related variables. Contain neat comments in Arabic/English.";
  } else if (fileType === "tailwind") {
    baseTemplate = DEFAULT_TAILWIND_CODE;
    fileInstruction = "Return ONLY a valid Tailwind config file in JavaScript (module.exports format). Customize colors, brand, and typography for sovereign protocols. Do not include markdown wraps besides standard formatting, only config code.";
  } else if (fileType === "html") {
    baseTemplate = DEFAULT_LAYOUT_CODE;
    fileInstruction = "Return ONLY elegant HTML code with Tailwind classes representing a component for sovereign protocols (e.g. guest cards, welcome banners, tables, timeline trackers). Must be fully responsive, beautifully localized in Arabic (RTL support).";
  }

  if (!ai) {
    // Return modified template locally if API key is not present
    let modifiedCode = baseTemplate + `\n\n// Generated based on fallback prompt: ${prompt} //`;
    currentCodes[fileType as keyof typeof currentCodes] = modifiedCode;
    return res.json({
      success: true,
      code: modifiedCode,
      note: "Using elegant local generative template (Secret Gemini API key config is missing or pending)."
    });
  }

  try {
    const model = "gemini-3.5-flash";
    const systemInstruction = `You are a Senior Sovereignty Protocol Developer and Code Architect.
    Generate clean, production-ready, beautiful code based on the user's requirements.
    ${fileInstruction}
    CRITICAL: Output ONLY the raw code. DO NOT wrap the output in markdown codeblocks (e.g. \`\`\`javascript ... \`\`\`), do not include any explanatory introduction, and do not provide text summaries before or after. Just output the actual code file contents.`;

    const response = await ai.models.generateContent({
      model,
      contents: `Create a custom file content tailored for this protocol requirement: "${prompt}"`,
      config: {
        systemInstruction,
        temperature: 0.2,
      }
    });

    let generatedText = response.text || "";
    // Clean up if the model ignored instructions and wrapped in code blocks
    generatedText = generatedText.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "").trim();

    if (generatedText) {
      currentCodes[fileType as keyof typeof currentCodes] = generatedText;
      res.json({
        success: true,
        code: generatedText
      });
    } else {
      throw new Error("Empty response received from Gemini.");
    }
  } catch (err: any) {
    console.error("Gemini schema generator failed:", err);
    res.status(500).json({
      error: "Failed to generate sovereign code via Gemini",
      details: err?.message || err
    });
  }
});

// Dynamic download endpoint
app.get("/api/download/:fileType", (req, res) => {
  const { fileType } = req.params;
  const validTypes = ["mongodb", "tailwind", "html"];
  if (!validTypes.includes(fileType)) {
    return res.status(400).send("Invalid file type requested.");
  }

  const code = currentCodes[fileType as keyof typeof currentCodes];
  let filename = "mongodb.js";
  let mimeType = "application/javascript";
  
  if (fileType === "tailwind") {
    filename = "tailwind.config.js";
  } else if (fileType === "html") {
    filename = "layout.html";
    mimeType = "text/html";
  }

  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Type", mimeType);
  res.send(code);
});

// Serve frontend
async function startServer() {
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
    console.log(`[Sovereign Developer Hub Server] listening on http://localhost:${PORT}`);
  });
}

startServer();
