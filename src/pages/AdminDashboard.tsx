import {
  ArrowUpRight,
  Check,
  Copy,
  Link2,
  Lock,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildClientWorkspaceUrl,
  EVENT_TYPE_CONFIGS,
  EVENT_TYPE_LIST,
  formatIndonesianDate,
  getAppBaseUrl,
} from '../config/eventTypes';
import {
  createEvent,
  deleteEvent,
  isEventCountdownExpired,
  listEvents,
} from '../services/invitationService';
import type { EventType, InvitationEvent } from '../types/invitation';

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

type StatusFilter = 'all' | 'draft' | 'active' | 'expired';

export function AdminDashboard({ onNavigate, onNotify }: AdminDashboardProps) {
  const [events, setEvents] = useState<InvitationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState<EventType>('pernikahan');
  const [maxGuestsInput, setMaxGuestsInput] = useState('150');
  const [submitting, setSubmitting] = useState(false);
  const [createdEvent, setCreatedEvent] = useState<InvitationEvent | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await listEvents();
      setEvents(data);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat daftar acara.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const getStatus = (ev: InvitationEvent): 'draft' | 'active' | 'expired' => {
    if (isEventCountdownExpired(ev)) return 'expired';
    if (ev.isSaved) return 'active';
    return 'draft';
  };

  const stats = useMemo(() => {
    let active = 0;
    let draft = 0;
    let expired = 0;
    let totalGuests = 0;
    for (const ev of events) {
      const st = getStatus(ev);
      if (st === 'active') active++;
      else if (st === 'expired') expired++;
      else draft++;
      totalGuests += ev.guests.length;
    }
    return { total: events.length, active, draft, expired, totalGuests };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      const st = getStatus(ev);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      const cfg = EVENT_TYPE_CONFIGS[ev.eventType];
      return (
        ev.slug.toLowerCase().includes(q) ||
        cfg.label.toLowerCase().includes(q) ||
        (ev.details.primaryName || '').toLowerCase().includes(q) ||
        (ev.details.secondaryName || '').toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, statusFilter]);

  const openAddModal = () => {
    setSelectedEventType('pernikahan');
    setMaxGuestsInput('150');
    setCreatedEvent(null);
    setIsAddModalOpen(true);
  };

  const handleConfirmCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const maxGuests = Number(maxGuestsInput);
    if (!Number.isFinite(maxGuests) || maxGuests < 1) {
      onNotify('error', 'Masukkan jumlah maksimal daftar tamu minimal 1.');
      return;
    }

    try {
      setSubmitting(true);
      const created = await createEvent({
        eventType: selectedEventType,
        maxGuests: Math.floor(maxGuests),
      });
      setCreatedEvent(created);
      setEvents((prev) => [created, ...prev]);
      onNotify('success', 'Link acak undangan klien berhasil dibuat.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal membuat undangan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyClientLink = async (slug: string) => {
    const url = buildClientWorkspaceUrl(getAppBaseUrl(), slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      onNotify('success', 'Link kustomisasi klien disalin ke clipboard.');
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      onNotify('error', 'Gagal menyalin link ke clipboard.');
    }
  };

  const handleDeleteEvent = async (slug: string) => {
    try {
      await deleteEvent(slug);
      setEvents((prev) => prev.filter((ev) => ev.slug !== slug));
      onNotify('success', 'Proyek undangan berhasil dihapus.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus proyek.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#171614]">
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
                document.getElementById('ringkasan')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ringkasan
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('daftar-proyek')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Daftar Link Klien
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('jenis-acara')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Koleksi Acara
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#171614] text-[#FAF8F5] text-sm font-medium hover:bg-[#2B2925] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-14">
        {/* Editorial Studio Hero */}
        <section id="ringkasan" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6 py-2">
              <div className="space-y-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#7C5E34] font-semibold">
                  Atelier Undangan Digital
                </p>
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#171614] text-balance">
                  Rancang Undangan Berkelas untuk Setiap Momen Sakral
                </h1>
                <p className="text-sm sm:text-base text-[#5C5852] leading-relaxed max-w-xl">
                  Terbitkan link kustomisasi acak berkuota tamu bagi klien Anda. Setiap kategori
                  acara hadir dengan tata letak editorial, musik latar, koordinat peta presisi,
                  serta buku ucapan tamu real-time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-semibold hover:bg-[#2B2925] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Acara Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('daftar-proyek')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl border border-[#D8D1C4] bg-white text-[#171614] text-sm font-medium hover:border-[#171614] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Kelola Daftar Link</span>
                </button>
              </div>
            </div>

            {/* Right Curated Atelier Trio */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-3 min-h-[260px]">
              <div className="rounded-2xl overflow-hidden border border-[#E5E0D5] bg-white p-1.5 flex flex-col">
                <img
                  src={EVENT_TYPE_CONFIGS.pernikahan.defaultMainIllustration}
                  alt="Ilustrasi Pernikahan"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl flex-1"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#E5E0D5] bg-white p-1.5 flex flex-col translate-y-3">
                <img
                  src={EVENT_TYPE_CONFIGS.lamaran.defaultMainIllustration}
                  alt="Ilustrasi Lamaran"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl flex-1"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#E5E0D5] bg-white p-1.5 flex flex-col">
                <img
                  src={EVENT_TYPE_CONFIGS.turun_mandi.defaultMainIllustration}
                  alt="Ilustrasi Turun Mandi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl flex-1"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Architectural KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E5E0D5] rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-[#EAE5DA]">
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-[#706B63]">Total Link Dibuat</p>
              <p className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#171614] tabular-nums">
                {stats.total}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-[#706B63]">Undangan Aktif</p>
              <p className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#1B4332] tabular-nums">
                {stats.active}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-[#706B63]">Menunggu Klien</p>
              <p className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#9A5B13] tabular-nums">
                {stats.draft}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-[#706B63]">Tamu Terdaftar</p>
              <p className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#171614] tabular-nums">
                {stats.totalGuests}
              </p>
            </div>
          </div>
        </section>

        {/* Client Links Ledger */}
        <section id="daftar-proyek" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D5] pb-4">
            <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] rounded-xl self-start">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'active', label: 'Aktif' },
                  { id: 'draft', label: 'Belum Diisi' },
                  { id: 'expired', label: 'Selesai' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#171614] shadow-xs'
                      : 'text-[#66615A] hover:text-[#171614]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#857F76] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode link, acara, atau nama klien..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/10 focus:border-[#171614]"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E5E0D5] rounded-2xl p-6 space-y-4 animate-pulse"
                >
                  <div className="h-3.5 bg-[#EDEAE2] rounded w-1/3" />
                  <div className="h-6 bg-[#EDEAE2] rounded w-3/4" />
                  <div className="h-4 bg-[#F4F1EA] rounded w-full" />
                  <div className="h-10 bg-[#F4F1EA] rounded w-full" />
                </div>
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white border border-[#E5E0D5] rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4F1EA] text-[#5C5852] mx-auto flex items-center justify-center">
                <Link2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
                  Belum Ada Link Undangan
                </h2>
                <p className="text-sm text-[#66615A] max-w-md mx-auto">
                  Klik tombol Tambah untuk memilih kategori acara dan menerbitkan link acak baru
                  bagi klien Anda.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-medium hover:bg-[#2B2925] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buat Link Pertama</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEvents.map((ev) => {
                const cfg = EVENT_TYPE_CONFIGS[ev.eventType];
                const status = getStatus(ev);
                const displayTitle =
                  ev.details.primaryName && ev.details.secondaryName && cfg.photoMode === 'couple'
                    ? `${ev.details.primaryName} & ${ev.details.secondaryName}`
                    : ev.details.primaryName || `Undangan ${cfg.label}`;
                const quotaRatio = Math.min(100, (ev.guests.length / ev.maxGuests) * 100);

                return (
                  <article
                    key={ev.id}
                    className="bg-white border border-[#E5E0D5] rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-[#C7BFB0] transition-colors"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#706B63]">
                        <span className="font-semibold text-[#7C5E34] uppercase tracking-wider">
                          {cfg.label}
                        </span>
                        <span
                          className={`font-medium ${
                            status === 'active'
                              ? 'text-[#1B4332]'
                              : status === 'expired'
                              ? 'text-[#9F1239]'
                              : 'text-[#9A5B13]'
                          }`}
                        >
                          {status === 'active'
                            ? 'Aktif'
                            : status === 'expired'
                            ? 'Acara Selesai'
                            : 'Menunggu Klien'}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-editorial text-2xl font-semibold text-[#171614] leading-snug truncate">
                          {displayTitle}
                        </h3>
                        <p className="mt-1 text-xs text-[#706B63] font-mono-nums">
                          #/klien/{ev.slug}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-[#F0ECE3]">
                        <div className="flex items-center justify-between text-xs text-[#5C5852]">
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Users className="w-3.5 h-3.5 text-[#857F76]" />
                            {ev.guests.length} / {ev.maxGuests} Tamu
                          </span>
                          <span>
                            {ev.details.eventDateTime
                              ? formatIndonesianDate(ev.details.eventDateTime)
                              : 'Jadwal belum diisi'}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#F0ECE3] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#7C5E34] transition-all"
                            style={{ width: `${quotaRatio}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/klien/${ev.slug}`)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#171614] text-[#FAF8F5] text-xs font-medium hover:bg-[#2B2925] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {status === 'expired' ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                        <span>{status === 'expired' ? 'Lihat Arsip' : 'Buka Ruang Klien'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyClientLink(ev.slug)}
                        className="inline-flex items-center justify-center px-3 py-2.5 min-h-[42px] min-w-[42px] rounded-xl border border-[#DED8CC] text-[#45413C] hover:bg-[#F5F2EC] transition-colors cursor-pointer"
                        title="Salin link klien"
                        aria-label="Salin link klien"
                      >
                        {copiedSlug === ev.slug ? (
                          <Check className="w-4 h-4 text-[#1B4332]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.slug)}
                        className="inline-flex items-center justify-center px-3 py-2.5 min-h-[42px] min-w-[42px] rounded-xl border border-[#DED8CC] text-[#706B63] hover:text-[#9F1239] hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Hapus acara"
                        aria-label="Hapus acara"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Supported Event Types Gallery */}
        <section id="jenis-acara" className="space-y-5 pt-6 border-t border-[#E5E0D5]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                Kurasi Kategori
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171614] mt-1">
                Enam Nuansa Acara Adaptif
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#66615A] max-w-md">
              Setiap jenis acara otomatis menyesuaikan istilah, struktur foto, ilustrasi, serta
              naskah pesan undangan profesional.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EVENT_TYPE_LIST.map((cfg) => (
              <div
                key={cfg.id}
                className="bg-white border border-[#E5E0D5] rounded-2xl p-4 flex items-center gap-4"
              >
                <img
                  src={cfg.defaultMainIllustration}
                  alt={cfg.label}
                  referrerPolicy="no-referrer"
                  className="w-16 h-20 object-cover rounded-xl border border-[#EAE5DA] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[#7C5E34] font-semibold">
                    {cfg.kickerText}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold text-[#171614]">
                    {cfg.label}
                  </h3>
                  <p className="text-xs text-[#66615A] mt-0.5 leading-relaxed">{cfg.shortDesc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Modal Tambah Acara */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-add-title"
        >
          <div className="bg-[#FAF8F5] border border-[#E5E0D5] rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-up">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#7C5E34] font-semibold">
                  {createdEvent ? 'Link Siap Dibagikan' : 'Buat Proyek Baru'}
                </p>
                <h2
                  id="modal-add-title"
                  className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171614] mt-0.5"
                >
                  {createdEvent ? 'Link Acak Klien Telah Terbit' : 'Pilih Jenis Acara & Kuota'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-xl text-[#706B63] hover:text-[#171614] hover:bg-[#EDEAE2] cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!createdEvent ? (
              <form onSubmit={handleConfirmCreate} className="space-y-5">
                <div className="space-y-2.5">
                  <label className="block text-sm font-semibold text-[#171614]">
                    Kategori Acara
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {EVENT_TYPE_LIST.map((cfg) => {
                      const active = selectedEventType === cfg.id;
                      return (
                        <button
                          key={cfg.id}
                          type="button"
                          onClick={() => setSelectedEventType(cfg.id)}
                          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-[#171614] bg-[#171614] text-[#FAF8F5]'
                              : 'border-[#DED8CC] bg-white text-[#171614] hover:border-[#9E9587]'
                          }`}
                        >
                          <div className="font-editorial text-lg font-semibold leading-tight">
                            {cfg.label}
                          </div>
                          <div
                            className={`text-[11px] mt-1 line-clamp-2 ${
                              active ? 'text-[#D6CFC3]' : 'text-[#66615A]'
                            }`}
                          >
                            {cfg.shortDesc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="max-guests-input"
                    className="block text-sm font-semibold text-[#171614]"
                  >
                    Jumlah Maksimal Daftar Tamu Undangan
                  </label>
                  <input
                    id="max-guests-input"
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={maxGuestsInput}
                    onChange={(e) => setMaxGuestsInput(e.target.value)}
                    placeholder="Contoh: 150"
                    className="w-full px-4 py-3 text-sm bg-white border border-[#DED8CC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#171614]/15 focus:border-[#171614] tabular-nums"
                  />
                  <p className="text-xs text-[#66615A]">
                    Batas jumlah kartu tamu yang dapat dibuat klien pada ruang pengelolaannya.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#DED8CC] bg-white text-sm font-medium text-[#45413C] hover:bg-[#F5F2EC] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 min-h-[44px] rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-semibold hover:bg-[#2B2925] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Membuat Link...' : 'Konfirmasi'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-2.5">
                  <div className="text-xs text-[#66615A]">
                    {EVENT_TYPE_CONFIGS[createdEvent.eventType].label} · Kuota Maksimal{' '}
                    <span className="font-semibold text-[#171614] tabular-nums">
                      {createdEvent.maxGuests} Tamu
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#F8F6F2] border border-[#E5E0D5] rounded-xl px-3.5 py-2.5">
                    <code className="text-xs sm:text-sm font-mono-nums text-[#171614] flex-1 truncate">
                      {buildClientWorkspaceUrl(getAppBaseUrl(), createdEvent.slug)}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyClientLink(createdEvent.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DED8CC] hover:bg-[#F0ECE3] text-xs font-medium text-[#171614] shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#DED8CC] bg-white text-sm font-medium text-[#45413C] hover:bg-[#F5F2EC] cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddModalOpen(false);
                      onNavigate(`/klien/${createdEvent.slug}`);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#171614] text-[#FAF8F5] text-sm font-semibold hover:bg-[#2B2925] cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Buka Ruang Klien</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
