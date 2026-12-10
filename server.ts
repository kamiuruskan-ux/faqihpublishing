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

// Serve covers and author photos statically
const PUBLIC_COVERS_DIR = path.join(process.cwd(), "public", "covers");
const PUBLIC_AUTHORS_DIR = path.join(process.cwd(), "public", "authors");
if (fs.existsSync(PUBLIC_COVERS_DIR)) {
  app.use("/covers", express.static(PUBLIC_COVERS_DIR));
}
if (fs.existsSync(PUBLIC_AUTHORS_DIR)) {
  app.use("/authors", express.static(PUBLIC_AUTHORS_DIR));
}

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
        const safeProjects = projectsData.map(({ authorPassword, ...rest }: any) => rest);
        const rawCms = cmsData[0] ? { ...(cmsData[0] as any) } : null;
        if (rawCms && rawCms.adminPassword) {
          delete rawCms.adminPassword;
        }
        return res.json({
          books: booksData,
          projects: safeProjects,
          packages: packagesData,
          royalties: royaltiesData,
          cms: rawCms
        });
      }
    }

    const stored = loadServerStorage();
    if (stored) {
      const safeStored = { ...stored };
      if (safeStored.cms && safeStored.cms.adminPassword) {
        const { adminPassword, ...safeCms } = safeStored.cms;
        safeStored.cms = safeCms;
      }
      if (Array.isArray(safeStored.projects)) {
        safeStored.projects = safeStored.projects.map(({ authorPassword, ...rest }: any) => rest);
      }
      return res.json(safeStored);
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
    const safeStored = { ...stored };
    if (safeStored.cms && safeStored.cms.adminPassword) {
      const { adminPassword, ...safeCms } = safeStored.cms;
      safeStored.cms = safeCms;
    }
    res.json(safeStored);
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

// Explicit item deletion in server fallback storage
app.post("/api/data/delete", (req, res) => {
  try {
    const { collection: colName, id } = req.body;
    if (!colName || !id) return res.status(400).json({ error: "Missing collection or id" });

    const storage = loadServerStorage() || {};
    const mapColToKey: Record<string, string> = {
      'books': 'books',
      'book_projects': 'projects',
      'publishing_packages': 'packages',
      'royalty_records': 'royalties',
      'articles': 'articles',
      'book_orders': 'orders'
    };
    const storageKey = mapColToKey[colName];
    if (storageKey && Array.isArray(storage[storageKey])) {
      storage[storageKey] = storage[storageKey].filter((item: any) => String(item.id) !== String(id));
      saveServerStorage(storage);
    }
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Admin Secure Authentication Endpoint
app.post("/api/admin/login", (req, res) => {
  try {
    const { email, password } = req.body;
    if (!password) {
      return res.status(400).json({ success: false, error: "Kata sandi wajib diisi" });
    }
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password).trim();

    const stored = loadServerStorage() || {};
    const configuredPass = stored.cms?.adminPassword || process.env.ADMIN_PASSWORD || "admin";
    const configuredSuperAdminPass = process.env.SUPERADMIN_PASSWORD || configuredPass;

    const isSuperAdmin = (cleanEmail === "superadmin@faqihpublishing.com" || cleanEmail === "superadmin") &&
      (cleanPass === configuredSuperAdminPass);

    const isAdmin = (cleanEmail === "admin@faqihpublishing.com" || cleanEmail === "admin") &&
      (cleanPass === configuredPass);

    if (isSuperAdmin) {
      return res.json({ success: true, role: "superadmin", email: "superadmin@faqihpublishing.com" });
    }
    if (isAdmin) {
      return res.json({ success: true, role: "admin", email: "admin@faqihpublishing.com" });
    }

    return res.status(401).json({ success: false, error: "Username atau kata sandi admin tidak cocok." });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Author Authentication Endpoint (server-side verification without exposing passwords)
app.post("/api/author/login", (req, res) => {
  try {
    const { identifier, password } = req.body;
    const cleanInput = String(identifier || "").trim().toLowerCase();
    const cleanPass = String(password || "").trim();

    if (!cleanInput || !cleanPass) {
      return res.status(400).json({ success: false, error: "Email/Nomor Proyek dan kata sandi wajib diisi." });
    }

    const stored = loadServerStorage() || {};
    const allProjects = Array.isArray(stored.projects) ? stored.projects : [];
    const match = allProjects.find((p: any) =>
      String(p.projectNumber || "").toLowerCase() === cleanInput ||
      String(p.authorEmail || "").toLowerCase() === cleanInput
    );

    if (!match) {
      return res.status(404).json({ success: false, error: "Akun Penulis / Nomor Proyek tidak ditemukan." });
    }

    const expectedPassword = String(match.authorPassword || "123456");
    if (cleanPass !== expectedPassword) {
      return res.status(401).json({ success: false, error: "Kata sandi yang Anda masukkan salah." });
    }

    return res.json({
      success: true,
      session: {
        role: "author",
        email: match.authorEmail,
        authorName: match.authorName,
        projectNumber: match.projectNumber
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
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

// API Health & Bounded Client Error Logger
app.post("/api/log-error", (req, res) => {
  try {
    const serialized = JSON.stringify({
      ts: new Date().toISOString(),
      message: String(req.body?.message || "").slice(0, 500),
      source: String(req.body?.source || "").slice(0, 200)
    });
    const logPath = path.join(process.cwd(), "client_errors.log");
    const maxLogSize = 2 * 1024 * 1024; // 2MB cap
    if (fs.existsSync(logPath) && fs.statSync(logPath).size > maxLogSize) {
      fs.writeFileSync(logPath, serialized + "\n", "utf-8");
    } else {
      fs.appendFileSync(logPath, serialized + "\n", "utf-8");
    }
  } catch (e) {
    console.warn("Failed to write client error log:", e);
  }
  res.json({ ok: true });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Faqih Publishing API" });
});

// Dedicated File Upload with Extension Sanitization & 3-Month Retention Management
app.post("/api/upload", async (req, res) => {
  try {
    const { fileName, fileData, category = "files" } = req.body;
    if (!fileName || !fileData) {
      return res.status(400).json({ error: "fileName and fileData are required" });
    }

    // Whitelist allowed extensions to prevent executable & SVG XSS uploads
    const ext = path.extname(String(fileName)).toLowerCase();
    const ALLOWED_EXTS = new Set([
      '.pdf', '.doc', '.docx', '.odt', '.rtf', '.txt',
      '.jpg', '.jpeg', '.png', '.webp', '.gif',
      '.xls', '.xlsx', '.csv'
    ]);
    if (!ALLOWED_EXTS.has(ext)) {
      return res.status(400).json({ error: `Format berkas ${ext} tidak diizinkan. Hanya dokumen dan gambar yang diperbolehkan.` });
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
          aiNotes: "(Analisis Mode Standar Faqih Publishing AI Engine. Tambahkan GEMINI_API_KEY di Secrets untuk analisis AI penuh via Gemini 3.6 Flash)."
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

function slugifyTitleServer(text?: string): string {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractBookIdentifier(urlStr: string): string | null {
  try {
    const parsed = new URL(urlStr, "http://localhost:3000");
    const path = parsed.pathname || "";
    const match = path.match(/^\/(?:buku|book)\/([^?#]+)/i);
    if (match && match[1]) {
      const raw = decodeURIComponent(match[1]).trim().replace(/\/+$/, '');
      if (raw) return raw;
    }
    const paramVal = parsed.searchParams.get("buku") ||
                     parsed.searchParams.get("book") ||
                     parsed.searchParams.get("slug") ||
                     parsed.searchParams.get("judul");
    if (paramVal && paramVal.trim()) {
      return decodeURIComponent(paramVal).trim();
    }
  } catch (e) {
    const match = urlStr.match(/\/(?:buku|book)\/([^?#]+)/i);
    if (match && match[1]) {
      const raw = decodeURIComponent(match[1]).trim().replace(/\/+$/, '');
      if (raw) return raw;
    }
  }
  return null;
}

function findMatchingBook(identifier: string, allBooks: any[]): any | null {
  if (!identifier || !Array.isArray(allBooks)) return null;
  const rawClean = decodeURIComponent(String(identifier)).trim();
  if (!rawClean) return null;

  const clean = rawClean.toLowerCase();
  const idSlug = slugifyTitleServer(rawClean);

  return allBooks.find(b => {
    if (!b) return false;
    // 1. Direct ID match
    if (b.id) {
      const rawBookId = String(b.id).trim();
      const cleanBookId = rawBookId.toLowerCase();
      if (rawBookId === rawClean || cleanBookId === clean || slugifyTitleServer(rawBookId) === idSlug) {
        return true;
      }
    }
    // 2. Slug match
    if (b.slug) {
      const bSlug = String(b.slug).trim().toLowerCase();
      const bSlugNorm = slugifyTitleServer(b.slug);
      if (bSlug === clean || bSlugNorm === clean || (idSlug && bSlugNorm === idSlug) || (idSlug && bSlug === idSlug)) {
        return true;
      }
    }
    // 3. Title match
    if (b.title) {
      const bTitle = String(b.title).trim().toLowerCase();
      const bTitleSlug = slugifyTitleServer(b.title);
      if (bTitle === clean || bTitleSlug === clean || (idSlug && bTitleSlug === idSlug)) {
        return true;
      }
      if (idSlug && idSlug.length >= 4 && (bTitleSlug.includes(idSlug) || idSlug.includes(bTitleSlug))) {
        return true;
      }
    }
    // 4. ISBN match
    if (b.isbn) {
      const cleanIsbn = String(b.isbn).replace(/\D/g, '');
      const cleanIdDigits = rawClean.replace(/\D/g, '');
      if (b.isbn === rawClean || (cleanIsbn && cleanIdDigits && cleanIsbn === cleanIdDigits)) {
        return true;
      }
    }
    return false;
  }) || null;
}

function escapeHtmlServer(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function injectBookMetaIntoHtml(html: string, book: any | null, allBooks: any[], reqUrl: string): string {
  if (!book) {
    if (allBooks && allBooks.length > 0) {
      const preloadScript = `<script>window.__INITIAL_BOOKS__ = ${safeJsonForScript(allBooks)};</script>`;
      return html.replace("</head>", `${preloadScript}\n</head>`);
    }
    return html;
  }

  const rawTitle = `${book.title} - ${book.authorName} | CV Faqih Karya Publishing`;
  const title = escapeHtmlServer(rawTitle);
  const safeBookTitle = escapeHtmlServer(book.title);
  const safeAuthorName = escapeHtmlServer(book.authorName);
  const synopsisRaw = (book.synopsis || `Buku ${book.title} karya ${book.authorName}, diterbitkan resmi oleh CV Faqih Karya Publishing.`)
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 160);
  const synopsis = escapeHtmlServer(synopsisRaw);
  const fullSynopsisSafe = escapeHtmlServer(book.synopsis || '-');

  const coverUrl = escapeHtmlServer(book.coverImage || '/logo.png');
  const isbn = escapeHtmlServer(book.isbn || 'Sementara Proses');
  const safeBookSize = escapeHtmlServer(book.bookSize || '14,8 x 21 cm');
  const price = book.discountPrice || book.price || 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    "name": book.title,
    "author": {
      "@type": "Person",
      "name": book.authorName
    },
    "isbn": book.isbn || 'Sementara Proses',
    "numberOfPages": book.pageCount || 100,
    "publisher": {
      "@type": "Organization",
      "name": "CV Faqih Karya Publishing"
    },
    "description": book.synopsis,
    "image": book.coverImage || '/logo.png',
    "offers": {
      "@type": "Offer",
      "price": price,
      "priceCurrency": "IDR",
      "availability": "https://schema.org/InStock"
    }
  };

  let modifiedHtml = html;

  // Replace <title>
  modifiedHtml = modifiedHtml.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);

  // Replace or inject meta description
  if (/<meta\s+name="description"[^>]*>/i.test(modifiedHtml)) {
    modifiedHtml = modifiedHtml.replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${synopsis}" />`);
  } else {
    modifiedHtml = modifiedHtml.replace("</head>", `<meta name="description" content="${synopsis}" />\n</head>`);
  }

  // Inject OpenGraph, Twitter & Pre-hydration data (XSS-safe)
  const ogTags = `
    <meta property="og:title" content="${safeBookTitle} - ${safeAuthorName}" />
    <meta property="og:description" content="${synopsis}" />
    <meta property="og:image" content="${coverUrl}" />
    <meta property="og:type" content="book" />
    <meta property="book:isbn" content="${isbn}" />
    <meta property="book:author" content="${safeAuthorName}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeBookTitle} - ${safeAuthorName}" />
    <meta name="twitter:description" content="${synopsis}" />
    <meta name="twitter:image" content="${coverUrl}" />
    <script type="application/ld+json">${safeJsonForScript(jsonLd)}</script>
    <script>
      window.__INITIAL_BOOK__ = ${safeJsonForScript(book)};
      window.__INITIAL_BOOKS__ = ${safeJsonForScript(allBooks)};
    </script>
  `;

  // Remove existing static og:title and og:description if any to prevent duplicates
  modifiedHtml = modifiedHtml.replace(/<meta\s+property="og:title"[^>]*>/gi, "");
  modifiedHtml = modifiedHtml.replace(/<meta\s+property="og:description"[^>]*>/gi, "");
  modifiedHtml = modifiedHtml.replace("</head>", `${ogTags}\n</head>`);

  // Crawler / noscript fallback inside body
  const crawlerMarkup = `
    <noscript>
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 40px auto; padding: 24px; background: #ffffff; color: #1e293b; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h1 style="font-size: 28px; margin-bottom: 8px; color: #0f172a;">${safeBookTitle}</h1>
        <p style="font-size: 16px; color: #64748b; margin-top: 0;">Penulis: <strong>${safeAuthorName}</strong> | Penerbit: <strong>CV Faqih Karya Publishing</strong></p>
        <p style="font-size: 15px;"><strong>Status ISBN:</strong> ${isbn}</p>
        <p style="font-size: 15px;"><strong>Jumlah Halaman:</strong> ${escapeHtmlServer(book.pageCount || '-')} hlm | <strong>Ukuran:</strong> ${safeBookSize}</p>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #e2e8f0;" />
        <h3 style="font-size: 18px; margin-bottom: 8px;">Sinopsis Resmi Buku</h3>
        <p style="line-height: 1.7; white-space: pre-line; color: #334155;">${fullSynopsisSafe}</p>
      </div>
    </noscript>
  `;

  modifiedHtml = modifiedHtml.replace('<div id="root"></div>', `<div id="root">${crawlerMarkup}</div>`);

  return modifiedHtml;
}

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });

    // Custom HTML renderer for SSR meta injection (Vite dev)
    app.use(async (req, res, next) => {
      if (req.method !== 'GET') return next();
      if (
        req.path.startsWith('/api') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src') ||
        req.path.startsWith('/node_modules') ||
        req.path.startsWith('/uploads') ||
        req.path.startsWith('/covers') ||
        req.path.startsWith('/authors') ||
        req.path.includes('.')
      ) {
        return next();
      }

      const acceptsHtml = req.headers.accept?.includes('text/html') || req.path.startsWith('/buku') || req.path.startsWith('/book');
      if (!acceptsHtml) return next();

      try {
        const url = req.originalUrl;
        const indexPath = path.resolve(process.cwd(), "index.html");
        let template = fs.readFileSync(indexPath, "utf-8");
        template = await vite.transformIndexHtml(url, template);

        const bookIdentifier = extractBookIdentifier(url);
        const stored = loadServerStorage() || {};
        const allBooks = stored.books || [];
        const matchingBook = bookIdentifier ? findMatchingBook(bookIdentifier, allBooks) : null;

        const rendered = injectBookMetaIntoHtml(template, matchingBook, allBooks, url);
        res.status(200).set({ "Content-Type": "text/html" }).end(rendered);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { index: false }));

    app.get("*", (req, res) => {
      try {
        const distIndexPath = path.join(distPath, "index.html");
        const fallbackIndexPath = path.join(process.cwd(), "index.html");
        const htmlPath = fs.existsSync(distIndexPath) ? distIndexPath : fallbackIndexPath;
        const template = fs.readFileSync(htmlPath, "utf-8");

        const bookIdentifier = extractBookIdentifier(req.originalUrl);
        const stored = loadServerStorage() || {};
        const allBooks = stored.books || [];
        const matchingBook = bookIdentifier ? findMatchingBook(bookIdentifier, allBooks) : null;

        const rendered = injectBookMetaIntoHtml(template, matchingBook, allBooks, req.originalUrl);
        res.status(200).set({ "Content-Type": "text/html" }).end(rendered);
      } catch (e: any) {
        console.error("Error serving production HTML:", e);
        res.sendFile(path.join(distPath, "index.html"));
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Faqih Publishing running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
