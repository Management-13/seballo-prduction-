import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { DEFAULT_SITE_DATA, DEFAULT_COMMENTS } from './src/data/defaultSiteData.ts';
import type { SiteContentData, CommentItem, WeatherItem } from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const STORAGE_ROOT = IS_SERVERLESS ? '/tmp/seballo-portal' : ROOT_DIR;
const DATA_DIR = path.resolve(STORAGE_ROOT, 'data');
const SITE_DATA_FILE = path.join(DATA_DIR, 'site-content.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const UPLOADS_DIR = IS_SERVERLESS
  ? path.resolve(STORAGE_ROOT, 'uploads')
  : path.resolve(ROOT_DIR, 'public', 'uploads');

// Server-side scrypt credentials (verified with timingSafeEqual)
const FALLBACK_SALT = 'a6a5cd07ae95baddbe4b31d7bc089bf7';
const FALLBACK_HASH =
  'b7517e926292d68a7191b8cb7241af69263c68b68a8ddcc2cc4f0b0ee2b6d3b5e4df6e1d8f95440841eceb159528f9900594aadf40448d16eab2793f3f6c1c1f';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

// Login rate limiter
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

function verifyPasscode(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 128) {
    return false;
  }
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const derived = crypto.scryptSync(candidate, FALLBACK_SALT, 64);
  const expected = Buffer.from(FALLBACK_HASH, 'hex');
  return crypto.timingSafeEqual(derived, expected);
}

function createSessionToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expiresAt, jti: crypto.randomUUID() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  const token = auth.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Sesión inválida o expirada' });
    return;
  }
  next();
}

async function ensureStorage(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  try {
    await fs.access(SITE_DATA_FILE);
  } catch {
    await atomicWriteJson(SITE_DATA_FILE, DEFAULT_SITE_DATA);
  }

  try {
    await fs.access(COMMENTS_FILE);
  } catch {
    await atomicWriteJson(COMMENTS_FILE, DEFAULT_COMMENTS);
  }

  try {
    await fs.access(INQUIRIES_FILE);
  } catch {
    await atomicWriteJson(INQUIRIES_FILE, []);
  }
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

async function readSiteData(): Promise<SiteContentData> {
  try {
    const raw = await fs.readFile(SITE_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteContentData>;
    return {
      ...DEFAULT_SITE_DATA,
      ...parsed,
      management: { ...DEFAULT_SITE_DATA.management, ...(parsed.management || {}) },
      contact: {
        ...DEFAULT_SITE_DATA.contact,
        ...(parsed.contact || {}),
        coordinates: {
          ...DEFAULT_SITE_DATA.contact.coordinates,
          ...(parsed.contact?.coordinates || {}),
        },
        social: {
          ...DEFAULT_SITE_DATA.contact.social,
          ...(parsed.contact?.social || {}),
        },
      },
      hero: { ...DEFAULT_SITE_DATA.hero, ...(parsed.hero || {}) },
      gsRadio: { ...DEFAULT_SITE_DATA.gsRadio, ...(parsed.gsRadio || {}) },
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

async function readComments(): Promise<CommentItem[]> {
  try {
    const raw = await fs.readFile(COMMENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CommentItem[]) : DEFAULT_COMMENTS;
  } catch {
    return DEFAULT_COMMENTS;
  }
}

async function readInquiries(): Promise<InquiryRecord[]> {
  try {
    const raw = await fs.readFile(INQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InquiryRecord[]) : [];
  } catch {
    return [];
  }
}

// Weather cache (15 min TTL)
let weatherCache: { items: WeatherItem[]; fetchedAt: number; source: 'live' | 'saved' } | null = null;

function mapWmoCode(code: number): { condition: string; icon: string } {
  if (code === 0) return { condition: 'Cielo Despejado', icon: '☀️' };
  if (code <= 3) return { condition: 'Parcialmente Nublado', icon: '⛅' };
  if (code <= 48) return { condition: 'Neblina Ligera', icon: '🌫️' };
  if (code <= 67) return { condition: 'Lluvia Ligera', icon: '🌦️' };
  if (code <= 82) return { condition: 'Chubascos', icon: '🌧️' };
  if (code >= 95) return { condition: 'Tormenta Eléctrica', icon: '⛈️' };
  return { condition: 'Clima Tropical', icon: '🌤️' };
}

function detectImageExtension(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  // PNG
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return '.png';
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  // GIF
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
    return '.gif';
  }
  // WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

export async function createApiApp(): Promise<express.Express> {
  await ensureStorage();

  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Serve uploaded assets immediately in both dev & prod
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1d' }));

  // Public: Read current site configuration
  app.get('/api/site-data', async (_req: Request, res: Response) => {
    const data = await readSiteData();
    res.json(data);
  });

  // Public: Real live weather via Open-Meteo (with graceful fallback to saved defaults)
  app.get('/api/weather', async (_req: Request, res: Response) => {
    const now = Date.now();
    if (weatherCache && now - weatherCache.fetchedAt < 15 * 60 * 1000) {
      res.json(weatherCache);
      return;
    }

    const siteData = await readSiteData();
    const cities = siteData.weatherDefaults;

    try {
      const results = await Promise.all(
        cities.map(async (city) => {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.lat)}&longitude=${encodeURIComponent(city.lng)}&current=temperature_2m,weather_code&timezone=America%2FSanto_Domingo`;
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3500);
          try {
            const resp = await fetch(url, { signal: controller.signal });
            if (!resp.ok) throw new Error('Weather API failed');
            const json = (await resp.json()) as {
              current?: { temperature_2m?: number; weather_code?: number };
            };
            const temp = json.current?.temperature_2m;
            const code = json.current?.weather_code ?? 1;
            const mapped = mapWmoCode(code);
            return {
              ...city,
              temp: typeof temp === 'number' ? `${Math.round(temp)}°C` : city.temp,
              condition: mapped.condition,
              icon: mapped.icon,
            };
          } finally {
            clearTimeout(timer);
          }
        })
      );

      weatherCache = { items: results, fetchedAt: now, source: 'live' };
      res.json(weatherCache);
    } catch {
      weatherCache = { items: cities, fetchedAt: now, source: 'saved' };
      res.json(weatherCache);
    }
  });

  // Public: Read approved comments
  app.get('/api/comments', async (_req: Request, res: Response) => {
    const all = await readComments();
    res.json(all.filter((c) => c.approved));
  });

  // Public: Submit a comment (persisted on server)
  app.post('/api/comments', async (req: Request, res: Response) => {
    const { name, role, text, stars } = req.body as {
      name?: unknown;
      role?: unknown;
      text?: unknown;
      stars?: unknown;
    };

    if (typeof name !== 'string' || typeof text !== 'string') {
      res.status(400).json({ error: 'Nombre y comentario son requeridos.' });
      return;
    }

    const cleanName = name.trim().slice(0, 80);
    const cleanRole = typeof role === 'string' && role.trim() ? role.trim().slice(0, 60) : 'Visitante';
    const cleanText = text.trim().slice(0, 600);
    const cleanStars = Math.min(5, Math.max(1, Number(stars) || 5));

    if (cleanName.length < 2 || cleanText.length < 4) {
      res.status(400).json({ error: 'Escribe un nombre y comentario válido.' });
      return;
    }

    const newComment: CommentItem = {
      id: `c_${crypto.randomUUID().slice(0, 8)}`,
      name: cleanName,
      role: cleanRole,
      text: cleanText,
      stars: cleanStars,
      date: new Date().toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' }),
      approved: true,
    };

    const existing = await readComments();
    const updated = [newComment, ...existing].slice(0, 100);
    await atomicWriteJson(COMMENTS_FILE, updated);
    res.status(201).json(newComment);
  });

  // Public: Contact inquiry persistence
  app.post('/api/contact', async (req: Request, res: Response) => {
    const { name, email, phone, message } = req.body as {
      name?: unknown;
      email?: unknown;
      phone?: unknown;
      message?: unknown;
    };

    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      res.status(400).json({ error: 'Faltan campos requeridos.' });
      return;
    }

    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().slice(0, 120);
    const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 40) : '';
    const cleanMsg = message.trim().slice(0, 1500);

    if (!cleanName || !cleanEmail.includes('@') || !cleanMsg) {
      res.status(400).json({ error: 'Datos de contacto inválidos.' });
      return;
    }

    const record: InquiryRecord = {
      id: `inq_${crypto.randomUUID().slice(0, 8)}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      message: cleanMsg,
      createdAt: new Date().toISOString(),
    };

    const existing = await readInquiries();
    await atomicWriteJson(INQUIRIES_FILE, [record, ...existing].slice(0, 200));
    res.status(201).json({ ok: true, id: record.id });
  });

  // Admin: Login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkLoginRateLimit(ip)) {
      res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos.' });
      return;
    }

    const { password } = req.body as { password?: unknown };
    if (typeof password !== 'string' || !verifyPasscode(password)) {
      res.status(401).json({ error: 'Contraseña incorrecta.' });
      return;
    }

    const session = createSessionToken();
    res.json(session);
  });

  // Admin: Verify session
  app.get('/api/admin/verify', requireAdminAuth, (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Admin: Save complete site data
  app.put('/api/site-data', requireAdminAuth, async (req: Request, res: Response) => {
    const payload = req.body as Partial<SiteContentData>;
    if (!payload || typeof payload !== 'object' || !payload.contact || !payload.management) {
      res.status(400).json({ error: 'Estructura de datos inválida.' });
      return;
    }

    const current = await readSiteData();
    const nextData: SiteContentData = {
      ...current,
      ...payload,
      management: { ...current.management, ...payload.management },
      contact: {
        ...current.contact,
        ...payload.contact,
        coordinates: {
          ...current.contact.coordinates,
          ...(payload.contact.coordinates || {}),
        },
        social: {
          ...current.contact.social,
          ...(payload.contact.social || {}),
        },
      },
      hero: { ...current.hero, ...(payload.hero || {}) },
      gsRadio: { ...current.gsRadio, ...(payload.gsRadio || {}) },
    };

    await atomicWriteJson(SITE_DATA_FILE, nextData);
    weatherCache = null; // Invalidate weather cache if cities changed
    res.json(nextData);
  });

  // Admin: Reset site data to defaults
  app.post('/api/site-data/reset', requireAdminAuth, async (_req: Request, res: Response) => {
    await atomicWriteJson(SITE_DATA_FILE, DEFAULT_SITE_DATA);
    weatherCache = null;
    res.json(DEFAULT_SITE_DATA);
  });

  // Admin: Upload image asset (base64 payload with magic-byte validation)
  app.post('/api/upload', requireAdminAuth, async (req: Request, res: Response) => {
    const { dataUrl } = req.body as { dataUrl?: unknown };
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Archivo no válido.' });
      return;
    }

    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Solo se permiten imágenes PNG, JPG, WEBP o GIF.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
      res.status(400).json({ error: 'La imagen excede el límite de 6 MB.' });
      return;
    }

    const ext = detectImageExtension(buffer);
    if (!ext) {
      res.status(400).json({ error: 'Formato de imagen no reconocido.' });
      return;
    }

    const filename = `media_${Date.now()}_${crypto.randomUUID().slice(0, 8)}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Ruta de destino inválida.' });
      return;
    }

    await fs.writeFile(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // Admin: Manage comments & inquiries
  app.get('/api/admin/comments', requireAdminAuth, async (_req: Request, res: Response) => {
    res.json(await readComments());
  });

  app.patch('/api/admin/comments/:id', requireAdminAuth, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { approved } = req.body as { approved?: boolean };
    const comments = await readComments();
    const updated = comments.map((c) =>
      c.id === id ? { ...c, approved: Boolean(approved) } : c
    );
    await atomicWriteJson(COMMENTS_FILE, updated);
    res.json(updated);
  });

  app.delete('/api/admin/comments/:id', requireAdminAuth, async (req: Request, res: Response) => {
    const { id } = req.params;
    const comments = await readComments();
    const updated = comments.filter((c) => c.id !== id);
    await atomicWriteJson(COMMENTS_FILE, updated);
    res.json(updated);
  });

  app.get('/api/admin/inquiries', requireAdminAuth, async (_req: Request, res: Response) => {
    res.json(await readInquiries());
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, async (req: Request, res: Response) => {
    const { id } = req.params;
    const inquiries = await readInquiries();
    const updated = inquiries.filter((inq) => inq.id !== id);
    await atomicWriteJson(INQUIRIES_FILE, updated);
    res.json(updated);
  });

  return app;
}

async function startServer(): Promise<void> {
  const app = await createApiApp();

  // Vite or Static Frontend
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!IS_SERVERLESS) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
