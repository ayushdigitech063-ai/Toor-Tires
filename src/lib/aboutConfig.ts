export interface AboutMilestone {
  year: string;
  title: string;
  description: string;
  badge: string;
}

export interface AboutConfig {
  heroEyebrow: string;
  heroTitleWhite: string;
  heroTitleYellow: string;
  heroSubtitle: string;
  heroImage: string;
  journeyBadge: string;
  journeyHeading: string;
  milestones: AboutMilestone[];
}

export const DEFAULT_ABOUT_CONFIG: AboutConfig = {
  heroEyebrow: 'Our Story',
  heroTitleWhite: 'Built for',
  heroTitleYellow: 'Canadian Roads',
  heroSubtitle:
    'From our first warehouse to serving drivers and commercial fleets across Canada, every milestone is driven by safety, quality, and trust.',
  heroImage: '/images/hero-bg.jpg',
  journeyBadge: 'Our Journey',
  journeyHeading: 'Year-by-Year Milestones',
  milestones: [
    {
      year: '2018',
      title: 'The Foundation in Canada',
      description:
        'TOOR TIRE started with a simple mission: bring reliable, high-performance Tires built for harsh Canadian winters and highways at honest prices.',
      badge: 'Founded',
    },
    {
      year: '2020',
      title: 'Direct Factory Imports & Commercial Fleet',
      description:
        'Expanded into commercial trucking with 11R22.5 and 11R24.5 radial Tires, becoming an authorized importer serving fleets and independent owner-operators.',
      badge: 'Fleet Growth',
    },
    {
      year: '2022',
      title: 'Coast-to-Coast Distribution',
      description:
        'Launched regional dispatch hubs across Toronto, Vancouver, Calgary, Edmonton, Winnipeg, and Montreal for fast Canada-wide delivery.',
      badge: 'National Reach',
    },
    {
      year: '2024',
      title: 'Digital Fitment & Online Store',
      description:
        'Introduced our online Tire catalogue and vehicle fitment tools, making it effortless for drivers to find Winter, All-Weather, and Truck Tires.',
      badge: 'Innovation',
    },
    {
      year: '2026',
      title: 'Trusted by Thousands of Drivers',
      description:
        'Continuing to lead with quality-tested global brands, expert fitment support, and dedicated service for every Canadian road.',
      badge: 'Today',
    },
  ],
};

const ABOUT_CONFIG_KEY = 'toortire_about_config';

export function loadAboutConfig(): AboutConfig {
  if (typeof window === 'undefined') return DEFAULT_ABOUT_CONFIG;
  try {
    const raw = localStorage.getItem(ABOUT_CONFIG_KEY);
    if (!raw) return DEFAULT_ABOUT_CONFIG;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_ABOUT_CONFIG, ...parsed };
  } catch {
    return DEFAULT_ABOUT_CONFIG;
  }
}

export function saveAboutConfig(config: AboutConfig) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ABOUT_CONFIG_KEY, JSON.stringify(config));
}
