export const DEFAULT_APPLICATIONS = [
  'Long Haul',
  'Regional Haul',
  'On & Off Road',
  'Urban',
  'Coach',
  'Winter',
];

export const DEFAULT_POSITIONS = [
  'All',
  'Steer(All)',
  'Drive',
  'Trailer',
];

const APP_KEY = 'toortire_applications';
const POS_KEY = 'toortire_positions';

export function loadApplications(): string[] {
  if (typeof window === 'undefined') return DEFAULT_APPLICATIONS;
  try {
    const raw = localStorage.getItem(APP_KEY);
    if (!raw) return DEFAULT_APPLICATIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_APPLICATIONS;
  } catch {
    return DEFAULT_APPLICATIONS;
  }
}

export function saveApplications(list: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(APP_KEY, JSON.stringify(list));
}

export function loadPositions(): string[] {
  if (typeof window === 'undefined') return DEFAULT_POSITIONS;
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (!raw) return DEFAULT_POSITIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_POSITIONS;
  } catch {
    return DEFAULT_POSITIONS;
  }
}

export function savePositions(list: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(POS_KEY, JSON.stringify(list));
}

export const DEFAULT_SEASONS = [
  'winter',
  'all-weather',
  'all-season',
  'truck-suv',
];

const SEASON_KEY = 'toortire_seasons';

export function loadSeasons(): string[] {
  if (typeof window === 'undefined') return DEFAULT_SEASONS;
  try {
    const raw = localStorage.getItem(SEASON_KEY);
    if (!raw) return DEFAULT_SEASONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SEASONS;
  } catch {
    return DEFAULT_SEASONS;
  }
}

export function saveSeasons(list: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SEASON_KEY, JSON.stringify(list));
}

const FEATURED_CATS_KEY = 'toortire_featured_categories';
const FEATURED_PRODS_KEY = 'toortire_featured_products';

export function loadFeaturedCategories(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FEATURED_CATS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFeaturedCategories(ids: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(FEATURED_CATS_KEY, JSON.stringify(ids));
}

export function loadFeaturedProducts(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FEATURED_PRODS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFeaturedProducts(ids: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(FEATURED_PRODS_KEY, JSON.stringify(ids));
}
