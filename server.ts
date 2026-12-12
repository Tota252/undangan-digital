import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type { EventType, InvitationEvent, ThemeId } from './src/types/invitation.js';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const EVENTS_FILE = path.join(DATA_DIR, 'events.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
if (!fs.existsSync(EVENTS_FILE)) {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify([], null, 2), 'utf-8');
}

function readEvents(): InvitationEvent[] {
  try {
    const raw = fs.readFileSync(EVENTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEvents(events: InvitationEvent[]): void {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2), 'utf-8');
}

function isEventExpired(event: InvitationEvent): boolean {
  if (!event.isSaved || !event.details.eventDateTime) return false;
  const target = new Date(event.details.eventDateTime).getTime();
  if (Number.isNaN(target)) return false;
  return Date.now() >= target;
}

function getDefaultThemeForEventType(eventType: EventType): ThemeId {
  switch (eventType) {
    case 'pernikahan':
      return 'ivory-gold';
    case 'lamaran':
    case 'khitanan':
      return 'emerald-sage';
    case 'turun_mandi':
      return 'royal-maroon';
    case 'aqiqah':
      return 'dusty-rose';
    case 'peresmian':
      return 'midnight-navy';
    default:
      return 'ivory-gold';
  }
}

function generateSlug(): string {
  return crypto.randomBytes(5).toString('hex');
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const safeExt = ext.replace(/[^a-z0-9.]/gi, '');
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB max for MP3 / high-res photo
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Upload photo or MP3 audio
  app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Berkas tidak ditemukan.' });
      return;
    }
    res.json({
      url: `/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
  });

  // List all events (Admin view)
  app.get('/api/events', (_req, res) => {
    const events = readEvents().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json(events);
  });

  // Create new event with random link (Admin modal)
  app.post('/api/events', (req, res) => {
    const { eventType, maxGuests } = req.body as {
      eventType?: EventType;
      maxGuests?: number;
    };

    const validTypes: EventType[] = [
      'pernikahan',
      'lamaran',
      'peresmian',
      'khitanan',
      'turun_mandi',
      'aqiqah',
    ];

    if (!eventType || !validTypes.includes(eventType)) {
      res.status(400).json({ error: 'Jenis acara tidak valid.' });
      return;
    }

    const parsedMax = Number(maxGuests);
    if (!Number.isFinite(parsedMax) || parsedMax < 1 || parsedMax > 10000) {
      res.status(400).json({ error: 'Jumlah maksimal tamu harus antara 1 sampai 10.000.' });
      return;
    }

    const events = readEvents();
    let slug = generateSlug();
    while (events.some((ev) => ev.slug === slug)) {
      slug = generateSlug();
    }

    const now = new Date().toISOString();
    const newEvent: InvitationEvent = {
      id: crypto.randomUUID(),
      slug,
      eventType,
      maxGuests: Math.floor(parsedMax),
      themeId: getDefaultThemeForEventType(eventType),
      isSaved: false,
      createdAt: now,
      updatedAt: now,
      details: {
        primaryName: '',
        secondaryName: '',
        primaryParents: '',
        secondaryParents: '',
        photos: {
          leftUrl: '',
          rightUrl: '',
          mainUrl: '',
          leftIsIllustration: false,
          rightIsIllustration: false,
          mainIsIllustration: false,
        },
        eventDateTime: '',
        address: '',
        coordinates: null,
        musicUrl: '',
        musicName: '',
        support: {
          bankName: '',
          accountNumber: '',
          accountHolder: '',
        },
        openingQuote: '',
      },
      guests: [],
      wishes: [],
    };

    events.push(newEvent);
    writeEvents(events);
    res.status(201).json(newEvent);
  });

  // Get single event by random slug
  app.get('/api/events/:slug', (req, res) => {
    const events = readEvents();
    const event = events.find((ev) => ev.slug === req.params.slug);
    if (!event) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }
    res.json(event);
  });

  // Save / update event customization (Client)
  app.put('/api/events/:slug', (req, res) => {
    const events = readEvents();
    const idx = events.findIndex((ev) => ev.slug === req.params.slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }

    const existing = events[idx];
    if (isEventExpired(existing)) {
      res.status(403).json({
        error: 'Waktu acara sudah selesai. Tautan pengelola klien telah terkunci.',
      });
      return;
    }

    const { details, themeId, isSaved } = req.body as Partial<InvitationEvent>;
    const updated: InvitationEvent = {
      ...existing,
      themeId: themeId ?? existing.themeId,
      isSaved: typeof isSaved === 'boolean' ? isSaved : true,
      updatedAt: new Date().toISOString(),
      details: details
        ? {
            ...existing.details,
            ...details,
            photos: {
              ...existing.details.photos,
              ...(details.photos || {}),
            },
            support: {
              ...existing.details.support,
              ...(details.support || {}),
            },
          }
        : existing.details,
    };

    events[idx] = updated;
    writeEvents(events);
    res.json(updated);
  });

  // Delete event (Admin)
  app.delete('/api/events/:slug', (req, res) => {
    const events = readEvents();
    const filtered = events.filter((ev) => ev.slug !== req.params.slug);
    if (filtered.length === events.length) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }
    writeEvents(filtered);
    res.json({ ok: true });
  });

  // Add guest (Client)
  app.post('/api/events/:slug/guests', (req, res) => {
    const events = readEvents();
    const idx = events.findIndex((ev) => ev.slug === req.params.slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }

    const existing = events[idx];
    if (isEventExpired(existing)) {
      res.status(403).json({ error: 'Acara telah selesai. Tidak dapat menambah tamu baru.' });
      return;
    }

    if (existing.guests.length >= existing.maxGuests) {
      res.status(400).json({ error: 'Kuota maksimal daftar tamu sudah penuh.' });
      return;
    }

    const name = String(req.body?.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Nama tamu wajib diisi.' });
      return;
    }

    const now = new Date().toISOString();
    const guest = {
      id: crypto.randomUUID(),
      name,
      createdAt: now,
      updatedAt: now,
    };

    existing.guests.unshift(guest);
    existing.updatedAt = now;
    events[idx] = existing;
    writeEvents(events);
    res.status(201).json(existing);
  });

  // Update guest name (Client)
  app.put('/api/events/:slug/guests/:guestId', (req, res) => {
    const events = readEvents();
    const idx = events.findIndex((ev) => ev.slug === req.params.slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }

    const existing = events[idx];
    if (isEventExpired(existing)) {
      res.status(403).json({ error: 'Acara telah selesai. Data tamu terkunci.' });
      return;
    }

    const name = String(req.body?.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Nama tamu tidak boleh kosong.' });
      return;
    }

    const guestIdx = existing.guests.findIndex((g) => g.id === req.params.guestId);
    if (guestIdx === -1) {
      res.status(404).json({ error: 'Data tamu tidak ditemukan.' });
      return;
    }

    const now = new Date().toISOString();
    existing.guests[guestIdx] = {
      ...existing.guests[guestIdx],
      name,
      updatedAt: now,
    };
    existing.updatedAt = now;
    events[idx] = existing;
    writeEvents(events);
    res.json(existing);
  });

  // Delete guest (Client)
  app.delete('/api/events/:slug/guests/:guestId', (req, res) => {
    const events = readEvents();
    const idx = events.findIndex((ev) => ev.slug === req.params.slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }

    const existing = events[idx];
    if (isEventExpired(existing)) {
      res.status(403).json({ error: 'Acara telah selesai. Data tamu terkunci.' });
      return;
    }

    existing.guests = existing.guests.filter((g) => g.id !== req.params.guestId);
    existing.updatedAt = new Date().toISOString();
    events[idx] = existing;
    writeEvents(events);
    res.json(existing);
  });

  // Submit guest wish (Public invitation page)
  app.post('/api/events/:slug/wishes', (req, res) => {
    const events = readEvents();
    const idx = events.findIndex((ev) => ev.slug === req.params.slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Undangan tidak ditemukan.' });
      return;
    }

    const guestName = String(req.body?.guestName || '').trim() || 'Tamu Undangan';
    const message = String(req.body?.message || '').trim();
    if (!message) {
      res.status(400).json({ error: 'Ucapan selamat tidak boleh kosong.' });
      return;
    }

    const wish = {
      id: crypto.randomUUID(),
      guestName: guestName.slice(0, 120),
      message: message.slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    const existing = events[idx];
    existing.wishes.unshift(wish);
    events[idx] = existing;
    writeEvents(events);
    res.status(201).json(existing);
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Undangan Studio berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
