import imgAqiqah from '../assets/images/illustration_aqiqah_1797047780412.jpg';
import imgKhitanan from '../assets/images/illustration_khitanan_1797047781278.jpg';
import imgLamaran from '../assets/images/illustration_lamaran_1797047778838.jpg';
import imgPeresmian from '../assets/images/illustration_peresmian_1797047782976.jpg';
import imgPernikahan from '../assets/images/illustration_pernikahan_1797047777984.jpg';
import imgTurunMandi from '../assets/images/illustration_turun_mandi_1797047781448.jpg';
import svgKeluarga from '../assets/illustrations/keluarga.svg';
import svgPria from '../assets/illustrations/pria.svg';
import svgTokoh from '../assets/illustrations/tokoh.svg';
import svgWanita from '../assets/illustrations/wanita.svg';
import type { EventType, InvitationEvent, ThemeId } from '../types/invitation';

export interface EventTypeConfig {
  id: EventType;
  label: string;
  shortDesc: string;
  kickerText: string;
  coverSubtitle: string;
  photoMode: 'couple' | 'featured';
  primaryNameLabel: string;
  primaryNamePlaceholder: string;
  primaryParentsLabel: string;
  primaryParentsPlaceholder: string;
  secondaryNameLabel: string;
  secondaryNamePlaceholder: string;
  secondaryParentsLabel: string;
  secondaryParentsPlaceholder: string;
  leftPhotoLabel: string;
  rightPhotoLabel: string;
  mainPhotoLabel: string;
  defaultLeftIllustration: string;
  defaultRightIllustration: string;
  defaultMainIllustration: string;
  defaultQuote: string;
  defaultTheme: ThemeId;
  ornamentStyle: 'arch' | 'botanical' | 'islamic' | 'heritage' | 'cradle' | 'architectural';
  profileSectionTitle: string;
  supportTitle: string;
  supportDescription: string;
}

export interface ThemePalette {
  id: ThemeId;
  name: string;
  description: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  border: string;
  coverOverlay: string;
  buttonText: string;
}

export const INVITATION_THEMES: Record<ThemeId, ThemePalette> = {
  'ivory-gold': {
    id: 'ivory-gold',
    name: 'Gading & Emas Klasik',
    description: 'Nuansa hangat gading lembut dengan aksen emas halus',
    bg: '#FAF8F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EFE8',
    primary: '#7C5E34',
    accent: '#B68D40',
    text: '#231F1A',
    muted: '#6B6257',
    border: '#E6DEC8',
    coverOverlay: 'rgba(28, 22, 14, 0.56)',
    buttonText: '#FFFFFF',
  },
  'emerald-sage': {
    id: 'emerald-sage',
    name: 'Zamrud & Sage',
    description: 'Hijau zamrud tenang dan daun sage alami',
    bg: '#F4F7F5',
    surface: '#FFFFFF',
    surfaceAlt: '#E8EFEA',
    primary: '#1B4332',
    accent: '#40916C',
    text: '#13241B',
    muted: '#4E6357',
    border: '#D1DFD6',
    coverOverlay: 'rgba(13, 35, 24, 0.58)',
    buttonText: '#FFFFFF',
  },
  'royal-maroon': {
    id: 'royal-maroon',
    name: 'Marun Keraton',
    description: 'Anggun bernuansa adat Nusantara klasik',
    bg: '#FAF5F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F3E7E8',
    primary: '#6B1D2F',
    accent: '#9E3349',
    text: '#261418',
    muted: '#6E5258',
    border: '#E6D1D5',
    coverOverlay: 'rgba(42, 10, 18, 0.58)',
    buttonText: '#FFFFFF',
  },
  'midnight-navy': {
    id: 'midnight-navy',
    name: 'Biru Malam & Perak',
    description: 'Tegas, berwibawa, dan modern minimalis',
    bg: '#F4F6FA',
    surface: '#FFFFFF',
    surfaceAlt: '#E9EEF7',
    primary: '#1E293B',
    accent: '#334155',
    text: '#0F172A',
    muted: '#526075',
    border: '#D5DEE9',
    coverOverlay: 'rgba(15, 23, 42, 0.62)',
    buttonText: '#FFFFFF',
  },
  'dusty-rose': {
    id: 'dusty-rose',
    name: 'Mawar Lembut',
    description: 'Romantis, teduh, dan penuh kehangatan',
    bg: '#FBF7F8',
    surface: '#FFFFFF',
    surfaceAlt: '#F5E9EC',
    primary: '#8B4A58',
    accent: '#B56B7C',
    text: '#2D1B20',
    muted: '#73575E',
    border: '#EAD6DC',
    coverOverlay: 'rgba(48, 22, 29, 0.54)',
    buttonText: '#FFFFFF',
  },
  'nusantara-terracotta': {
    id: 'nusantara-terracotta',
    name: 'Terakota Nusantara',
    description: 'Hangat membumi dengan sentuhan tradisi',
    bg: '#FBF7F3',
    surface: '#FFFFFF',
    surfaceAlt: '#F4EAE1',
    primary: '#8C4327',
    accent: '#B85D3B',
    text: '#291912',
    muted: '#6F584D',
    border: '#E7D6C8',
    coverOverlay: 'rgba(46, 20, 10, 0.56)',
    buttonText: '#FFFFFF',
  },
};

export const EVENT_TYPE_CONFIGS: Record<EventType, EventTypeConfig> = {
  pernikahan: {
    id: 'pernikahan',
    label: 'Pernikahan',
    shortDesc: 'Walimatul Ursy & Resepsi Pernikahan',
    kickerText: 'The Wedding Celebration',
    coverSubtitle:
      'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.',
    photoMode: 'couple',
    primaryNameLabel: 'Nama Mempelai Pria',
    primaryNamePlaceholder: 'Contoh: Ahmad Fajar Pratama, S.T.',
    primaryParentsLabel: 'Nama Orang Tua Mempelai Pria',
    primaryParentsPlaceholder: 'Putra dari Bapak H. Rahman & Ibu Hj. Siti Aminah',
    secondaryNameLabel: 'Nama Mempelai Wanita',
    secondaryNamePlaceholder: 'Contoh: Nisa Aulia Putri, S.E.',
    secondaryParentsLabel: 'Nama Orang Tua Mempelai Wanita',
    secondaryParentsPlaceholder: 'Putri dari Bapak Hendra Wijaya & Ibu Kartika Sari',
    leftPhotoLabel: 'Foto Mempelai Pria (Kiri)',
    rightPhotoLabel: 'Foto Mempelai Wanita (Kanan)',
    mainPhotoLabel: 'Foto Berdua (Cover & Utama)',
    defaultLeftIllustration: svgPria,
    defaultRightIllustration: svgWanita,
    defaultMainIllustration: imgPernikahan,
    defaultQuote:
      'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya.',
    defaultTheme: 'ivory-gold',
    ornamentStyle: 'arch',
    profileSectionTitle: 'Mempelai Berbahagia',
    supportTitle: 'Tanda Kasih & Amplop Digital',
    supportDescription:
      'Doa restu Bapak/Ibu/Saudara/i merupakan karunia yang sangat berarti bagi kami. Apabila berkenan memberikan tanda kasih, dapat melalui rekening berikut:',
  },
  lamaran: {
    id: 'lamaran',
    label: 'Lamaran',
    shortDesc: 'Acara Pertunangan & Khitbah',
    kickerText: 'The Engagement Ceremony',
    coverSubtitle:
      'Dengan penuh rasa syukur, kami mengundang kehadiran Bapak/Ibu/Saudara/i pada acara pertunangan dan silaturahmi keluarga kami.',
    photoMode: 'couple',
    primaryNameLabel: 'Nama Calon Pengantin Pria',
    primaryNamePlaceholder: 'Contoh: Dimas Aditya Nugroho',
    primaryParentsLabel: 'Nama Orang Tua Calon Pria',
    primaryParentsPlaceholder: 'Putra dari Bapak Surya & Ibu Ratna Dewi',
    secondaryNameLabel: 'Nama Calon Pengantin Wanita',
    secondaryNamePlaceholder: 'Contoh: Larasati Kusuma',
    secondaryParentsLabel: 'Nama Orang Tua Calon Wanita',
    secondaryParentsPlaceholder: 'Putri dari Bapak Bambang & Ibu Sri Wahyuni',
    leftPhotoLabel: 'Foto Calon Pria (Kiri)',
    rightPhotoLabel: 'Foto Calon Wanita (Kanan)',
    mainPhotoLabel: 'Foto Berdua Pasangan (Cover & Utama)',
    defaultLeftIllustration: svgPria,
    defaultRightIllustration: svgWanita,
    defaultMainIllustration: imgLamaran,
    defaultQuote:
      'Dua hati yang saling mendekat dalam niat baik, semoga senantiasa dimudahkan langkahnya menuju ikatan suci yang diridhoi.',
    defaultTheme: 'emerald-sage',
    ornamentStyle: 'botanical',
    profileSectionTitle: 'Calon Pasangan',
    supportTitle: 'Kado & Tanda Kasih',
    supportDescription:
      'Kehadiran dan doa restu Anda adalah kehormatan terbesar bagi kedua keluarga kami.',
  },
  khitanan: {
    id: 'khitanan',
    label: 'Khitanan',
    shortDesc: 'Walimatul Khitan & Syukuran Anak',
    kickerText: 'Walimatul Khitan',
    coverSubtitle:
      'Dengan memohon rahmat Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara syukuran khitanan putra kami.',
    photoMode: 'featured',
    primaryNameLabel: 'Nama Anak yang Dikhitan',
    primaryNamePlaceholder: 'Contoh: Muhammad Rayyan Al-Fatih',
    primaryParentsLabel: 'Nama Kedua Orang Tua',
    primaryParentsPlaceholder: 'Putra tercinta dari Bapak Rizky & Ibu Nadia',
    secondaryNameLabel: 'Nama Panggilan / Keterangan Singkat',
    secondaryNamePlaceholder: 'Contoh: Ananda Rayyan (Usia 8 Tahun)',
    secondaryParentsLabel: 'Turut Mengundang / Keluarga Besar',
    secondaryParentsPlaceholder: 'Keluarga Besar H. Ahmad & Hj. Fatimah',
    leftPhotoLabel: 'Foto Keluarga / Momen',
    rightPhotoLabel: 'Foto Pendamping',
    mainPhotoLabel: 'Foto Utama Anak',
    defaultLeftIllustration: svgKeluarga,
    defaultRightIllustration: svgKeluarga,
    defaultMainIllustration: imgKhitanan,
    defaultQuote:
      'Ya Allah, jadikanlah ananda anak yang sholeh, sehat jasmani dan rohani, berbakti kepada kedua orang tua, serta bermanfaat bagi agama dan sesama.',
    defaultTheme: 'emerald-sage',
    ornamentStyle: 'islamic',
    profileSectionTitle: 'Putra Tercinta',
    supportTitle: 'Tanda Kasih untuk Ananda',
    supportDescription:
      'Doa tulus untuk kesalehan dan masa depan ananda adalah hadiah terindah bagi keluarga kami.',
  },
  turun_mandi: {
    id: 'turun_mandi',
    label: 'Turun Mandi',
    shortDesc: 'Tradisi Adat Penyambutan Bayi',
    kickerText: 'Upacara Adat Turun Mandi',
    coverSubtitle:
      'Dengan penuh rasa syukur atas kelahiran buah hati kami, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara adat Turun Mandi.',
    photoMode: 'featured',
    primaryNameLabel: 'Nama Bayi / Anak',
    primaryNamePlaceholder: 'Contoh: Adzkia Zahra Putri',
    primaryParentsLabel: 'Nama Ayah & Bunda',
    primaryParentsPlaceholder: 'Buah hati dari Bapak Arif & Ibu Melati',
    secondaryNameLabel: 'Keterangan Kelahiran / Panggilan',
    secondaryNamePlaceholder: 'Contoh: Lahir 12 November 2026',
    secondaryParentsLabel: 'Niniak Mamak / Keluarga Besar',
    secondaryParentsPlaceholder: 'Keluarga Besar Suku Chaniago & Koto',
    leftPhotoLabel: 'Foto Anak Bersama Orang Tua',
    rightPhotoLabel: 'Foto Keluarga',
    mainPhotoLabel: 'Foto Utama Bayi / Anak',
    defaultLeftIllustration: svgKeluarga,
    defaultRightIllustration: svgKeluarga,
    defaultMainIllustration: imgTurunMandi,
    defaultQuote:
      'Semoga ananda tumbuh menjadi pribadi yang berakhlak mulia, sehat, cerdas, dan senantiasa membawa keberkahan bagi keluarga serta kampung halaman.',
    defaultTheme: 'royal-maroon',
    ornamentStyle: 'heritage',
    profileSectionTitle: 'Buah Hati Tercinta',
    supportTitle: 'Tali Kasih & Kado Kelahiran',
    supportDescription:
      'Terima kasih atas doa, restu, dan kehangatan silaturahmi yang diberikan kepada buah hati kami.',
  },
  aqiqah: {
    id: 'aqiqah',
    label: 'Aqiqah',
    shortDesc: 'Tasyakuran Aqiqah & Pemberian Nama',
    kickerText: 'Tasyakuran Aqiqah',
    coverSubtitle:
      'Alhamdulillah telah lahir buah hati kami dengan selamat. Kami mengundang Bapak/Ibu/Saudara/i dalam acara tasyakuran aqiqah dan doa bersama.',
    photoMode: 'featured',
    primaryNameLabel: 'Nama Anak / Bayi',
    primaryNamePlaceholder: 'Contoh: Zayd Ibrahim Malik',
    primaryParentsLabel: 'Nama Ayah & Bunda',
    primaryParentsPlaceholder: 'Putra dari Bapak Fikri & Ibu Hana',
    secondaryNameLabel: 'Makna Nama / Hari Lahir',
    secondaryNamePlaceholder: 'Contoh: Anak yang tumbuh mulia dan dermawan',
    secondaryParentsLabel: 'Keluarga Besar / Turut Mengundang',
    secondaryParentsPlaceholder: 'Keluarga Besar Bapak H. Yusuf & Ibu Aminah',
    leftPhotoLabel: 'Foto Keluarga / Orang Tua',
    rightPhotoLabel: 'Foto Momen',
    mainPhotoLabel: 'Foto Utama Bayi / Anak',
    defaultLeftIllustration: svgKeluarga,
    defaultRightIllustration: svgKeluarga,
    defaultMainIllustration: imgAqiqah,
    defaultQuote:
      'Setiap anak tergadai dengan aqiqahnya; disembelihkan baginya pada hari ketujuh, dicukur rambutnya, dan diberi nama yang baik.',
    defaultTheme: 'dusty-rose',
    ornamentStyle: 'cradle',
    profileSectionTitle: 'Profil Buah Hati',
    supportTitle: 'Kado & Tanda Kasih',
    supportDescription:
      'Doa keberkahan untuk sang buah hati merupakan kebahagiaan terbesar bagi keluarga kami.',
  },
  peresmian: {
    id: 'peresmian',
    label: 'Peresmian',
    shortDesc: 'Grand Opening, Kantor, Gedung & Usaha',
    kickerText: 'Grand Opening & Inauguration',
    coverSubtitle:
      'Dengan hormat, kami mengundang Bapak/Ibu/Rekan Mitra untuk menghadiri acara peresmian dan syukuran pembukaan tempat baru kami.',
    photoMode: 'featured',
    primaryNameLabel: 'Nama Acara / Gedung / Usaha',
    primaryNamePlaceholder: 'Contoh: Grand Opening Pavilion Nusantara',
    primaryParentsLabel: 'Nama Penyelenggara / Pimpinan / Instansi',
    primaryParentsPlaceholder: 'PT Karya Mandiri Sejahtera · Direktur: Bpk. Hadi Santoso',
    secondaryNameLabel: 'Slogan / Tema Peresmian',
    secondaryNamePlaceholder: 'Contoh: Melangkah Bersama Menuju Inovasi Baru',
    secondaryParentsLabel: 'Catatan Acara / Dress Code',
    secondaryParentsPlaceholder: 'Batik / Smart Formal · Ramah Tamah & Pemotongan Pita',
    leftPhotoLabel: 'Foto Pimpinan / Logo Usaha',
    rightPhotoLabel: 'Foto Pendukung',
    mainPhotoLabel: 'Foto Utama Lokasi / Acara',
    defaultLeftIllustration: svgTokoh,
    defaultRightIllustration: svgTokoh,
    defaultMainIllustration: imgPeresmian,
    defaultQuote:
      'Setiap langkah awal yang dibangun dengan integritas dan kolaborasi akan melahirkan karya yang memberi manfaat luas.',
    defaultTheme: 'midnight-navy',
    ornamentStyle: 'architectural',
    profileSectionTitle: 'Informasi Peresmian',
    supportTitle: 'Dukungan & Apresiasi Mitra',
    supportDescription:
      'Kehadiran dan dukungan Anda merupakan kehormatan besar bagi langkah baru kami.',
  },
};

export const EVENT_TYPE_LIST: EventTypeConfig[] = [
  EVENT_TYPE_CONFIGS.pernikahan,
  EVENT_TYPE_CONFIGS.lamaran,
  EVENT_TYPE_CONFIGS.peresmian,
  EVENT_TYPE_CONFIGS.khitanan,
  EVENT_TYPE_CONFIGS.turun_mandi,
  EVENT_TYPE_CONFIGS.aqiqah,
];

export const THEME_LIST: ThemePalette[] = Object.values(INVITATION_THEMES);

export function getAppBaseUrl(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  return `${window.location.origin}${path}`;
}

export function buildClientWorkspaceUrl(baseUrl: string, slug: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `${cleanBase}/#/klien/${slug}`;
}

export function buildGuestInvitationUrl(
  baseUrl: string,
  slug: string,
  guestName: string
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const encodedName = encodeURIComponent(guestName.trim());
  return `${cleanBase}/#/undangan/${slug}?tamu=${encodedName}`;
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatIndonesianTime(isoDate: string): string {
  if (!isoDate) return '-';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  const timeStr = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${timeStr} WIB`;
}

export function buildShareInvitationText(
  event: InvitationEvent,
  guestName: string,
  baseUrl: string
): string {
  const cfg = EVENT_TYPE_CONFIGS[event.eventType];
  const url = buildGuestInvitationUrl(baseUrl, event.slug, guestName);
  const dateLabel = formatIndonesianDate(event.details.eventDateTime);
  const timeLabel = formatIndonesianTime(event.details.eventDateTime);
  const address = event.details.address || 'Lokasi tertera pada undangan';

  switch (event.eventType) {
    case 'pernikahan': {
      const groom = event.details.primaryName || 'Mempelai Pria';
      const bride = event.details.secondaryName || 'Mempelai Wanita';
      return [
        `✨ *UNDANGAN PERNIKAHAN* ✨`,
        ``,
        `Kepada Yth. Bapak/Ibu/Saudara/i:`,
        `*${guestName}*`,
        ``,
        `Assalamu'alaikum Warahmatullahi Wabarakatuh.`,
        `Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Anda untuk menghadiri acara pernikahan kami:`,
        ``,
        `💍 *${groom} & ${bride}*`,
        ``,
        `📅 Hari/Tanggal: ${dateLabel}`,
        `⏰ Pukul: ${timeLabel}`,
        `📍 Lokasi: ${address}`,
        ``,
        `Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu.`,
        ``,
        `🔗 Buka Undangan Digital Anda:`,
        url,
        ``,
        `Terima kasih atas perhatian dan doa restunya. 🙏💐`,
      ].join('\n');
    }

    case 'lamaran': {
      const groom = event.details.primaryName || 'Calon Pria';
      const bride = event.details.secondaryName || 'Calon Wanita';
      return [
        `🌿 *UNDANGAN PERTUNANGAN & LAMARAN* 🌿`,
        ``,
        `Kepada Yth. Bapak/Ibu/Saudara/i:`,
        `*${guestName}*`,
        ``,
        `Dengan penuh rasa syukur dan bahagia, kami mengundang kehadiran Anda dalam momen istimewa acara lamaran:`,
        ``,
        `🤍 *${groom} & ${bride}*`,
        ``,
        `📅 Hari/Tanggal: ${dateLabel}`,
        `⏰ Pukul: ${timeLabel}`,
        `📍 Lokasi: ${address}`,
        ``,
        `Kehadiran dan doa restu Anda akan menambah keberkahan bagi langkah awal keluarga kami.`,
        ``,
        `🔗 Lihat Detail Undangan:`,
        url,
        ``,
        `Sampai jumpa di hari bahagia kami. 🌸🙏`,
      ].join('\n');
    }

    case 'khitanan': {
      const child = event.details.primaryName || 'Putra Kami';
      const parents = event.details.primaryParents || 'Keluarga';
      return [
        `🌙 *UNDANGAN WALIMATUL KHITAN* 🌙`,
        ``,
        `Kepada Yth. Bapak/Ibu/Saudara/i:`,
        `*${guestName}*`,
        ``,
        `Assalamu'alaikum Warahmatullahi Wabarakatuh.`,
        `Dengan memohon rahmat Allah SWT, kami mengundang Anda untuk menghadiri tasyakuran khitanan putra kami:`,
        ``,
        `👦 *${child}*`,
        `👨‍👩‍👦 ${parents}`,
        ``,
        `📅 Hari/Tanggal: ${dateLabel}`,
        `⏰ Pukul: ${timeLabel}`,
        `📍 Lokasi: ${address}`,
        ``,
        `Mohon doa restu semoga ananda menjadi anak yang sholeh, sehat, dan berbakti kepada orang tua.`,
        ``,
        `🔗 Buka Undangan Digital:`,
        url,
        ``,
        `Terima kasih atas kehadiran dan doanya. 🤲✨`,
      ].join('\n');
    }

    case 'turun_mandi': {
      const child = event.details.primaryName || 'Buah Hati Kami';
      const parents = event.details.primaryParents || 'Ayah & Bunda';
      return [
        `🌺 *UNDANGAN UPACARA ADAT TURUN MANDI* 🌺`,
        ``,
        `Kepada Yth. Bapak/Ibu/Saudara/i:`,
        `*${guestName}*`,
        ``,
        `Dengan penuh rasa syukur atas lahirnya buah hati kami, kami mengundang kehadiran Bapak/Ibu/Saudara/i pada acara adat Turun Mandi:`,
        ``,
        `👶 *${child}*`,
        `🏡 ${parents}`,
        ``,
        `📅 Hari/Tanggal: ${dateLabel}`,
        `⏰ Pukul: ${timeLabel}`,
        `📍 Lokasi: ${address}`,
        ``,
        `Kehadiran serta doa restu Anda menjadi kehormatan dan kebahagiaan bagi keluarga kami.`,
        ``,
        `🔗 Buka Undangan Digital:`,
        url,
        ``,
        `Terima kasih banyak. 🙏🌿`,
      ].join('\n');
    }

    case 'aqiqah': {
      const child = event.details.primaryName || 'Buah Hati Kami';
      const parents = event.details.primaryParents || 'Ayah & Bunda';
      return [
        `✨ *UNDANGAN TASYAKURAN AQIQAH* ✨`,
        ``,
        `Kepada Yth. Bapak/Ibu/Saudara/i:`,
        `*${guestName}*`,
        ``,
        `Assalamu'alaikum Warahmatullahi Wabarakatuh.`,
        `Alhamdulillah telah lahir buah hati kami. Kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri tasyakuran aqiqah dan doa bersama untuk:`,
        ``,
        `🍼 *${child}*`,
        `👨‍👩‍👧 ${parents}`,
        ``,
        `📅 Hari/Tanggal: ${dateLabel}`,
        `⏰ Pukul: ${timeLabel}`,
        `📍 Lokasi: ${address}`,
        ``,
        `🔗 Buka Undangan Digital:`,
        url,
        ``,
        `Jazakumullahu khairan katsiran atas doa dan kehadirannya. 🤲🤍`,
      ].join('\n');
    }

    case 'peresmian': {
      const title = event.details.primaryName || cfg.label;
      const host = event.details.primaryParents || 'Panitia Penyelenggara';
      return [
        `🏛️ *UNDANGAN RESMI PERESMIAN* 🏛️`,
        ``,
        `Kepada Yth. Bapak/Ibu/Rekan Mitra:`,
        `*${guestName}*`,
        ``,
        `Dengan hormat, kami mengundang kehadiran Bapak/Ibu untuk menyaksikan serta merayakan acara peresmian:`,
        ``,
        `🎀 *${title}*`,
        `🏢 ${host}`,
        ``,
        `📅 Hari/Tanggal: ${dateLabel}`,
        `⏰ Pukul: ${timeLabel}`,
        `📍 Lokasi: ${address}`,
        ``,
        `Kehadiran Anda merupakan kehormatan besar bagi kelancaran dan keberhasilan acara ini.`,
        ``,
        `🔗 Akses Undangan & Rute Lokasi:`,
        url,
        ``,
        `Hormat kami, Panitia Penyelenggara. 🤝✨`,
      ].join('\n');
    }
  }
}
