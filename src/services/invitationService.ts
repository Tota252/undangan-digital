import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../firebase';
import type { EventType, GuestEntry, InvitationEvent, ThemeId } from '../types/invitation';

const EVENTS_COLLECTION = 'events';

function randomSlug(): string {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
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

function formatFirestoreError(err: unknown, fallback: string): Error {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as { code?: string }).code);
    if (code === 'permission-denied') {
      return new Error(
        'Akses Firestore ditolak. Pastikan Firestore Database sudah dibuat dan Rules mengizinkan akses.'
      );
    }
    if (code === 'unavailable') {
      return new Error('Koneksi ke Firebase Firestore gagal. Periksa jaringan internet Anda.');
    }
  }
  return err instanceof Error ? err : new Error(fallback);
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
      img.onload = () => {
        const maxSide = 1080;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses gambar di browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        // Output compressed JPEG (~60-120KB) so 3 photos fit safely within Firestore 1MB limit
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas audio.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function uploadMediaFile(
  file: File
): Promise<{ url: string; originalName: string }> {
  if (file.type.startsWith('image/')) {
    const compressedUrl = await compressImageToDataUrl(file);
    return {
      url: compressedUrl,
      originalName: file.name,
    };
  }

  // Audio MP3 upload
  if (file.size <= 600 * 1024) {
    const dataUrl = await readFileAsDataUrl(file);
    return {
      url: dataUrl,
      originalName: file.name,
    };
  }

  // For MP3 > 600KB, attempt Firebase Storage if activated on the user's Firebase project
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `audio/${Date.now()}-${safeName}`);
    await uploadBytes(storageRef, file, { contentType: file.type || 'audio/mpeg' });
    const downloadUrl = await getDownloadURL(storageRef);
    return {
      url: downloadUrl,
      originalName: file.name,
    };
  } catch {
    throw new Error(
      'File MP3 lebih dari 600 KB membutuhkan Firebase Storage aktif, atau tempelkan Link URL MP3 langsung di kolom bawah.'
    );
  }
}

export async function listEvents(): Promise<InvitationEvent[]> {
  try {
    const q = query(collection(db, EVENTS_COLLECTION), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InvitationEvent);
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal memuat daftar acara dari Firestore.');
  }
}

export async function createEvent(payload: {
  eventType: EventType;
  maxGuests: number;
}): Promise<InvitationEvent> {
  const parsedMax = Number(payload.maxGuests);
  if (!Number.isFinite(parsedMax) || parsedMax < 1 || parsedMax > 10000) {
    throw new Error('Jumlah maksimal tamu harus antara 1 sampai 10.000.');
  }

  try {
    let slug = randomSlug();
    for (let i = 0; i < 5; i++) {
      const existing = await getDoc(doc(db, EVENTS_COLLECTION, slug));
      if (!existing.exists()) break;
      slug = randomSlug();
    }

    const now = new Date().toISOString();
    const newEvent: InvitationEvent = {
      id: crypto.randomUUID(),
      slug,
      eventType: payload.eventType,
      maxGuests: Math.floor(parsedMax),
      themeId: getDefaultThemeForEventType(payload.eventType),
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

    await setDoc(doc(db, EVENTS_COLLECTION, slug), newEvent);
    return newEvent;
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal membuat undangan di Firestore.');
  }
}

export async function getEventBySlug(slug: string): Promise<InvitationEvent> {
  try {
    const snap = await getDoc(doc(db, EVENTS_COLLECTION, slug));
    if (!snap.exists()) {
      throw new Error('Undangan tidak ditemukan.');
    }
    return snap.data() as InvitationEvent;
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal memuat data undangan.');
  }
}

export async function updateEvent(
  slug: string,
  payload: Partial<Pick<InvitationEvent, 'details' | 'themeId' | 'isSaved'>>
): Promise<InvitationEvent> {
  const docRef = doc(db, EVENTS_COLLECTION, slug);
  try {
    const updatedEvent = await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) {
        throw new Error('Undangan tidak ditemukan.');
      }
      const existing = snap.data() as InvitationEvent;
      if (isEventCountdownExpired(existing)) {
        throw new Error('Waktu acara sudah selesai. Tautan pengelola klien telah terkunci.');
      }

      const next: InvitationEvent = {
        ...existing,
        themeId: payload.themeId ?? existing.themeId,
        isSaved: typeof payload.isSaved === 'boolean' ? payload.isSaved : true,
        updatedAt: new Date().toISOString(),
        details: payload.details
          ? {
              ...existing.details,
              ...payload.details,
              photos: {
                ...existing.details.photos,
                ...(payload.details.photos || {}),
              },
              support: {
                ...existing.details.support,
                ...(payload.details.support || {}),
              },
            }
          : existing.details,
      };

      tx.update(docRef, {
        themeId: next.themeId,
        isSaved: next.isSaved,
        updatedAt: next.updatedAt,
        details: next.details,
      });

      return next;
    });

    return updatedEvent;
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal menyimpan perubahan acara.');
  }
}

export async function deleteEvent(slug: string): Promise<void> {
  try {
    await deleteDoc(doc(db, EVENTS_COLLECTION, slug));
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal menghapus acara.');
  }
}

export async function addGuest(slug: string, name: string): Promise<InvitationEvent> {
  const trimmed = name.trim();
  if (!trimmed) {
    throw new Error('Nama tamu wajib diisi.');
  }

  const docRef = doc(db, EVENTS_COLLECTION, slug);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) throw new Error('Undangan tidak ditemukan.');

      const existing = snap.data() as InvitationEvent;
      if (isEventCountdownExpired(existing)) {
        throw new Error('Acara telah selesai. Tidak dapat menambah tamu baru.');
      }
      if (existing.guests.length >= existing.maxGuests) {
        throw new Error('Kuota maksimal daftar tamu sudah penuh.');
      }

      const now = new Date().toISOString();
      const guest: GuestEntry = {
        id: crypto.randomUUID(),
        name: trimmed,
        createdAt: now,
        updatedAt: now,
      };

      const nextGuests = [guest, ...existing.guests];
      tx.update(docRef, { guests: nextGuests, updatedAt: now });
      return { ...existing, guests: nextGuests, updatedAt: now };
    });
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal menambahkan tamu.');
  }
}

export async function updateGuest(
  slug: string,
  guestId: string,
  name: string
): Promise<InvitationEvent> {
  const trimmed = name.trim();
  if (!trimmed) {
    throw new Error('Nama tamu tidak boleh kosong.');
  }

  const docRef = doc(db, EVENTS_COLLECTION, slug);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) throw new Error('Undangan tidak ditemukan.');

      const existing = snap.data() as InvitationEvent;
      if (isEventCountdownExpired(existing)) {
        throw new Error('Acara telah selesai. Data tamu terkunci.');
      }

      const now = new Date().toISOString();
      const nextGuests = existing.guests.map((g) =>
        g.id === guestId ? { ...g, name: trimmed, updatedAt: now } : g
      );

      tx.update(docRef, { guests: nextGuests, updatedAt: now });
      return { ...existing, guests: nextGuests, updatedAt: now };
    });
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal memperbarui nama tamu.');
  }
}

export async function deleteGuest(slug: string, guestId: string): Promise<InvitationEvent> {
  const docRef = doc(db, EVENTS_COLLECTION, slug);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) throw new Error('Undangan tidak ditemukan.');

      const existing = snap.data() as InvitationEvent;
      if (isEventCountdownExpired(existing)) {
        throw new Error('Acara telah selesai. Data tamu terkunci.');
      }

      const now = new Date().toISOString();
      const nextGuests = existing.guests.filter((g) => g.id !== guestId);
      tx.update(docRef, { guests: nextGuests, updatedAt: now });
      return { ...existing, guests: nextGuests, updatedAt: now };
    });
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal menghapus tamu.');
  }
}

export async function submitWish(
  slug: string,
  guestName: string,
  message: string
): Promise<InvitationEvent> {
  const trimmedMsg = message.trim();
  if (!trimmedMsg) {
    throw new Error('Ucapan selamat tidak boleh kosong.');
  }

  const docRef = doc(db, EVENTS_COLLECTION, slug);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) throw new Error('Undangan tidak ditemukan.');

      const existing = snap.data() as InvitationEvent;
      const wish = {
        id: crypto.randomUUID(),
        guestName: (guestName.trim() || 'Tamu Undangan').slice(0, 120),
        message: trimmedMsg.slice(0, 1000),
        createdAt: new Date().toISOString(),
      };

      const nextWishes = [wish, ...existing.wishes];
      tx.update(docRef, { wishes: nextWishes });
      return { ...existing, wishes: nextWishes };
    });
  } catch (err) {
    throw formatFirestoreError(err, 'Gagal mengirim ucapan.');
  }
}

export function isEventCountdownExpired(event: InvitationEvent): boolean {
  if (!event.isSaved || !event.details.eventDateTime) return false;
  const target = new Date(event.details.eventDateTime).getTime();
  if (Number.isNaN(target)) return false;
  return Date.now() >= target;
}

export function getEffectiveTheme(event: InvitationEvent): ThemeId {
  return event.themeId || 'ivory-gold';
}

// Re-export updateDoc unused helper guard if needed later
export { updateDoc };
