import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const NODE_ENV = process.env.NODE_ENV || 'development';
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE?.trim() || '';
const ADMIN_EMAIL = 'bhaigopal83047@gmail.com';
const MAX_VIDEO_BYTES = 6 * 1024 * 1024;
const MIN_VIDEO_BYTES = 100;
const REACTION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const UPLOAD_DIR = path.resolve(__dirname, 'data', 'reactions');

function readFirebaseProjectId(): string {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
    // Fall through to environment fallback
  }
  return process.env.FIREBASE_PROJECT_ID?.trim() || '';
}

const FIREBASE_PROJECT_ID = readFirebaseProjectId();
const adminApp = FIREBASE_PROJECT_ID
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: FIREBASE_PROJECT_ID })
  : null;
const adminAuth = adminApp ? getAdminAuth(adminApp) : null;

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const firstForwarded = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0]
      : '';
  const raw = (firstForwarded || req.ip || req.socket.remoteAddress || 'Unknown').trim();
  return raw.replace(/^::ffff:/, '').slice(0, 64) || 'Unknown';
}

function parseUserAgent(ua: string): {
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: string;
  browser: string;
} {
  const deviceType: 'Mobile' | 'Tablet' | 'Desktop' = /iPad|Tablet|PlayBook|Silk/i.test(ua)
    ? 'Tablet'
    : /Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
      ? 'Mobile'
      : 'Desktop';

  let os = 'Unknown OS';
  if (/Android\s?([\d.]+)?/i.test(ua)) {
    const m = ua.match(/Android\s?([\d.]+)/i);
    os = m ? `Android ${m[1].split('.').slice(0, 2).join('.')}` : 'Android';
  } else if (/iPhone OS\s?([\d_]+)/i.test(ua)) {
    const m = ua.match(/iPhone OS\s?([\d_]+)/i);
    os = m ? `iOS ${m[1].replace(/_/g, '.').split('.').slice(0, 2).join('.')}` : 'iOS';
  } else if (/iPad.*OS\s?([\d_]+)/i.test(ua)) {
    const m = ua.match(/OS\s?([\d_]+)/i);
    os = m ? `iPadOS ${m[1].replace(/_/g, '.').split('.').slice(0, 2).join('.')}` : 'iPadOS';
  } else if (/Windows NT 10\.0/i.test(ua)) {
    os = 'Windows 10/11';
  } else if (/Windows/i.test(ua)) {
    os = 'Windows';
  } else if (/Mac OS X\s?([\d_]+)?/i.test(ua)) {
    os = 'macOS';
  } else if (/CrOS/i.test(ua)) {
    os = 'ChromeOS';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  }

  let browser = 'Browser';
  if (/EdgA?|Edge/i.test(ua)) browser = 'Edge';
  else if (/OPR|Opera/i.test(ua)) browser = 'Opera';
  else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung Internet';
  else if (/CriOS|Chrome/i.test(ua)) browser = 'Chrome';
  else if (/FxiOS|Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  return { deviceType, os: os.slice(0, 48), browser: browser.slice(0, 48) };
}

function safeResolveClip(reactionId: string, ext: 'webm' | 'mp4'): string | null {
  if (!REACTION_ID_RE.test(reactionId)) return null;
  const resolved = path.resolve(UPLOAD_DIR, `${reactionId}.${ext}`);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  return resolved;
}

function findExistingClip(reactionId: string): { filePath: string; mimeType: 'video/webm' | 'video/mp4' } | null {
  const candidates: { ext: 'webm' | 'mp4'; mimeType: 'video/webm' | 'video/mp4' }[] = [
    { ext: 'webm', mimeType: 'video/webm' },
    { ext: 'mp4', mimeType: 'video/mp4' },
  ];
  for (const c of candidates) {
    const filePath = safeResolveClip(reactionId, c.ext);
    if (filePath && fs.existsSync(filePath)) {
      return { filePath, mimeType: c.mimeType };
    }
  }
  return null;
}

// Lightweight per-IP rate limiter for public reaction uploads (max 10 per 10 min)
const uploadWindowMs = 10 * 60 * 1000;
const maxUploadsPerWindow = 10;
const uploadRateBuckets = new Map<string, number[]>();

function isUploadRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (uploadRateBuckets.get(ip) ?? []).filter((t) => now - t < uploadWindowMs);
  if (recent.length >= maxUploadsPerWindow) {
    uploadRateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  uploadRateBuckets.set(ip, recent);
  return false;
}

async function requireAdminBearer(req: express.Request, res: express.Response): Promise<boolean> {
  if (!adminAuth) {
    res.status(503).json({ error: 'Firebase authentication is not configured on the server.' });
    return false;
  }
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing admin authentication token.' });
    return false;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Missing admin authentication token.' });
    return false;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (!decoded.email || decoded.email.toLowerCase() !== ADMIN_EMAIL || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Forbidden: authorized admin account required.' });
      return false;
    }
    return true;
  } catch {
    res.status(401).json({ error: 'Invalid or expired admin session token.' });
    return false;
  }
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '256kb' }));

// Safe public config check (boolean flag only — never exposes secrets)
app.get('/api/config', (_req, res) => {
  res.json({
    adminPasscodeConfigured: Boolean(ADMIN_PASSCODE),
  });
});

// Server-observed visitor IP and parsed user-agent metadata
app.get('/api/client-meta', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ipAddress = getClientIp(req);
  const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : '';
  const { deviceType, os, browser } = parseUserAgent(ua);
  res.json({
    ipAddress,
    deviceType,
    os,
    browser,
  });
});

// Public opt-in reaction video upload into private non-public storage directory
app.post(
  '/api/reactions/upload',
  express.raw({ type: ['video/webm', 'video/mp4'], limit: '6mb' }),
  (req, res) => {
    const ip = getClientIp(req);
    if (isUploadRateLimited(ip)) {
      res.status(429).json({ error: 'Too many uploads from this connection. Please try again later.' });
      return;
    }

    const rawId = typeof req.headers['x-reaction-id'] === 'string' ? req.headers['x-reaction-id'].trim() : '';
    if (!REACTION_ID_RE.test(rawId)) {
      res.status(400).json({ error: 'Invalid reaction identifier.' });
      return;
    }

    const rawContentType = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const ext: 'webm' | 'mp4' | null =
      rawContentType === 'video/webm' ? 'webm' : rawContentType === 'video/mp4' ? 'mp4' : null;
    if (!ext) {
      res.status(415).json({ error: 'Only WebM or MP4 video clips are supported.' });
      return;
    }

    const body = req.body;
    if (!Buffer.isBuffer(body) || body.length < MIN_VIDEO_BYTES || body.length > MAX_VIDEO_BYTES) {
      res.status(400).json({ error: 'Video clip must be between 100 bytes and 6 MB.' });
      return;
    }

    if (findExistingClip(rawId)) {
      res.status(409).json({ error: 'A reaction clip with this ID already exists.' });
      return;
    }

    const targetPath = safeResolveClip(rawId, ext);
    if (!targetPath) {
      res.status(400).json({ error: 'Invalid reaction storage path.' });
      return;
    }

    try {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.writeFileSync(targetPath, body, { flag: 'wx' });
      res.status(201).json({ ok: true, reactionId: rawId, sizeBytes: body.length });
    } catch {
      res.status(500).json({ error: 'Failed to store reaction video.' });
    }
  }
);

// Admin-only video streaming route with HTTP Range support
app.get('/api/reactions/:id/video', async (req, res) => {
  if (!(await requireAdminBearer(req, res))) return;

  const reactionId = String(req.params.id || '');
  const found = findExistingClip(reactionId);
  if (!found) {
    res.status(404).json({ error: 'Reaction video not found.' });
    return;
  }

  const stat = fs.statSync(found.filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', found.mimeType);
  res.setHeader('Accept-Ranges', 'bytes');

  if (range) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (!match) {
      res.status(416).end();
      return;
    }
    const start = match[1] ? Number.parseInt(match[1], 10) : 0;
    const end = match[2] ? Number.parseInt(match[2], 10) : fileSize - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileSize) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }
    const safeEnd = Math.min(end, fileSize - 1);
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${safeEnd}/${fileSize}`);
    res.setHeader('Content-Length', String(safeEnd - start + 1));
    fs.createReadStream(found.filePath, { start, end: safeEnd }).pipe(res);
    return;
  }

  res.setHeader('Content-Length', String(fileSize));
  fs.createReadStream(found.filePath).pipe(res);
});

// Admin-only video deletion route
app.delete('/api/reactions/:id/video', async (req, res) => {
  if (!(await requireAdminBearer(req, res))) return;

  const reactionId = String(req.params.id || '');
  if (!REACTION_ID_RE.test(reactionId)) {
    res.status(400).json({ error: 'Invalid reaction ID.' });
    return;
  }

  try {
    for (const ext of ['webm', 'mp4'] as const) {
      const filePath = safeResolveClip(reactionId, ext);
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Could not delete reaction video file.' });
  }
});

// Optional server-side Admin passcode check when ADMIN_PASSCODE secret is set
app.post('/api/admin/verify', (req, res) => {
  if (!ADMIN_PASSCODE) {
    res.status(400).json({ error: 'Server ADMIN_PASSCODE is not configured; use local claim setup.' });
    return;
  }
  const candidate = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (!constantTimeMatch(candidate, ADMIN_PASSCODE)) {
    res.status(401).json({ error: 'Invalid admin passcode.' });
    return;
  }
  const sessionToken = crypto.randomBytes(24).toString('hex');
  res.json({ ok: true, token: sessionToken });
});

async function startServer() {
  if (NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wishora server running on http://localhost:${PORT}`);
  });
}

startServer();
