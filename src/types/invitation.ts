export type EventType =
  | 'pernikahan'
  | 'lamaran'
  | 'peresmian'
  | 'khitanan'
  | 'turun_mandi'
  | 'aqiqah';

export type ThemeId =
  | 'ivory-gold'
  | 'emerald-sage'
  | 'royal-maroon'
  | 'midnight-navy'
  | 'dusty-rose'
  | 'nusantara-terracotta';

export interface EventCoordinates {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface EventPhotos {
  leftUrl: string;
  rightUrl: string;
  mainUrl: string;
  leftIsIllustration: boolean;
  rightIsIllustration: boolean;
  mainIsIllustration: boolean;
}

export interface SupportAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface EventDetails {
  primaryName: string;
  secondaryName: string;
  primaryParents: string;
  secondaryParents: string;
  photos: EventPhotos;
  eventDateTime: string;
  address: string;
  coordinates: EventCoordinates | null;
  musicUrl: string;
  musicName: string;
  support: SupportAccount;
  openingQuote: string;
}

export interface GuestEntry {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuestWish {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
}

export interface InvitationEvent {
  id: string;
  slug: string;
  eventType: EventType;
  maxGuests: number;
  themeId: ThemeId;
  isSaved: boolean;
  createdAt: string;
  updatedAt: string;
  details: EventDetails;
  guests: GuestEntry[];
  wishes: GuestWish[];
}
