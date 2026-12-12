import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CreditCard,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Landmark,
  Link2,
  Loader2,
  Lock,
  MapPin,
  Music,
  Palette,
  Save,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildGuestInvitationUrl,
  buildShareInvitationText,
  EVENT_TYPE_CONFIGS,
  formatIndonesianDate,
  formatIndonesianTime,
  getAppBaseUrl,
  INVITATION_THEMES,
  THEME_LIST,
} from '../config/eventTypes';
import {
  addGuest,
  deleteGuest,
  getEventBySlug,
  isEventCountdownExpired,
  updateEvent,
  updateGuest,
  uploadMediaFile,
} from '../services/invitationService';
import type { EventDetails, GuestEntry, InvitationEvent, ThemeId } from '../types/invitation';

interface ClientWorkspaceProps {
  slug: string;
  onNavigate: (path: string) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

function toDatetimeLocalValue(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function ClientWorkspace({ slug, onNavigate, onNotify }: ClientWorkspaceProps) {
  const [event, setEvent] = useState<InvitationEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [details, setDetails] = useState<EventDetails | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>('ivory-gold');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [isGpsConfirmOpen, setIsGpsConfirmOpen] = useState(false);
  const [fetchingGps, setFetchingGps] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [guestNameInput, setGuestNameInput] = useState('');
  const [editingGuest, setEditingGuest] = useState<GuestEntry | null>(null);
  const [guestSubmitting, setGuestSubmitting] = useState(false);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

  const loadEvent = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const data = await getEventBySlug(slug);
      setEvent(data);
      setDetails(data.details);
      setThemeId(data.themeId);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Undangan tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [slug]);

  const expired = useMemo(() => (event ? isEventCountdownExpired(event) : false), [event]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F6F2] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-[#5C5852] text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Memuat ruang kustomisasi undangan...</span>
        </div>
      </div>
    );
  }

  if (loadError || !event || !details) {
    return (
      <div className="min-h-screen bg-[#F8F6F2] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E5E0D5] rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-[#9A5B13] mx-auto" />
          <h1 className="font-editorial text-2xl font-semibold text-[#171614]">
            Link Undangan Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#66615A]">
            {loadError || 'Pastikan tautan yang Anda buka sudah benar.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-medium hover:bg-[#2B2925] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    );
  }

  const cfg = EVENT_TYPE_CONFIGS[event.eventType];
  const currentTheme = INVITATION_THEMES[themeId];
  const quotaReached = event.guests.length >= event.maxGuests;
  const appBaseUrl = getAppBaseUrl();
  const previewUrl =
    buildGuestInvitationUrl(appBaseUrl, event.slug, 'Tamu Undangan') + '&preview=1';

  const handlePhotoUpload = async (
    slot: 'leftUrl' | 'rightUrl' | 'mainUrl',
    flagSlot: 'leftIsIllustration' | 'rightIsIllustration' | 'mainIsIllustration',
    file: File | undefined
  ) => {
    if (!file || expired) return;
    if (!file.type.startsWith('image/')) {
      onNotify('error', 'Harap pilih berkas gambar (JPG, PNG, WEBP).');
      return;
    }

    try {
      setUploadingField(slot);
      const uploaded = await uploadMediaFile(file);
      setDetails((prev) =>
        prev
          ? {
              ...prev,
              photos: {
                ...prev.photos,
                [slot]: uploaded.url,
                [flagSlot]: false,
              },
            }
          : prev
      );
      onNotify('success', 'Foto berhasil diunggah.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleApplyIllustration = (
    slot: 'leftUrl' | 'rightUrl' | 'mainUrl',
    flagSlot: 'leftIsIllustration' | 'rightIsIllustration' | 'mainIsIllustration',
    illustrationUrl: string
  ) => {
    if (expired) return;
    setDetails((prev) =>
      prev
        ? {
            ...prev,
            photos: {
              ...prev.photos,
              [slot]: illustrationUrl,
              [flagSlot]: true,
            },
          }
        : prev
    );
    onNotify('success', 'Foto ilustrasi berhasil dipasang.');
  };

  const handleClearPhoto = (
    slot: 'leftUrl' | 'rightUrl' | 'mainUrl',
    flagSlot: 'leftIsIllustration' | 'rightIsIllustration' | 'mainIsIllustration'
  ) => {
    if (expired) return;
    setDetails((prev) =>
      prev
        ? {
            ...prev,
            photos: {
              ...prev.photos,
              [slot]: '',
              [flagSlot]: false,
            },
          }
        : prev
    );
  };

  const handleMusicUpload = async (file: File | undefined) => {
    if (!file || expired) return;
    const isMp3 =
      file.type === 'audio/mpeg' ||
      file.type === 'audio/mp3' ||
      file.name.toLowerCase().endsWith('.mp3');

    if (!isMp3) {
      onNotify('error', 'Harap pilih berkas lagu berformat MP3 (.mp3).');
      return;
    }

    try {
      setUploadingField('music');
      const uploaded = await uploadMediaFile(file);
      setDetails((prev) =>
        prev
          ? {
              ...prev,
              musicUrl: uploaded.url,
              musicName: uploaded.originalName,
            }
          : prev
      );
      onNotify('success', 'Lagu MP3 berhasil diunggah.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunggah lagu MP3.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleCaptureGps = () => {
    if (!('geolocation' in navigator)) {
      setIsGpsConfirmOpen(false);
      onNotify('error', 'Perangkat atau browser Anda tidak mendukung Geolocation.');
      return;
    }

    setFetchingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetails((prev) =>
          prev
            ? {
                ...prev,
                coordinates: {
                  lat: Number(pos.coords.latitude.toFixed(6)),
                  lng: Number(pos.coords.longitude.toFixed(6)),
                  accuracy: Math.round(pos.coords.accuracy),
                },
              }
            : prev
        );
        setFetchingGps(false);
        setIsGpsConfirmOpen(false);
        onNotify(
          'success',
          `Titik koordinat berhasil diambil (akurasi ±${Math.round(pos.coords.accuracy)} m).`
        );
      },
      (err) => {
        setFetchingGps(false);
        setIsGpsConfirmOpen(false);
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi di browser lalu coba lagi.'
            : 'Gagal mengambil titik koordinat akurasi tinggi. Pastikan GPS perangkat aktif.';
        onNotify('error', msg);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handleSaveEvent = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (expired) {
      onNotify('error', 'Acara telah selesai. Data tidak dapat diubah lagi.');
      return;
    }

    if (!details.primaryName.trim()) {
      onNotify('error', `${cfg.primaryNameLabel} wajib diisi.`);
      return;
    }

    if (cfg.photoMode === 'couple' && !details.secondaryName.trim()) {
      onNotify('error', `${cfg.secondaryNameLabel} wajib diisi.`);
      return;
    }

    if (!details.eventDateTime) {
      onNotify('error', 'Tanggal dan waktu acara wajib diisi pada kalender.');
      return;
    }

    if (!details.address.trim()) {
      onNotify('error', 'Alamat lokasi acara wajib diisi.');
      return;
    }

    try {
      setSaving(true);
      const updated = await updateEvent(event.slug, {
        details,
        themeId,
        isSaved: true,
      });
      setEvent(updated);
      setDetails(updated.details);
      onNotify(
        'success',
        event.isSaved
          ? 'Detail undangan berhasil diperbarui.'
          : 'Kustomisasi acara berhasil disimpan! Anda dapat preview, ubah tema, dan mengundang tamu.'
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan acara.');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectTheme = async (nextThemeId: ThemeId) => {
    if (expired) return;
    setThemeId(nextThemeId);
    try {
      const updated = await updateEvent(event.slug, {
        themeId: nextThemeId,
        isSaved: event.isSaved,
        details,
      });
      setEvent(updated);
      setIsThemeModalOpen(false);
      onNotify('success', `Tema warna "${INVITATION_THEMES[nextThemeId].name}" diterapkan.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui tema warna.');
    }
  };

  const openAddGuestModal = () => {
    if (expired || quotaReached) return;
    setEditingGuest(null);
    setGuestNameInput('');
    setIsGuestModalOpen(true);
  };

  const openEditGuestModal = (guest: GuestEntry) => {
    if (expired) return;
    setEditingGuest(guest);
    setGuestNameInput(guest.name);
    setIsGuestModalOpen(true);
  };

  const handleSubmitGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (expired) return;
    const trimmed = guestNameInput.trim();
    if (!trimmed) {
      onNotify('error', 'Masukkan nama tamu undangan.');
      return;
    }

    try {
      setGuestSubmitting(true);
      const updated = editingGuest
        ? await updateGuest(event.slug, editingGuest.id, trimmed)
        : await addGuest(event.slug, trimmed);
      setEvent(updated);
      setIsGuestModalOpen(false);
      setGuestNameInput('');
      setEditingGuest(null);
      onNotify(
        'success',
        editingGuest
          ? 'Nama tamu berhasil diperbarui.'
          : `Tamu "${trimmed}" berhasil ditambahkan ke daftar undangan.`
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan tamu.');
    } finally {
      setGuestSubmitting(false);
    }
  };

  const handleDeleteGuest = async (guest: GuestEntry) => {
    if (expired) return;
    try {
      const updated = await deleteGuest(event.slug, guest.id);
      setEvent(updated);
      onNotify('success', `Tamu "${guest.name}" dihapus dari daftar.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus tamu.');
    }
  };

  const handleCopyGuestShare = async (guest: GuestEntry) => {
    if (expired) return;
    const latestEvent: InvitationEvent = {
      ...event,
      details,
      themeId,
    };
    const shareText = buildShareInvitationText(latestEvent, guest.name, getAppBaseUrl());
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedGuestId(guest.id);
      onNotify(
        'success',
        `Pesan undangan & link khusus untuk "${guest.name}" disalin ke clipboard.`
      );
      setTimeout(() => setCopiedGuestId(null), 2200);
    } catch {
      onNotify('error', 'Gagal menyalin pesan ke clipboard.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#171614] pb-20">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[#F8F6F2]/90 backdrop-blur-md border-b border-[#E5E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="font-editorial text-2xl font-bold tracking-tight text-[#171614] whitespace-nowrap shrink-0"
          >
            Undangan Studio
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5852]">
            <button
              type="button"
              onClick={() =>
                document.getElementById('form-acara')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Identitas & Foto
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('lokasi-musik')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jadwal & Musik
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('support-acara')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Support Acara
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('daftar-tamu')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Daftar Tamu
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#D8D1C4] bg-white text-[#171614] text-sm font-medium hover:border-[#171614] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Preview Acara</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
        {/* Editorial Header & Command Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E0D5] pb-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#66615A]">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-1 text-[#45413C] hover:text-[#171614] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#7C5E34] uppercase tracking-wider">
                {cfg.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">Kode {event.slug}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Kuota {event.guests.length}/{event.maxGuests} Tamu
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#171614]">
              Ruang Kustomisasi {cfg.label}
            </h1>
            <p className="text-sm text-[#5C5852] max-w-2xl">
              Atur profil acara, foto atau ilustrasi, jadwal kalender, titik koordinat lokasi, lagu
              MP3, rekening tanda kasih, tema warna, serta daftar tamu undangan Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSaveEvent()}
              disabled={saving || expired}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-semibold hover:bg-[#2B2925] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{event.isSaved ? 'Perbarui Acara' : 'Simpan'}</span>
            </button>

            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D8D1C4] bg-white text-[#171614] text-sm font-medium hover:border-[#171614] whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Preview Acara</span>
            </a>

            <button
              type="button"
              disabled={expired}
              onClick={() => setIsThemeModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D8D1C4] bg-white text-[#171614] text-sm font-medium hover:border-[#171614] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-[#D8D1C4] shrink-0"
                style={{ backgroundColor: currentTheme.primary }}
              />
              <Palette className="w-4 h-4" />
              <span>Tema Warna</span>
            </button>

            <button
              type="button"
              disabled={expired || quotaReached}
              onClick={openAddGuestModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143527] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Daftar Undangan</span>
            </button>
          </div>
        </div>

        {/* Expired Lock Banner */}
        {expired && (
          <div className="bg-rose-50/90 border border-rose-200 rounded-2xl p-5 flex items-start gap-3.5">
            <Lock className="w-5 h-5 text-rose-800 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-rose-950">
                Acara Telah Selesai — Link Klien Terkunci
              </h2>
              <p className="text-sm text-rose-900 leading-relaxed">
                Berdasarkan hitung mundur waktu acara ({formatIndonesianDate(event.details.eventDateTime)}{' '}
                pukul {formatIndonesianTime(event.details.eventDateTime)}), acara ini sudah berakhir.
                Link pengelola klien tidak dapat digunakan lagi, namun seluruh link undangan tamu
                tetap dapat dibuka.
              </p>
            </div>
          </div>
        )}

        {/* 2-Column Atelier Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Customization Form */}
          <form onSubmit={handleSaveEvent} className="lg:col-span-7 space-y-6">
            {/* 01. Identitas & Foto */}
            <section
              id="form-acara"
              className="bg-white border border-[#E5E0D5] rounded-2xl p-6 sm:p-7 space-y-6"
            >
              <div className="space-y-1 border-b border-[#F0ECE3] pb-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                  01. Profil & Visual
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                  Identitas & Foto ({cfg.label})
                </h2>
                <p className="text-xs text-[#66615A]">
                  Jika belum memiliki foto pribadi, gunakan tombol Pasang Foto Ilustrasi di setiap
                  kolom.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#171614]">
                    {cfg.primaryNameLabel} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.primaryName}
                    onChange={(e) =>
                      setDetails((prev) => (prev ? { ...prev, primaryName: e.target.value } : prev))
                    }
                    placeholder={cfg.primaryNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#171614]">
                    {cfg.secondaryNameLabel}{' '}
                    {cfg.photoMode === 'couple' && <span className="text-rose-600">*</span>}
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.secondaryName}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev ? { ...prev, secondaryName: e.target.value } : prev
                      )
                    }
                    placeholder={cfg.secondaryNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#171614]">
                    {cfg.primaryParentsLabel}
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.primaryParents}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev ? { ...prev, primaryParents: e.target.value } : prev
                      )
                    }
                    placeholder={cfg.primaryParentsPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#171614]">
                    {cfg.secondaryParentsLabel}
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.secondaryParents}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev ? { ...prev, secondaryParents: e.target.value } : prev
                      )
                    }
                    placeholder={cfg.secondaryParentsPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>
              </div>

              {cfg.photoMode === 'couple' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <PhotoUploadBox
                      label={cfg.leftPhotoLabel}
                      imageUrl={details.photos.leftUrl}
                      isIllustration={details.photos.leftIsIllustration}
                      isUploading={uploadingField === 'leftUrl'}
                      disabled={expired}
                      onUpload={(f) => handlePhotoUpload('leftUrl', 'leftIsIllustration', f)}
                      onUseIllustration={() =>
                        handleApplyIllustration(
                          'leftUrl',
                          'leftIsIllustration',
                          cfg.defaultLeftIllustration
                        )
                      }
                      onClear={() => handleClearPhoto('leftUrl', 'leftIsIllustration')}
                    />
                    <PhotoUploadBox
                      label={cfg.rightPhotoLabel}
                      imageUrl={details.photos.rightUrl}
                      isIllustration={details.photos.rightIsIllustration}
                      isUploading={uploadingField === 'rightUrl'}
                      disabled={expired}
                      onUpload={(f) => handlePhotoUpload('rightUrl', 'rightIsIllustration', f)}
                      onUseIllustration={() =>
                        handleApplyIllustration(
                          'rightUrl',
                          'rightIsIllustration',
                          cfg.defaultRightIllustration
                        )
                      }
                      onClear={() => handleClearPhoto('rightUrl', 'rightIsIllustration')}
                    />
                  </div>

                  <PhotoUploadBox
                    label={cfg.mainPhotoLabel}
                    imageUrl={details.photos.mainUrl}
                    isIllustration={details.photos.mainIsIllustration}
                    isUploading={uploadingField === 'mainUrl'}
                    disabled={expired}
                    wide
                    onUpload={(f) => handlePhotoUpload('mainUrl', 'mainIsIllustration', f)}
                    onUseIllustration={() =>
                      handleApplyIllustration(
                        'mainUrl',
                        'mainIsIllustration',
                        cfg.defaultMainIllustration
                      )
                    }
                    onClear={() => handleClearPhoto('mainUrl', 'mainIsIllustration')}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <PhotoUploadBox
                    label={cfg.mainPhotoLabel}
                    imageUrl={details.photos.mainUrl}
                    isIllustration={details.photos.mainIsIllustration}
                    isUploading={uploadingField === 'mainUrl'}
                    disabled={expired}
                    onUpload={(f) => handlePhotoUpload('mainUrl', 'mainIsIllustration', f)}
                    onUseIllustration={() =>
                      handleApplyIllustration(
                        'mainUrl',
                        'mainIsIllustration',
                        cfg.defaultMainIllustration
                      )
                    }
                    onClear={() => handleClearPhoto('mainUrl', 'mainIsIllustration')}
                  />
                  <PhotoUploadBox
                    label={cfg.leftPhotoLabel}
                    imageUrl={details.photos.leftUrl}
                    isIllustration={details.photos.leftIsIllustration}
                    isUploading={uploadingField === 'leftUrl'}
                    disabled={expired}
                    onUpload={(f) => handlePhotoUpload('leftUrl', 'leftIsIllustration', f)}
                    onUseIllustration={() =>
                      handleApplyIllustration(
                        'leftUrl',
                        'leftIsIllustration',
                        cfg.defaultLeftIllustration
                      )
                    }
                    onClear={() => handleClearPhoto('leftUrl', 'leftIsIllustration')}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#171614]">
                  Kutipan / Doa Pembuka Undangan (Opsional)
                </label>
                <textarea
                  rows={2}
                  disabled={expired}
                  value={details.openingQuote}
                  onChange={(e) =>
                    setDetails((prev) => (prev ? { ...prev, openingQuote: e.target.value } : prev))
                  }
                  placeholder={cfg.defaultQuote}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                />
              </div>
            </section>

            {/* 02. Kalender, Lokasi & Musik */}
            <section
              id="lokasi-musik"
              className="bg-white border border-[#E5E0D5] rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="space-y-1 border-b border-[#F0ECE3] pb-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                  02. Waktu, Tempat & Audio
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                  Kalender Waktu, Koordinat & Lagu MP3
                </h2>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="event-datetime"
                  className="flex items-center gap-2 text-sm font-medium text-[#171614]"
                >
                  <Calendar className="w-4 h-4 text-[#7C5E34]" />
                  <span>
                    Kalender Tanggal & Jam Acara <span className="text-rose-600">*</span>
                  </span>
                </label>
                <input
                  id="event-datetime"
                  type="datetime-local"
                  disabled={expired}
                  value={toDatetimeLocalValue(details.eventDateTime)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDetails((prev) =>
                      prev
                        ? {
                            ...prev,
                            eventDateTime: val ? new Date(val).toISOString() : '',
                          }
                        : prev
                    );
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA] tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="event-address"
                  className="flex items-center gap-2 text-sm font-medium text-[#171614]"
                >
                  <MapPin className="w-4 h-4 text-[#7C5E34]" />
                  <span>
                    Alamat Lengkap Acara <span className="text-rose-600">*</span>
                  </span>
                </label>
                <textarea
                  id="event-address"
                  rows={3}
                  disabled={expired}
                  value={details.address}
                  onChange={(e) =>
                    setDetails((prev) => (prev ? { ...prev, address: e.target.value } : prev))
                  }
                  placeholder="Contoh: Gedung Graha Purnama, Jl. Sudirman No. 45, Kota Padang"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                />
              </div>

              {/* High Accuracy GPS */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D5] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#171614]">
                      Titik Koordinat Lokasi (Akurasi Tinggi)
                    </div>
                    <p className="text-xs text-[#66615A] mt-0.5">
                      Menghasilkan tombol rute Google Maps presisi untuk tamu undangan.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={expired}
                    onClick={() => setIsGpsConfirmOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#171614] text-[#FAF8F5] text-xs font-semibold hover:bg-[#2B2925] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Ambil Titik Koordinat Akurasi Tinggi</span>
                  </button>
                </div>

                {details.coordinates ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E5E0D5] rounded-lg px-3.5 py-2.5 text-xs">
                    <div className="font-mono-nums text-[#171614]">
                      Lat: {details.coordinates.lat}, Lng: {details.coordinates.lng}
                      {details.coordinates.accuracy
                        ? ` · Akurasi ±${details.coordinates.accuracy}m`
                        : ''}
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${details.coordinates.lat},${details.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1B4332] font-semibold hover:underline"
                    >
                      <span>Cek di Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-[#66615A]">Belum ada koordinat GPS tersimpan.</p>
                )}
              </div>

              {/* MP3 Upload */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D5] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Music className="w-4 h-4 text-[#7C5E34] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#171614]">
                        Lagu Latar Undangan (MP3)
                      </div>
                      <p className="text-xs text-[#66615A] mt-0.5">
                        Diputar otomatis saat tamu menekan Buka Undangan.
                      </p>
                    </div>
                  </div>

                  <label
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#D8D1C4] bg-white text-[#171614] text-xs font-semibold hover:border-[#171614] whitespace-nowrap shrink-0 ${
                      expired ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    {uploadingField === 'music' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{details.musicUrl ? 'Ganti Lagu MP3' : 'Pilih Lagu MP3'}</span>
                    <input
                      type="file"
                      accept="audio/mpeg,.mp3"
                      disabled={expired}
                      className="sr-only"
                      onChange={(e) => handleMusicUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C5852]">
                    Atau tempel tautan langsung file audio (.mp3) jika file melebihi 600 KB:
                  </label>
                  <input
                    type="url"
                    disabled={expired}
                    value={details.musicUrl.startsWith('data:') ? '' : details.musicUrl}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev
                          ? {
                              ...prev,
                              musicUrl: e.target.value.trim(),
                              musicName: e.target.value.trim() ? 'Audio dari URL' : '',
                            }
                          : prev
                      )
                    }
                    placeholder="https://contoh-domain.com/lagu-undangan.mp3"
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#DED8CC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>

                {details.musicUrl && (
                  <div className="bg-white border border-[#E5E0D5] rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#171614] truncate">
                        {details.musicName || 'Lagu Latar Undangan.mp3'}
                      </span>
                      {!expired && (
                        <button
                          type="button"
                          onClick={() =>
                            setDetails((prev) =>
                              prev ? { ...prev, musicUrl: '', musicName: '' } : prev
                            )
                          }
                          className="text-rose-700 hover:underline shrink-0 cursor-pointer"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <audio controls src={details.musicUrl} className="w-full h-9" />
                  </div>
                )}
              </div>
            </section>

            {/* 03. Support Acara */}
            <section
              id="support-acara"
              className="bg-white border border-[#E5E0D5] rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="space-y-1 border-b border-[#F0ECE3] pb-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                  03. Tanda Kasih
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                  Support Acara (Rekening Bank / E-Wallet)
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-[#171614]">
                    <Landmark className="w-3.5 h-3.5 text-[#7C5E34]" />
                    <span>Nama Bank</span>
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.support.bankName}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev
                          ? {
                              ...prev,
                              support: { ...prev.support, bankName: e.target.value },
                            }
                          : prev
                      )
                    }
                    placeholder="Contoh: Bank BCA / BSI"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-[#171614]">
                    <CreditCard className="w-3.5 h-3.5 text-[#7C5E34]" />
                    <span>Nomor Rekening</span>
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.support.accountNumber}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev
                          ? {
                              ...prev,
                              support: { ...prev.support, accountNumber: e.target.value },
                            }
                          : prev
                      )
                    }
                    placeholder="Contoh: 1234567890"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA] font-mono-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#171614]">
                    Pemegang Rekening
                  </label>
                  <input
                    type="text"
                    disabled={expired}
                    value={details.support.accountHolder}
                    onChange={(e) =>
                      setDetails((prev) =>
                        prev
                          ? {
                              ...prev,
                              support: { ...prev.support, accountHolder: e.target.value },
                            }
                          : prev
                      )
                    }
                    placeholder="Contoh: Ahmad Fajar Pratama"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] disabled:bg-[#F4F1EA]"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE3]">
                <p className="text-xs text-[#66615A]">
                  Tema terpilih:{' '}
                  <span className="font-semibold text-[#171614]">{currentTheme.name}</span>
                </p>
                <button
                  type="submit"
                  disabled={saving || expired}
                  className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-semibold hover:bg-[#2B2925] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{event.isSaved ? 'Perbarui Acara' : 'Simpan Kustomisasi Acara'}</span>
                </button>
              </div>
            </section>
          </form>

          {/* Right Column: Guest Cards Ledger */}
          <aside id="daftar-tamu" className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E5E0D5] rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#F0ECE3] pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                    Distribusi Tamu
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#171614] flex items-center gap-2 mt-0.5">
                    <span>Daftar Tamu Undangan</span>
                  </h2>
                  <p className="text-xs text-[#66615A] mt-1 tabular-nums">
                    Terisi {event.guests.length} dari maksimal {event.maxGuests} tamu
                  </p>
                </div>

                <button
                  type="button"
                  disabled={expired || quotaReached}
                  onClick={openAddGuestModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold hover:bg-[#143527] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Tambah Daftar Undangan</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="h-1.5 w-full bg-[#F0ECE3] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      quotaReached ? 'bg-[#9A5B13]' : 'bg-[#1B4332]'
                    }`}
                    style={{
                      width: `${Math.min(100, (event.guests.length / event.maxGuests) * 100)}%`,
                    }}
                  />
                </div>
                {quotaReached && (
                  <p className="text-xs text-[#9A5B13] font-medium">
                    Kuota maksimal tamu ({event.maxGuests}) telah penuh.
                  </p>
                )}
              </div>

              {!event.isSaved && (
                <div className="p-3.5 rounded-xl bg-[#FAF6EE] border border-[#E6DEC8] text-xs text-[#6B5430] leading-relaxed">
                  Simpan detail acara terlebih dahulu agar naskah undangan yang disalin memuat
                  nama, waktu, dan alamat lengkap acara Anda.
                </div>
              )}

              {event.guests.length === 0 ? (
                <div className="border border-dashed border-[#DED8CC] rounded-2xl p-8 text-center space-y-2.5">
                  <Users className="w-7 h-7 text-[#857F76] mx-auto" />
                  <p className="font-editorial text-xl font-semibold text-[#171614]">
                    Belum Ada Tamu Undangan
                  </p>
                  <p className="text-xs text-[#66615A]">
                    Klik Tambah Daftar Undangan untuk membuat kartu tamu beserta tautan personalnya.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
                  {event.guests.map((guest) => {
                    const guestUrl = buildGuestInvitationUrl(
                      appBaseUrl,
                      event.slug,
                      guest.name
                    );
                    const isCopied = copiedGuestId === guest.id;

                    return (
                      <div
                        key={guest.id}
                        className="border border-[#E5E0D5] rounded-2xl p-4 bg-[#FAF8F5]/60 hover:bg-white hover:border-[#C7BFB0] transition-colors space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-editorial text-xl font-semibold text-[#171614] truncate">
                              {guest.name}
                            </h3>
                            <p className="text-[11px] font-mono-nums text-[#706B63] truncate mt-0.5">
                              {guestUrl}
                            </p>
                          </div>

                          <a
                            href={guestUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-[#5C5852] hover:text-[#171614] hover:bg-[#EDEAE2] shrink-0"
                            title="Buka undangan tamu ini"
                            aria-label={`Buka undangan ${guest.name}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAE5DA]">
                          <button
                            type="button"
                            disabled={expired}
                            onClick={() => handleCopyGuestShare(guest)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#171614] text-[#FAF8F5] text-xs font-medium hover:bg-[#2B2925] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5" />
                            )}
                            <span>{isCopied ? 'Tersalin!' : 'Salin Undangan & Link'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={expired}
                            onClick={() => openEditGuestModal(guest)}
                            className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[38px] rounded-xl border border-[#DED8CC] bg-white text-[#45413C] text-xs font-medium hover:border-[#171614] disabled:opacity-50 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Ubah</span>
                          </button>

                          <button
                            type="button"
                            disabled={expired}
                            onClick={() => handleDeleteGuest(guest)}
                            className="inline-flex items-center justify-center p-2 min-h-[38px] min-w-[38px] rounded-xl border border-[#DED8CC] bg-white text-[#706B63] hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                            title="Hapus tamu"
                            aria-label={`Hapus ${guest.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Modal Konfirmasi Koordinat GPS Akurasi Tinggi */}
      {isGpsConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF8F5] border border-[#E5E0D5] rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-4 shadow-2xl animate-fade-up">
            <div className="w-11 h-11 rounded-2xl bg-[#F3EFE8] text-[#7C5E34] border border-[#E6DEC8] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                Konfirmasi Lokasi Acara
              </h2>
              <p className="text-sm text-[#171614] leading-relaxed font-medium">
                Pastikan Anda Sekarang Berada di Lokasi Akan Diselenggarakan nya pesta atau acara.
              </p>
              <p className="text-xs text-[#66615A]">
                Sistem akan membaca koordinat GPS akurasi tinggi dari perangkat Anda untuk tombol
                petunjuk arah tamu.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={fetchingGps}
                onClick={() => setIsGpsConfirmOpen(false)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#DED8CC] bg-white text-sm font-medium text-[#45413C] hover:bg-[#F5F2EC] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={fetchingGps}
                onClick={handleCaptureGps}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-semibold hover:bg-[#2B2925] disabled:opacity-60 cursor-pointer"
              >
                {fetchingGps && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{fetchingGps ? 'Mengambil Koordinat...' : 'Ya, Ambil Koordinat'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tema Warna Undangan */}
      {isThemeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF8F5] border border-[#E5E0D5] rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl animate-fade-up">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                  Palet Nuansa
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                  Pilih Tema Warna Undangan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsThemeModalOpen(false)}
                className="p-2 rounded-xl text-[#706B63] hover:text-[#171614] hover:bg-[#EDEAE2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEME_LIST.map((theme) => {
                const selected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelectTheme(theme.id)}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? 'border-[#171614] ring-2 ring-[#171614]/15 bg-white'
                        : 'border-[#E5E0D5] hover:border-[#9E9587] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center -space-x-1.5 shrink-0">
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: theme.primary }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: theme.accent }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-[#DED8CC] shadow-xs"
                          style={{ backgroundColor: theme.bg }}
                        />
                      </div>
                      <span className="font-editorial text-lg font-semibold text-[#171614] truncate">
                        {theme.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#66615A] mt-1.5 leading-snug">
                      {theme.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Ubah Tamu */}
      {isGuestModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF8F5] border border-[#E5E0D5] rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl animate-fade-up">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                  Tamu Undangan
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                  {editingGuest ? 'Ubah Nama Tamu' : 'Tambah Daftar Tamu'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsGuestModalOpen(false)}
                className="p-2 rounded-xl text-[#706B63] hover:text-[#171614] hover:bg-[#EDEAE2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitGuest} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="guest-name-input"
                  className="block text-sm font-semibold text-[#171614]"
                >
                  Nama Tamu Undangan
                </label>
                <input
                  id="guest-name-input"
                  type="text"
                  autoFocus
                  required
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  placeholder="Contoh: Bapak Budi Santoso & Keluarga"
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614]"
                />
                {guestNameInput.trim() && (
                  <div className="p-3 rounded-xl bg-white border border-[#E5E0D5] text-[11px] font-mono-nums text-[#5C5852] break-all">
                    <span className="inline-flex items-center gap-1 text-[#7C5E34] font-medium mr-1">
                      <Link2 className="w-3 h-3" />
                      Link Tamu:
                    </span>
                    {buildGuestInvitationUrl(
                      appBaseUrl,
                      event.slug,
                      guestNameInput.trim()
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsGuestModalOpen(false)}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#DED8CC] bg-white text-sm font-medium text-[#45413C] hover:bg-[#F5F2EC] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={guestSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143527] disabled:opacity-50 cursor-pointer"
                >
                  {guestSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingGuest ? 'Simpan Perubahan' : 'Undang'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface PhotoUploadBoxProps {
  label: string;
  imageUrl: string;
  isIllustration: boolean;
  isUploading: boolean;
  disabled: boolean;
  wide?: boolean;
  onUpload: (file: File | undefined) => void;
  onUseIllustration: () => void;
  onClear: () => void;
}

function PhotoUploadBox({
  label,
  imageUrl,
  isIllustration,
  isUploading,
  disabled,
  wide = false,
  onUpload,
  onUseIllustration,
  onClear,
}: PhotoUploadBoxProps) {
  return (
    <div className="border border-[#E5E0D5] rounded-2xl p-3.5 bg-[#FAF8F5] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#171614]">{label}</span>
        {imageUrl && (
          <span className="text-[11px] text-[#7C5E34] font-medium">
            {isIllustration ? 'Ilustrasi Bawaan' : 'Foto Pribadi'}
          </span>
        )}
      </div>

      <div
        className={`relative w-full ${
          wide ? 'h-52' : 'h-48'
        } rounded-xl border border-[#E5E0D5] bg-white overflow-hidden flex items-center justify-center`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={label}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center px-4 space-y-1.5 text-[#857F76]">
            <ImageIcon className="w-7 h-7 mx-auto" />
            <p className="text-xs">Belum ada foto terpasang</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white border border-[#DED8CC] text-xs font-medium text-[#171614] hover:border-[#171614] whitespace-nowrap ${
            disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
          }`}
        >
          {isUploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          <span>Upload Foto</span>
          <input
            type="file"
            accept="image/*"
            disabled={disabled}
            className="sr-only"
            onChange={(e) => onUpload(e.target.files?.[0])}
          />
        </label>

        <button
          type="button"
          disabled={disabled}
          onClick={onUseIllustration}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#171614] text-[#FAF8F5] text-xs font-medium hover:bg-[#2B2925] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Pasang Foto Ilustrasi</span>
        </button>

        {imageUrl && !disabled && (
          <button
            type="button"
            onClick={onClear}
            className="p-2 min-h-[38px] min-w-[38px] rounded-xl border border-[#DED8CC] bg-white text-[#706B63] hover:text-rose-700 hover:border-rose-200 cursor-pointer"
            title="Hapus foto"
            aria-label={`Hapus ${label}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
