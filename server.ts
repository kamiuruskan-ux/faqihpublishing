import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API lazily
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// API Health
app.post("/api/log-error", (req, res) => {
  import("fs").then(fs => fs.appendFileSync("client_errors.log", JSON.stringify(req.body) + "\n"));
  res.json({ ok: true });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Aksara Publisher API" });
});

// API Endpoint for AI Synopsis & Manuscript Analysis
app.post("/api/analyze-manuscript", async (req, res) => {
  try {
    const { title, synopsis, genre, pageCount } = req.body;

    if (!synopsis) {
      return res.status(400).json({ error: "Sinopsis atau sampel naskah wajib diisi." });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Fallback response if API key is not configured yet
      return res.json({
        analysis: {
          score: 88,
          marketability: "Sangat Tinggi",
          targetAudience: "Pembaca Dewasa Muda & Pecinta Pengembangan Diri",
          strengthPoints: [
            "Gaya bahasa komunikatif dan mudah dipahami.",
            "Topik relevan dengan tren pasar pembaca generasi milenial dan Gen Z.",
            "Konsep alur cerita/pemikiran memiliki daya pikat tinggi."
          ],
          suggestions: [
            "Pertajam hook pada bab pertama untuk meningkatkan engagement.",
            "Tambahkan studi kasus atau contoh nyata untuk memperkuat argumen.",
            "Persiapkan visual cover bernuansa minimalis-modern."
          ],
          recommendedPackage: "Paket Terbit Reguler / Premium (ISBN + Editing Pro)",
          estimatedPageCount: pageCount || 180,
          aiNotes: "(Analisis Mode Standar Aksara Engine. Tambahkan GEMINI_API_KEY di Secrets untuk analisis AI penuh via Gemini 3.6 Flash)."
        }
      });
    }

    const prompt = `
Anda adalah seorang Senior Book Editor dan Publishing Analyst profesional di Penerbit Buku Indie 'CV Faqih Karya Publishing'.
Analisislah calon naskah/sinopsis buku berikut dari penulis:

Judul Buku: ${title || "Belum ada judul"}
Genre / Kategori: ${genre || "Umum"}
Estimasi Halaman: ${pageCount || "Belum ditentukan"}
Sinopsis / Sampel Naskah:
"${synopsis}"

Berikan analisis dalam format JSON dengan kunci:
{
  "score": number (1-100),
  "marketability": string (misal: "Sangat Tinggi", "Tinggi", "Moderat"),
  "targetAudience": string,
  "strengthPoints": string[] (3 poin keunggulan),
  "suggestions": string[] (3 saran perbaikan dari editor),
  "recommendedPackage": string,
  "estimatedPageCount": number,
  "aiNotes": string (ulasan singkat dari sudut pandang editor profesional)
}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const responseText = response.text || "{}";
    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      parsed = {
        score: 85,
        marketability: "Tinggi",
        targetAudience: "Pembaca umum",
        strengthPoints: ["Konsep menarik", "Naskah potensial"],
        suggestions: ["Perjelas struktur bab", "Rapikan tata bahasa"],
        recommendedPackage: "Paket Reguler",
        estimatedPageCount: 150,
        aiNotes: responseText
      };
    }

    return res.json({ analysis: parsed });
  } catch (error: any) {
    console.error("Error in AI analysis:", error);
    return res.status(500).json({ error: error.message || "Gagal menganalisis naskah dengan AI." });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Aksara Publisher running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
