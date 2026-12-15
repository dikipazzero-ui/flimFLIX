export type StreamType = 'mp4' | 'embed' | 'youtube';

export interface StreamSource {
  type: StreamType;
  label: string;
  provider: string;
  url: string;
  watchUrl?: string;
  isFullMovie?: boolean;
}

export type StreamKey =
  | 'indonesia_classic_1'
  | 'indonesia_classic_2'
  | 'indonesia_classic_3'
  | 'action_hd'
  | 'horror_hd'
  | 'drama_hd'
  | 'comedy_family_hd'
  | 'scifi_hd'
  | 'korea_classic'
  | 'japan_classic'
  | 'india_classic';

export type MovieContentKind = 'full-movie' | 'official-trailer' | 'catalog-preview';

export interface Movie {
  id: string;
  title: string;
  year: number;
  duration: string;
  rating: number;
  match: number;
  age: 'SU' | '13+' | '17+';
  country: string;
  flag: string;
  genres: string[];
  director: string;
  cast: string;
  source: string;
  topRank?: number;
  featured?: boolean;
  palette: [string, string, string];
  synopsis: string;
  streamKey: StreamKey;
  contentKind?: MovieContentKind;
  sources?: StreamSource[];
}

export type NavSectionId =
  | 'home'
  | 'indonesia'
  | 'hollywood'
  | 'korea'
  | 'anime'
  | 'bollywood'
  | 'catalog'
  | 'history'
  | 'mylist';

export type YearEraFilter = 'ALL' | '2020s' | '2010s' | '2000s' | 'classic';
export type SortOption = 'popular' | 'newest' | 'rating';

export type PassType = 'none' | 'weekly' | 'monthly';
export type TicketType = 'single' | 'weekly' | 'monthly';
export type PaymentMethod = 'QRIS' | 'GoPay' | 'DANA' | 'OVO' | 'Virtual Account';

export interface UserProfileData {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  passType: PassType;
  passExpiresAt: number;
}

export interface WatchHistoryEntry {
  movieId: string;
  title: string;
  country: string;
  year: number;
  duration: string;
  watchedSeconds: number;
  lastWatchedAtMs: number;
}

export interface TicketReceipt {
  ticketId: string;
  ticketType: TicketType;
  movieId: string;
  movieTitle: string;
  amountIdr: number;
  paymentMethod: PaymentMethod;
  status: 'paid';
  purchasedAtMs: number;
}

export interface AppUpdateInfo {
  version: string;
  releaseDate: string;
  title: string;
  highlights: string[];
}
