import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Copy,
  Disc3,
  Heart,
  Landmark,
  Loader2,
  MailOpen,
  MapPin,
  MessageSquareHeart,
  Navigation,
  Pause,
  Play,
  Send,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EventOrnament } from '../components/EventOrnament';
import {
  EVENT_TYPE_CONFIGS,
  formatIndonesianDate,
  formatIndonesianTime,
  INVITATION_THEMES,
} from '../config/eventTypes';
import {
  getEventBySlug,
  isEventCountdownExpired,
  submitWish,
} from '../services/invitationService';
import type { InvitationEvent } from '../types/invitation';

interface GuestInvitationProps {
  slug: string;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeCountdown(isoDate: string): CountdownParts {
  if (!isoDate) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export function GuestInvitation({ slug, onNotify }: GuestInvitationProps) {
  const [event, setEvent] = useState<InvitationEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeNav, setActiveNav] = useState<'profil' | 'waktu-lokasi' | 'amplop' | 'ucapan'>(
    'profil'
  );
  const [copiedRekening, setCopiedRekening] = useState(false);

  const [countdown, setCountdown] = useState<CountdownParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  const guestNameFromUrl = useMemo(() => {
    const hashQuery = window.location.hash.includes('?')
      ? window.location.hash.split('?')[1]
      : '';
    const params = new URLSearchParams(hashQuery || window.location.search);
    const tamu = params.get('tamu');
    return tamu && tamu.trim() ? tamu.trim() : 'Tamu Undangan';
  }, [slug]);

  const [wishName, setWishName] = useState(guestNameFromUrl);
  const [wishMessage, setWishMessage] = useState('');
  const [submittingWish, setSubmittingWish] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoScrollRafRef = useRef<number | null>(null);
  const autoScrollActiveRef = useRef(false);

  useEffect(() => {
    setWishName(guestNameFromUrl);
  }, [guestNameFromUrl]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await getEventBySlug(slug);
        if (active) {
          setEvent(data);
          setCountdown(computeCountdown(data.details.eventDateTime));
        }
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Undangan tidak ditemukan.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!event?.details.eventDateTime) return;
    setCountdown(computeCountdown(event.details.eventDateTime));
    const timer = setInterval(() => {
      setCountdown(computeCountdown(event.details.eventDateTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [event?.details.eventDateTime]);

  const stopAutoScroll = () => {
    autoScrollActiveRef.current = false;
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }
  };

  useEffect(() => {
    const handleUserScrollInterrupt = () => {
      if (autoScrollActiveRef.current) {
        stopAutoScroll();
      }
    };

    window.addEventListener('wheel', handleUserScrollInterrupt, { passive: true });
    window.addEventListener('touchstart', handleUserScrollInterrupt, { passive: true });
    window.addEventListener('keydown', handleUserScrollInterrupt);

    return () => {
      stopAutoScroll();
      window.removeEventListener('wheel', handleUserScrollInterrupt);
      window.removeEventListener('touchstart', handleUserScrollInterrupt);
      window.removeEventListener('keydown', handleUserScrollInterrupt);
    };
  }, []);

  const startSlowAutoScroll = () => {
    stopAutoScroll();
    autoScrollActiveRef.current = true;
    let lastTime = performance.now();

    const step = (now: number) => {
      if (!autoScrollActiveRef.current) return;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 4) {
        stopAutoScroll();
        return;
      }

      window.scrollBy(0, Math.max(0.5, dt * 34));
      autoScrollRafRef.current = requestAnimationFrame(step);
    };

    setTimeout(() => {
      if (autoScrollActiveRef.current) {
        lastTime = performance.now();
        autoScrollRafRef.current = requestAnimationFrame(step);
      }
    }, 520);
  };

  const handleOpenInvitation = () => {
    setIsOpened(true);

    if (event?.details.musicUrl && audioRef.current) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }

    setTimeout(() => {
      const target = document.getElementById('profil');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      startSlowAutoScroll();
    }, 140);
  };

  const toggleMusic = () => {
    if (!audioRef.current || !event?.details.musicUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const scrollToSection = (sectionId: 'profil' | 'waktu-lokasi' | 'amplop' | 'ucapan') => {
    stopAutoScroll();
    setActiveNav(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyAccountNumber = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedRekening(true);
      onNotify('success', 'Nomor rekening disalin ke clipboard.');
      setTimeout(() => setCopiedRekening(false), 2000);
    } catch {
      onNotify('error', 'Gagal menyalin nomor rekening.');
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    if (!wishMessage.trim()) {
      onNotify('error', 'Tulis ucapan selamat Anda terlebih dahulu.');
      return;
    }

    try {
      setSubmittingWish(true);
      const updated = await submitWish(
        event.slug,
        wishName.trim() || guestNameFromUrl,
        wishMessage.trim()
      );
      setEvent(updated);
      setWishMessage('');
      onNotify('success', 'Terima kasih, ucapan selamat Anda telah ditampilkan.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengirim ucapan.');
    } finally {
      setSubmittingWish(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F6F2] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-[#5C5852] text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Menyiapkan undangan digital...</span>
        </div>
      </div>
    );
  }

  if (loadError || !event) {
    return (
      <div className="min-h-screen bg-[#F8F6F2] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E5E0D5] rounded-2xl p-8 max-w-md w-full text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-[#9A5B13] mx-auto" />
          <h1 className="font-editorial text-2xl font-semibold text-[#171614]">
            Undangan Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#66615A]">
            {loadError || 'Maaf, tautan undangan ini tidak valid atau sudah dihapus.'}
          </p>
        </div>
      </div>
    );
  }

  const cfg = EVENT_TYPE_CONFIGS[event.eventType];
  const theme = INVITATION_THEMES[event.themeId || cfg.defaultTheme];
  const expired = isEventCountdownExpired(event);

  const mainPhoto = event.details.photos.mainUrl || cfg.defaultMainIllustration;
  const leftPhoto = event.details.photos.leftUrl || cfg.defaultLeftIllustration;
  const rightPhoto = event.details.photos.rightUrl || cfg.defaultRightIllustration;

  const isCouple = cfg.photoMode === 'couple';
  const primaryTitle = event.details.primaryName || cfg.label;
  const secondaryTitle = event.details.secondaryName;
  const headlineDisplay =
    isCouple && secondaryTitle ? `${primaryTitle} & ${secondaryTitle}` : primaryTitle;

  const isExecutive = event.eventType === 'peresmian';
  const displayFontClass = isExecutive ? 'font-sans-display' : 'font-editorial';

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
      className="min-h-screen relative"
    >
      {event.details.musicUrl && (
        <audio
          ref={audioRef}
          src={event.details.musicUrl}
          loop
          preload="auto"
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* COVER UNDANGAN — Bespoke Split Stationery Sheet */}
      {!isOpened ? (
        <section className="min-h-screen flex items-center justify-center p-4 sm:p-8 lg:p-12 relative overflow-hidden">
          {/* Soft atmospheric photo backdrop */}
          <div
            className="absolute inset-0 bg-cover bg-center scale-110 blur-xl opacity-20 pointer-events-none"
            style={{ backgroundImage: `url("${mainPhoto}")` }}
          />

          <div
            className="relative z-10 max-w-5xl w-full rounded-3xl overflow-hidden border shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-stretch animate-fade-up"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }}
          >
            {/* Left Plate: Archival Photo / Illustration */}
            <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] lg:min-h-[580px] overflow-hidden">
              <img
                src={mainPhoto}
                alt={headlineDisplay}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `linear-gradient(to top, ${theme.coverOverlay} 5%, rgba(0,0,0,0.08) 45%, transparent 100%)`,
                }}
              />
              {/* Subtle inset stationery frame */}
              <div className="absolute inset-4 rounded-2xl border border-white/25 pointer-events-none" />

              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-[11px] uppercase tracking-[0.24em] opacity-90">
                  {cfg.kickerText}
                </p>
                {event.details.eventDateTime && (
                  <p className="text-xs sm:text-sm mt-1 opacity-95 font-medium">
                    {formatIndonesianDate(event.details.eventDateTime)}
                  </p>
                )}
              </div>
            </div>

            {/* Right Plate: Formal Stationery Typography & Guest Nameplate */}
            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between text-center relative">
              {/* Fine inner hairline stationery frame */}
              <div
                className="hidden sm:block absolute inset-4 rounded-2xl border pointer-events-none"
                style={{ borderColor: theme.border }}
              />

              <div className="relative z-10 space-y-4 pt-2">
                <p
                  className="text-[11px] uppercase tracking-[0.25em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  Undangan {cfg.label}
                </p>

                <h1
                  className={`${displayFontClass} text-4xl sm:text-5xl font-semibold leading-[1.1] text-balance`}
                  style={{ color: theme.primary }}
                >
                  {headlineDisplay}
                </h1>

                <div className="pt-1">
                  <EventOrnament style={cfg.ornamentStyle} color={theme.accent} />
                </div>
              </div>

              <div className="relative z-10 space-y-5 my-6">
                {expired && (
                  <div
                    className="inline-block px-3.5 py-1.5 rounded-lg text-xs font-semibold border"
                    style={{
                      backgroundColor: theme.surfaceAlt,
                      borderColor: theme.border,
                      color: theme.primary,
                    }}
                  >
                    Acara Telah Selesai · Arsip Undangan
                  </div>
                )}

                <div
                  className="rounded-2xl border py-5 px-6 space-y-1.5"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                  }}
                >
                  <p
                    className="text-[11px] uppercase tracking-[0.2em]"
                    style={{ color: theme.muted }}
                  >
                    Kepada Yth. Bapak/Ibu/Saudara/i
                  </p>
                  <p
                    className={`${displayFontClass} text-2xl sm:text-3xl font-semibold`}
                    style={{ color: theme.primary }}
                  >
                    {guestNameFromUrl}
                  </p>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.muted }}>
                  {cfg.coverSubtitle}
                </p>
              </div>

              <div className="relative z-10 pb-2">
                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  style={{
                    backgroundColor: theme.primary,
                    color: theme.buttonText,
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 min-h-[48px] rounded-xl text-sm font-semibold shadow-md hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <MailOpen className="w-4 h-4" />
                  <span>Buka Undangan</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* OPENED INVITATION — Publication-Grade Ceremonial Flow */
        <div className="pb-28">
          {/* Masthead Hero */}
          <header
            className="relative h-[60vh] min-h-[400px] max-h-[580px] w-full overflow-hidden"
            style={{ backgroundColor: theme.surfaceAlt }}
          >
            <img
              src={mainPhoto}
              alt={headlineDisplay}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 flex flex-col items-center justify-end text-center px-6 pb-14 text-white"
              style={{
                background: `linear-gradient(to top, ${theme.coverOverlay} 22%, rgba(0,0,0,0.22) 65%, rgba(0,0,0,0.12) 100%)`,
              }}
            >
              <p className="text-xs uppercase tracking-[0.28em] opacity-90">{cfg.kickerText}</p>
              <h1
                className={`${displayFontClass} text-4xl sm:text-6xl font-semibold mt-2.5 text-balance max-w-4xl leading-[1.08]`}
              >
                {headlineDisplay}
              </h1>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm opacity-90">
                {event.details.eventDateTime && (
                  <span>{formatIndonesianDate(event.details.eventDateTime)}</span>
                )}
                <span aria-hidden="true">·</span>
                <span>
                  Tamu Yth. <strong className="font-semibold">{guestNameFromUrl}</strong>
                </span>
              </div>
            </div>
          </header>

          <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 -mt-7 relative z-10">
            {/* Expired Notice */}
            {expired && (
              <div
                className="rounded-2xl border p-5 text-center space-y-1 shadow-sm"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                }}
              >
                <p className="font-editorial text-xl font-semibold" style={{ color: theme.primary }}>
                  Acara Telah Selesai
                </p>
                <p className="text-xs sm:text-sm" style={{ color: theme.muted }}>
                  Terima kasih atas doa restu, kehadiran, dan kehangatan yang telah diberikan.
                </p>
              </div>
            )}

            {/* 01 · PROFIL & KUTIPAN */}
            <section
              id="profil"
              className="rounded-3xl border p-7 sm:p-12 space-y-10 shadow-sm scroll-mt-6"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="text-center space-y-3">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  01 · {cfg.label}
                </p>
                <h2
                  className={`${displayFontClass} text-3xl sm:text-4xl font-semibold`}
                  style={{ color: theme.primary }}
                >
                  {cfg.profileSectionTitle}
                </h2>
                <EventOrnament style={cfg.ornamentStyle} color={theme.accent} />
              </div>

              {/* Editorial Pull Quote (Top/Bottom hairline dividers, no thick left bar) */}
              <blockquote
                className="max-w-2xl mx-auto py-6 border-y text-center"
                style={{ borderColor: theme.border }}
              >
                <p
                  className="font-editorial text-xl sm:text-2xl italic leading-relaxed"
                  style={{ color: theme.text }}
                >
                  "{event.details.openingQuote || cfg.defaultQuote}"
                </p>
              </blockquote>

              {isCouple ? (
                /* Side-by-Side Archway Portraits */
                <div className="grid grid-cols-1 md:grid-cols-11 gap-8 items-center pt-2">
                  <div className="md:col-span-5 text-center space-y-4">
                    <div
                      className="mx-auto w-52 h-68 sm:w-60 sm:h-80 rounded-t-full rounded-b-2xl overflow-hidden border p-1.5"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      <img
                        src={leftPhoto}
                        alt={event.details.primaryName || cfg.primaryNameLabel}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-t-full rounded-b-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <h3
                        className={`${displayFontClass} text-2xl sm:text-3xl font-semibold`}
                        style={{ color: theme.primary }}
                      >
                        {event.details.primaryName || '-'}
                      </h3>
                      {event.details.primaryParents && (
                        <p
                          className="text-xs sm:text-sm leading-relaxed max-w-xs mx-auto"
                          style={{ color: theme.muted }}
                        >
                          {event.details.primaryParents}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-1 flex items-center justify-center">
                    <span
                      className="font-editorial text-5xl italic font-medium"
                      style={{ color: theme.accent }}
                    >
                      &amp;
                    </span>
                  </div>

                  <div className="md:col-span-5 text-center space-y-4">
                    <div
                      className="mx-auto w-52 h-68 sm:w-60 sm:h-80 rounded-t-full rounded-b-2xl overflow-hidden border p-1.5"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      <img
                        src={rightPhoto}
                        alt={event.details.secondaryName || cfg.secondaryNameLabel}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-t-full rounded-b-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <h3
                        className={`${displayFontClass} text-2xl sm:text-3xl font-semibold`}
                        style={{ color: theme.primary }}
                      >
                        {event.details.secondaryName || '-'}
                      </h3>
                      {event.details.secondaryParents && (
                        <p
                          className="text-xs sm:text-sm leading-relaxed max-w-xs mx-auto"
                          style={{ color: theme.muted }}
                        >
                          {event.details.secondaryParents}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Adaptive Featured Gallery Layout */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
                  <div className="md:col-span-6 flex items-end justify-center gap-4">
                    <div
                      className="w-52 h-72 sm:w-60 sm:h-80 rounded-2xl overflow-hidden border p-1.5 shrink-0"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      <img
                        src={mainPhoto}
                        alt={event.details.primaryName || cfg.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    </div>
                    <div
                      className="w-32 h-44 sm:w-36 sm:h-52 rounded-2xl overflow-hidden border p-1.5 shrink-0 hidden sm:block"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      <img
                        src={leftPhoto}
                        alt={cfg.leftPhotoLabel}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-6 space-y-4 text-center md:text-left">
                    <p
                      className="text-xs uppercase tracking-[0.2em] font-semibold"
                      style={{ color: theme.accent }}
                    >
                      {cfg.kickerText}
                    </p>
                    <h3
                      className={`${displayFontClass} text-3xl sm:text-4xl font-semibold leading-tight`}
                      style={{ color: theme.primary }}
                    >
                      {event.details.primaryName || '-'}
                    </h3>
                    {event.details.secondaryName && (
                      <p className="text-sm sm:text-base font-medium" style={{ color: theme.text }}>
                        {event.details.secondaryName}
                      </p>
                    )}
                    {event.details.primaryParents && (
                      <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
                        {event.details.primaryParents}
                      </p>
                    )}
                    {event.details.secondaryParents && (
                      <p
                        className="text-xs sm:text-sm pt-3 border-t leading-relaxed"
                        style={{ color: theme.muted, borderColor: theme.border }}
                      >
                        {event.details.secondaryParents}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* 02 · WAKTU, HITUNG MUNDUR & LOKASI */}
            <section
              id="waktu-lokasi"
              className="rounded-3xl border p-7 sm:p-12 space-y-10 shadow-sm scroll-mt-6"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="text-center space-y-3">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  02 · Rangkaian Waktu
                </p>
                <h2
                  className={`${displayFontClass} text-3xl sm:text-4xl font-semibold`}
                  style={{ color: theme.primary }}
                >
                  Waktu & Lokasi Acara
                </h2>
                <EventOrnament style={cfg.ornamentStyle} color={theme.accent} />
              </div>

              {/* Broadsheet Countdown Strip with vertical hairline dividers */}
              <div
                className="grid grid-cols-4 max-w-2xl mx-auto rounded-2xl border divide-x"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                }}
              >
                {[
                  { label: 'Hari', value: countdown.days },
                  { label: 'Jam', value: countdown.hours },
                  { label: 'Menit', value: countdown.minutes },
                  { label: 'Detik', value: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="py-5 px-2 text-center"
                    style={{ borderColor: theme.border }}
                  >
                    <div
                      className="font-editorial text-3xl sm:text-5xl font-semibold tabular-nums leading-none"
                      style={{ color: theme.primary }}
                    >
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div
                      className="text-[11px] uppercase tracking-widest mt-2"
                      style={{ color: theme.muted }}
                    >
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Date/Time & Venue Definition Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div
                  className="rounded-2xl border p-6 space-y-3"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                  }}
                >
                  <div className="flex items-center gap-2.5 text-xs uppercase tracking-widest font-semibold" style={{ color: theme.accent }}>
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span>Hari & Tanggal</span>
                  </div>
                  <p className="font-editorial text-2xl font-semibold" style={{ color: theme.primary }}>
                    {formatIndonesianDate(event.details.eventDateTime)}
                  </p>
                  <div
                    className="flex items-center gap-2 text-sm pt-3 border-t"
                    style={{ color: theme.muted, borderColor: theme.border }}
                  >
                    <Clock className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">
                      Pukul {formatIndonesianTime(event.details.eventDateTime)} — Selesai
                    </span>
                  </div>
                </div>

                <div
                  className="rounded-2xl border p-6 space-y-4 flex flex-col justify-between"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                  }}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5 text-xs uppercase tracking-widest font-semibold" style={{ color: theme.accent }}>
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Lokasi Penyelenggaraan</span>
                    </div>
                    <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text }}>
                      {event.details.address || 'Alamat belum ditambahkan'}
                    </p>
                  </div>

                  {event.details.coordinates && (
                    <div className="pt-1">
                      <a
                        href={`https://www.google.com/maps?q=${event.details.coordinates.lat},${event.details.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: theme.primary,
                          color: theme.buttonText,
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold hover:opacity-95 transition-opacity w-full sm:w-auto"
                      >
                        <Navigation className="w-4 h-4" />
                        <span>Buka Rute Google Maps</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 03 · SUPPORT ACARA */}
            <section
              id="amplop"
              className="rounded-3xl border p-7 sm:p-12 space-y-8 shadow-sm scroll-mt-6"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="text-center space-y-3 max-w-xl mx-auto">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  03 · Tanda Kasih
                </p>
                <h2
                  className={`${displayFontClass} text-3xl sm:text-4xl font-semibold`}
                  style={{ color: theme.primary }}
                >
                  {cfg.supportTitle}
                </h2>
                <EventOrnament style={cfg.ornamentStyle} color={theme.accent} />
                <p className="text-xs sm:text-sm leading-relaxed pt-1" style={{ color: theme.muted }}>
                  {cfg.supportDescription}
                </p>
              </div>

              {event.details.support.accountNumber ? (
                <div
                  className="max-w-md mx-auto rounded-2xl border p-7 text-center space-y-3.5 relative"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                  }}
                >
                  <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest font-semibold" style={{ color: theme.accent }}>
                    <Landmark className="w-4 h-4" />
                    <span>{event.details.support.bankName || 'Rekening Bank'}</span>
                  </div>

                  <p
                    className="font-mono-nums text-2xl sm:text-3xl font-bold tracking-wider"
                    style={{ color: theme.primary }}
                  >
                    {event.details.support.accountNumber}
                  </p>

                  <p className="text-sm font-medium" style={{ color: theme.text }}>
                    a.n. {event.details.support.accountHolder || '-'}
                  </p>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopyAccountNumber(event.details.support.accountNumber)}
                      style={{
                        backgroundColor: theme.primary,
                        color: theme.buttonText,
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold hover:opacity-95 cursor-pointer"
                    >
                      {copiedRekening ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copiedRekening ? 'Nomor Disalin' : 'Salin Nomor Rekening'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-center text-xs sm:text-sm" style={{ color: theme.muted }}>
                  Kehadiran dan doa restu Anda adalah kehormatan terbesar bagi kami.
                </p>
              )}
            </section>

            {/* 04 · BUKU UCAPAN SELAMAT */}
            <section
              id="ucapan"
              className="rounded-3xl border p-7 sm:p-12 space-y-8 shadow-sm scroll-mt-6"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="text-center space-y-3 max-w-xl mx-auto">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  04 · Buku Tamu
                </p>
                <h2
                  className={`${displayFontClass} text-3xl sm:text-4xl font-semibold`}
                  style={{ color: theme.primary }}
                >
                  Ucapan Selamat & Doa Restu
                </h2>
                <EventOrnament style={cfg.ornamentStyle} color={theme.accent} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Form Column */}
                <form
                  onSubmit={handleSubmitWish}
                  className="lg:col-span-5 rounded-2xl border p-5 sm:p-6 space-y-4"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                  }}
                >
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold">
                      <User className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                      <span>Nama Pengirim</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={wishName}
                      onChange={(e) => setWishName(e.target.value)}
                      placeholder="Nama Anda"
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                      className="w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold">
                      <MessageSquareHeart className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                      <span>Ucapan & Doa</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={wishMessage}
                      onChange={(e) => setWishMessage(e.target.value)}
                      placeholder="Tuliskan ucapan selamat dan doa terbaik Anda..."
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                      className="w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingWish}
                    style={{
                      backgroundColor: theme.primary,
                      color: theme.buttonText,
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-sm font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  >
                    {submittingWish ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>Kirim Ucapan Selamat</span>
                  </button>
                </form>

                {/* Wishes Ledger Column */}
                <div className="lg:col-span-7 space-y-3">
                  <div
                    className="flex items-center justify-between pb-2 border-b text-xs font-semibold tabular-nums"
                    style={{ color: theme.muted, borderColor: theme.border }}
                  >
                    <span>Catatan Doa & Ucapan</span>
                    <span>{event.wishes.length} Ucapan</span>
                  </div>

                  {event.wishes.length === 0 ? (
                    <p className="text-sm py-8 text-center" style={{ color: theme.muted }}>
                      Belum ada ucapan. Jadilah yang pertama menulis doa restu untuk acara ini.
                    </p>
                  ) : (
                    <div className="divide-y max-h-[420px] overflow-y-auto pr-1" style={{ borderColor: theme.border }}>
                      {event.wishes.map((w) => (
                        <article
                          key={w.id}
                          className="py-4 space-y-1.5"
                          style={{ borderColor: theme.border }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3
                              className="font-editorial text-xl font-semibold"
                              style={{ color: theme.primary }}
                            >
                              {w.guestName}
                            </h3>
                            <span className="text-[11px] tabular-nums" style={{ color: theme.muted }}>
                              {new Intl.DateTimeFormat('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              }).format(new Date(w.createdAt))}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed" style={{ color: theme.text }}>
                            {w.message}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </main>

          {/* Floating Music Disc Control */}
          {event.details.musicUrl && (
            <button
              type="button"
              onClick={toggleMusic}
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.primary,
              }}
              className="fixed bottom-20 right-4 sm:right-6 z-40 w-11 h-11 rounded-full border shadow-lg flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
              title={isPlaying ? 'Jeda musik' : 'Putar musik'}
            >
              {isPlaying ? (
                <div className="relative flex items-center justify-center">
                  <Disc3 className="w-5 h-5 animate-disc-spin" />
                  <Pause className="w-2.5 h-2.5 absolute" />
                </div>
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
          )}

          {/* Bottom Navigation Bar (<= 15% mobile height) */}
          <nav
            aria-label="Navigasi Undangan"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }}
            className="fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md shadow-sm"
          >
            <div className="max-w-lg mx-auto grid grid-cols-4 h-16">
              {(
                [
                  { id: 'profil', label: 'Profil', icon: Heart },
                  { id: 'waktu-lokasi', label: 'Waktu & Peta', icon: MapPin },
                  { id: 'amplop', label: 'Support', icon: Landmark },
                  { id: 'ucapan', label: 'Ucapan', icon: MessageSquareHeart },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    style={{
                      color: active ? theme.primary : theme.muted,
                    }}
                    className="relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    {active && (
                      <span
                        className="absolute top-0 left-4 right-4 h-0.5 rounded-full"
                        style={{ backgroundColor: theme.primary }}
                      />
                    )}
                    <Icon className="w-4 h-4" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
