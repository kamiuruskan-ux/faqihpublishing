import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { db } from "./src/db/index.js";
import { books, bookProjects, publishingPackages, royaltyRecords, siteCmsConfig } from "./src/db/schema.js";

dotenv.config();

import fs from "fs";

const app = express();
const PORT = 3000;

// Set high limits so base64 and document uploads do not get rejected
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  } catch (e) {
    console.warn("Failed to create uploads directory:", e);
  }
}

// Serve uploaded files statically
app.use("/uploads", express.static(UPLOADS_DIR));

// Clean up files older than 90 days (3 months)
function cleanupOldUploads() {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) return;
    const now = Date.now();
    const maxAgeMs = 90 * 24 * 60 * 60 * 1000; // 90 days (3 months)
    const files = fs.readdirSync(UPLOADS_DIR);
    for (const file of files) {
      const filePath = path.join(UPLOADS_DIR, file);
      const stat = fs.statSync(filePath);
      if (stat.isFile() && (now - stat.mtimeMs > maxAgeMs)) {
        fs.unlinkSync(filePath);
        console.log(`[Storage Retention] Auto-removed file older than 3 months: ${file}`);
      }
    }
  } catch (e) {
    console.warn("Upload cleanup check notice:", e);
  }
}

// Run cleanup on startup and once every 24 hours
cleanupOldUploads();
setInterval(cleanupOldUploads, 24 * 60 * 60 * 1000);

const SERVER_STORAGE_PATH = path.join(process.cwd(), "server_storage.json");

function loadServerStorage() {
  try {
    if (fs.existsSync(SERVER_STORAGE_PATH)) {
      const content = fs.readFileSync(SERVER_STORAGE_PATH, "utf-8");
      return JSON.parse(content);
    }
  } catch (e) {
    console.warn("Failed to load server_storage.json:", e);
  }
  return null;
}

function saveServerStorage(data: any) {
  try {
    const existing = loadServerStorage() || {};
    const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
    fs.writeFileSync(SERVER_STORAGE_PATH, JSON.stringify(updated, null, 2), "utf-8");
    return updated;
  } catch (e) {
    console.warn("Failed to save server_storage.json:", e);
    return null;
  }
}

// Get all data
app.get("/api/data", async (req, res) => {
  try {
    if (process.env.SQL_HOST) {
      const [
        booksData,
        projectsData,
        packagesData,
        royaltiesData,
        cmsData
      ] = await Promise.all([
        db.select().from(books),
        db.select().from(bookProjects),
        db.select().from(publishingPackages),
        db.select().from(royaltyRecords),
        db.select().from(siteCmsConfig)
      ]);
      
      if (booksData.length > 0 || projectsData.length > 0) {
        return res.json({
          books: booksData,
          projects: projectsData,
          packages: packagesData,
          royalties: royaltiesData,
          cms: cmsData[0] || null
        });
      }
    }

    const stored = loadServerStorage();
    if (stored) {
      return res.json(stored);
    }

    res.json({
      books: null,
      projects: null,
      packages: null,
      royalties: null,
      cms: null,
      articles: null,
      orders: null
    });
  } catch (error: any) {
    console.warn("API data GET notice, returning server_storage fallback:", error.message);
    const stored = loadServerStorage() || {};
    res.json(stored);
  }
});

app.post("/api/data", async (req, res) => {
  try {
    const { books: newBooks, projects, packages, royalties, cms, articles, orders } = req.body;
    
    if (process.env.SQL_HOST) {
      await db.transaction(async (tx) => {
        if (newBooks) {
          await tx.delete(books);
          if (newBooks.length > 0) {
            await tx.insert(books).values(newBooks);
          }
        }
        if (projects) {
          await tx.delete(bookProjects);
          if (projects.length > 0) {
            await tx.insert(bookProjects).values(projects);
          }
        }
        if (packages) {
          await tx.delete(publishingPackages);
          if (packages.length > 0) {
            await tx.insert(publishingPackages).values(packages);
          }
        }
        if (royalties) {
          await tx.delete(royaltyRecords);
          if (royalties.length > 0) {
            await tx.insert(royaltyRecords).values(royalties);
          }
        }
        if (cms) {
          await tx.delete(siteCmsConfig);
          await tx.insert(siteCmsConfig).values(cms);
        }
      });
    }

    // Always keep server_storage.json updated as fallback
    const payload: any = {};
    if (newBooks !== undefined) payload.books = newBooks;
    if (projects !== undefined) payload.projects = projects;
    if (packages !== undefined) payload.packages = packages;
    if (royalties !== undefined) payload.royalties = royalties;
    if (cms !== undefined) payload.cms = cms;
    if (articles !== undefined) payload.articles = articles;
    if (orders !== undefined) payload.orders = orders;

    saveServerStorage(payload);

    res.json({ success: true, message: "Data tersimpan online di server pusat" });
  } catch (error: any) {
    console.warn("API data POST notice, saving to server_storage:", error.message);
    const payload: any = {};
    if (req.body.books !== undefined) payload.books = req.body.books;
    if (req.body.projects !== undefined) payload.projects = req.body.projects;
    if (req.body.packages !== undefined) payload.packages = req.body.packages;
    if (req.body.royalties !== undefined) payload.royalties = req.body.royalties;
    if (req.body.cms !== undefined) payload.cms = req.body.cms;
    if (req.body.articles !== undefined) payload.articles = req.body.articles;
    if (req.body.orders !== undefined) payload.orders = req.body.orders;

    saveServerStorage(payload);
    res.json({ success: true, message: "Data tersimpan di server fallback" });
  }
});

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

// Dedicated File Upload with 3-Month Retention Management
app.post("/api/upload", async (req, res) => {
  try {
    const { fileName, fileData, category = "files" } = req.body;
    if (!fileName || !fileData) {
      return res.status(400).json({ error: "fileName and fileData are required" });
    }

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    // Sanitize file name and create timestamped unique name
    const sanitizedName = String(fileName).replace(/[^a-zA-Z0-9_.-]/g, "_");
    const timestamp = Date.now();
    const uniqueFileName = `${category}_${timestamp}_${sanitizedName}`;
    const filePath = path.join(UPLOADS_DIR, uniqueFileName);

    let buffer: Buffer;
    const matches = typeof fileData === "string" ? fileData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/) : null;
    if (matches && matches.length === 3) {
      buffer = Buffer.from(matches[2], "base64");
    } else {
      buffer = Buffer.from(fileData, "base64");
    }

    fs.writeFileSync(filePath, buffer);

    const uploadedAt = new Date().toISOString();
    // 3 months = 90 days retention window
    const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    const fileUrl = `/uploads/${uniqueFileName}`;

    res.json({
      success: true,
      url: fileUrl,
      fileName: sanitizedName,
      uploadedAt,
      expiresAt,
      retentionDays: 90,
      message: "Berkas berhasil disimpan di server (masa simpan aktif 3 bulan / 90 hari)"
    });
  } catch (err: any) {
    console.error("Upload API Error:", err);
    res.status(500).json({ error: err.message || "Failed to upload file" });
  }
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

// Direct RajaOngkir Proxy Route
app.post("/api/rajaongkir/cost", async (req, res) => {
  try {
    const { apiKey: customKey, apiType = "starter", origin = "501", destination, weight, courier = "jne" } = req.body;
    const apiKey = customKey || process.env.RAJAONGKIR_API_KEY;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        message: "RajaOngkir API Key belum dikonfigurasi. Menggunakan kalkulator database presisi lokal.",
        isSimulated: true
      });
    }

    const endpoint = apiType === "pro"
      ? "https://pro.rajaongkir.com/api/cost"
      : "https://api.rajaongkir.com/starter/cost";

    const params = new URLSearchParams({
      origin,
      destination,
      weight: String(weight || 1000),
      courier
    });

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "key": apiKey,
        "content-type": "application/x-www-form-urlencoded"
      },
      body: params,
      signal: AbortSignal.timeout(4000)
    });

    const data: any = await response.json();

    if (data?.rajaongkir?.status?.code === 200) {
      return res.json({
        success: true,
        results: data.rajaongkir.results,
        isSimulated: false
      });
    } else {
      return res.json({
        success: false,
        message: data?.rajaongkir?.status?.description || "Gagal menghubungi API RajaOngkir",
        isSimulated: true
      });
    }
  } catch (err: any) {
    const isTimeout = err.name === 'TimeoutError' || err.message?.includes('Timeout') || err.message?.includes('fetch failed');
    if (isTimeout) {
      console.warn("RajaOngkir Proxy: Live API request timed out or unavailable. Falling back to local precision database.");
    } else {
      console.error("RajaOngkir Proxy Error:", err.message || err);
    }
    return res.json({
      success: false,
      message: "Server RajaOngkir tidak dapat dijangkau saat ini. Menggunakan kalkulator database presisi lokal.",
      isSimulated: true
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
