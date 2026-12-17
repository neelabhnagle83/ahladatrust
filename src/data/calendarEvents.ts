export type CalendarEventVariant = 'peach' | 'amber' | 'neutral';

export interface CalendarEventItem {
  id: string;
  dateIso: string; // YYYY-MM-DD
  badgeLabel: string; // e.g. 'Birthday', 'Special Meal', "Founders' Day", 'Diwali', 'Get Together', 'Christmas'
  description: string;
  variant: CalendarEventVariant;
}

export const EVENT_TYPE_PRESETS: {
  label: string;
  variant: CalendarEventVariant;
  defaultDescription: string;
}[] = [
  {
    label: 'Birthday',
    variant: 'peach',
    defaultDescription: 'Special meal sponsored for birthday celebration',
  },
  {
    label: 'Special Meal',
    variant: 'amber',
    defaultDescription: 'Special meal sponsored by a well-wisher',
  },
  {
    label: "Founders' Day",
    variant: 'neutral',
    defaultDescription: 'Meal and remembrance gathering',
  },
  {
    label: 'Diwali',
    variant: 'peach',
    defaultDescription: 'Festive meal and activities',
  },
  {
    label: 'Get Together',
    variant: 'amber',
    defaultDescription: 'Music, games and gratitude session',
  },
  {
    label: 'Christmas',
    variant: 'peach',
    defaultDescription: 'Special meal and fellowship',
  },
];

export const INITIAL_CALENDAR_EVENTS: CalendarEventItem[] = [
  {
    id: 'evt-nov-14',
    dateIso: '2026-11-14',
    badgeLabel: 'Special Meal',
    description: 'Community elders lunch sponsored by well-wisher',
    variant: 'amber',
  },
  {
    id: 'evt-nov-21',
    dateIso: '2026-11-21',
    badgeLabel: 'Get Together',
    description: 'Monthly trust fellowship & meal service',
    variant: 'amber',
  },
  {
    id: 'evt-dec-03',
    dateIso: '2026-12-03',
    badgeLabel: 'Birthday',
    description: 'Special meal for 3 elders',
    variant: 'peach',
  },
  {
    id: 'evt-dec-08',
    dateIso: '2026-12-08',
    badgeLabel: 'Special Meal',
    description: 'Meal sponsored by a well-wisher',
    variant: 'amber',
  },
  {
    id: 'evt-dec-10',
    dateIso: '2026-12-10',
    badgeLabel: "Founders' Day",
    description: 'Meal and remembrance gathering',
    variant: 'neutral',
  },
  {
    id: 'evt-dec-12',
    dateIso: '2026-12-12',
    badgeLabel: 'Diwali',
    description: 'Festive meal and activities',
    variant: 'peach',
  },
  {
    id: 'evt-dec-15',
    dateIso: '2026-12-15',
    badgeLabel: 'Special Meal',
    description: 'Special meal sponsored for senior residents',
    variant: 'amber',
  },
  {
    id: 'evt-dec-18',
    dateIso: '2026-12-18',
    badgeLabel: 'Get Together',
    description: 'Music, games and gratitude session',
    variant: 'amber',
  },
  {
    id: 'evt-dec-25',
    dateIso: '2026-12-25',
    badgeLabel: 'Christmas',
    description: 'Special meal and fellowship',
    variant: 'peach',
  },
  {
    id: 'evt-dec-28',
    dateIso: '2026-12-28',
    badgeLabel: 'Birthday',
    description: 'Special meal for elder birthday celebration',
    variant: 'peach',
  },
  {
    id: 'evt-jan-01',
    dateIso: '2027-01-01',
    badgeLabel: 'Special Meal',
    description: 'New Year celebratory meal distribution',
    variant: 'amber',
  },
  {
    id: 'evt-jan-14',
    dateIso: '2027-01-14',
    badgeLabel: 'Special Meal',
    description: 'Sankranti festive meal and sweets',
    variant: 'peach',
  },
];

export function formatDateIso(year: number, monthZeroBased: number, day: number): string {
  const m = String(monthZeroBased + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function getBadgeVariantClasses(variant: CalendarEventVariant): string {
  if (variant === 'peach') {
    return 'bg-[#fde7d9] text-[#b23801]';
  }
  if (variant === 'amber') {
    return 'bg-[#fef2dc] text-[#9a5508]';
  }
  return 'bg-[#f4f1ed] text-[#3b332f]';
}
