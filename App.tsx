import React, { useEffect, useRef, useState } from 'react';

type PetSpecies = 'Dog' | 'Cat';
type SpeciesFilter = 'All' | PetSpecies;
type TopTab = 'daily' | 'hourly' | 'calendar' | 'clients';
type ProfileTab = 'care' | 'bookings';

interface PetColorTheme {
  id: string;
  label: string;
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
  rowTint: string;
  dotBg: string;
}

const PET_COLOR_THEMES: PetColorTheme[] = [
  {
    id: 'teal',
    label: 'Teal',
    badgeBg: 'bg-teal-100',
    badgeText: 'text-teal-900',
    borderAccent: 'border-l-4 border-l-teal-500',
    rowTint: 'bg-teal-50/40',
    dotBg: 'bg-teal-500',
  },
  {
    id: 'sky',
    label: 'Sky',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-900',
    borderAccent: 'border-l-4 border-l-sky-500',
    rowTint: 'bg-sky-50/40',
    dotBg: 'bg-sky-500',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-900',
    borderAccent: 'border-l-4 border-l-indigo-500',
    rowTint: 'bg-indigo-50/40',
    dotBg: 'bg-indigo-500',
  },
  {
    id: 'amber',
    label: 'Amber',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-950',
    borderAccent: 'border-l-4 border-l-amber-500',
    rowTint: 'bg-amber-50/40',
    dotBg: 'bg-amber-500',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-950',
    borderAccent: 'border-l-4 border-l-emerald-500',
    rowTint: 'bg-emerald-50/40',
    dotBg: 'bg-emerald-500',
  },
  {
    id: 'rose',
    label: 'Rose',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-950',
    borderAccent: 'border-l-4 border-l-rose-500',
    rowTint: 'bg-rose-50/40',
    dotBg: 'bg-rose-500',
  },
  {
    id: 'violet',
    label: 'Violet',
    badgeBg: 'bg-violet-100',
    badgeText: 'text-violet-950',
    borderAccent: 'border-l-4 border-l-violet-500',
    rowTint: 'bg-violet-50/40',
    dotBg: 'bg-violet-500',
  },
  {
    id: 'cyan',
    label: 'Cyan',
    badgeBg: 'bg-cyan-100',
    badgeText: 'text-cyan-950',
    borderAccent: 'border-l-4 border-l-cyan-500',
    rowTint: 'bg-cyan-50/40',
    dotBg: 'bg-cyan-500',
  },
];

interface CareScheduleRow {
  id: string;
  time: string;
  amount: string;
  foodOrMed: string;
  howGiven: string;
  done: boolean;
}

interface PetProfile {
  id: string;
  petName: string;
  species: PetSpecies;
  colorId: string;
  photoUrl: string;
  foodAndMedsRows: CareScheduleRow[];
}

interface PastSitRecord {
  id: string;
  dates: string;
  service: string;
  amountPaid: string;
  paid: boolean;
  notes: string;
}

interface FutureBookingRecord {
  id: string;
  dates: string;
  service: string;
  rateOrTotal: string;
  notes: string;
}

interface ChecklistEntry {
  id: string;
  label: string;
  done: boolean;
}

interface ServiceRateSet {
  dropInVisit: string;
  overnightSit: string;
  walkOrCheckIn: string;
}

interface DefaultRates {
  dog: ServiceRateSet;
  cat: ServiceRateSet;
  extraPetAddOn: string;
}

interface HouseholdSit {
  id: string;
  ownerName: string;
  isActiveBooking: boolean;
  areaOrAddress?: string;
  milesFromPrevStop?: number;
  pets: PetProfile[];
  useCustomRate: boolean;
  customRate: string;
  accessNotes: string;
  wifiInfo: string;
  outsideAndWalks: string;
  emergencyAndVet: string;
  checklist: ChecklistEntry[];
  additionalTasks: ChecklistEntry[];
  sitterNotes: string;
  pastSits: PastSitRecord[];
  futureBookings: FutureBookingRecord[];
  templates: {
    arrival: string;
    daily: string;
    departure: string;
  };
}

function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

const STORAGE_KEY = 'sitsync_pawpad_sitter_v9';
const RATES_STORAGE_KEY = 'sitsync_pawpad_default_rates_v2';

const DEFAULT_RATES: DefaultRates = {
  dog: {
    dropInVisit: '',
    overnightSit: '',
    walkOrCheckIn: '',
  },
  cat: {
    dropInVisit: '',
    overnightSit: '',
    walkOrCheckIn: '',
  },
  extraPetAddOn: '',
};

const HOURS_TIMELINE = Array.from({ length: 17 }, (_, idx) => idx + 6);

const createStarterChecklist = (): ChecklistEntry[] => [];

const createStarterAdditionalTasks = (): ChecklistEntry[] => [];

const createStarterScheduleRows = (): CareScheduleRow[] => [
  {
    id: makeId('row'),
    time: '',
    amount: '',
    foodOrMed: '',
    howGiven: '',
    done: false,
  },
];

const INITIAL_HOUSEHOLDS: HouseholdSit[] = [
  {
    id: makeId('hh'),
    ownerName: '',
    isActiveBooking: false,
    areaOrAddress: '',
    milesFromPrevStop: 0,
    pets: [
      {
        id: makeId('pet'),
        petName: '',
        species: 'Dog',
        colorId: 'teal',
        photoUrl: '',
        foodAndMedsRows: createStarterScheduleRows(),
      },
    ],
    useCustomRate: false,
    customRate: '',
    accessNotes: '',
    wifiInfo: '',
    outsideAndWalks: '',
    emergencyAndVet: '',
    checklist: createStarterChecklist(),
    additionalTasks: createStarterAdditionalTasks(),
    sitterNotes: '',
    pastSits: [],
    futureBookings: [],
    templates: {
      arrival: '',
      daily: '',
      departure: '',
    },
  },
];

function getColorTheme(colorId?: string, index = 0): PetColorTheme {
  const found = PET_COLOR_THEMES.find((t) => t.id === colorId);
  if (found) return found;
  return PET_COLOR_THEMES[index % PET_COLOR_THEMES.length];
}

function formatHourLabel(hour24: number) {
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:00 ${suffix}`;
}

function parseHourBucket(timeStr: string): number | null {
  const clean = timeStr.trim().toUpperCase();
  if (!clean) return null;
  const match = clean.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/);
  if (!match) return null;
  let hr = parseInt(match[1], 10);
  const period = match[3];
  if (period === 'PM' && hr < 12) hr += 12;
  if (period === 'AM' && hr === 12) hr = 0;
  if (hr >= 6 && hr <= 22) return hr;
  return null;
}

function toIsoDateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function expandBookingDatesForMonth(datesText: string, year: number, monthIndex: number): string[] {
  const raw = datesText.trim();
  if (!raw) return [];
  const monthNames = [
    'JAN',
    'FEB',
    'MAR',
    'APR',
    'MAY',
    'JUN',
    'JUL',
    'AUG',
    'SEP',
    'OCT',
    'NOV',
    'DEC',
  ];
  const targetPrefix = monthNames[monthIndex];
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const matchedDays = new Set<number>();

  for (const m of raw.matchAll(/(\d{4})-(\d{2})-(\d{2})/g)) {
    const y = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10) - 1;
    const da = parseInt(m[3], 10);
    if (y === year && mo === monthIndex && da >= 1 && da <= daysInMonth) {
      matchedDays.add(da);
    }
  }

  const rangeMatch = raw.match(
    /(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+(\d{1,2})\s*(?:-|–|TO)\s*(?:(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s*)?(\d{1,2})/i
  );
  if (rangeMatch) {
    const startMon = rangeMatch[1].slice(0, 3).toUpperCase();
    const startDay = parseInt(rangeMatch[2], 10);
    const endMon = rangeMatch[3] ? rangeMatch[3].slice(0, 3).toUpperCase() : startMon;
    const endDay = parseInt(rangeMatch[4], 10);

    if (startMon === targetPrefix && endMon === targetPrefix) {
      const lo = Math.max(1, Math.min(startDay, endDay));
      const hi = Math.min(daysInMonth, Math.max(startDay, endDay));
      for (let d = lo; d <= hi; d++) matchedDays.add(d);
    } else if (startMon === targetPrefix) {
      const lo = Math.max(1, startDay);
      for (let d = lo; d <= daysInMonth; d++) matchedDays.add(d);
    } else if (endMon === targetPrefix) {
      const hi = Math.min(daysInMonth, endDay);
      for (let d = 1; d <= hi; d++) matchedDays.add(d);
    }
  } else {
    for (const m of raw.matchAll(
      /(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+(\d{1,2})/gi
    )) {
      if (m[1].slice(0, 3).toUpperCase() === targetPrefix) {
        const da = parseInt(m[2], 10);
        if (da >= 1 && da <= daysInMonth) matchedDays.add(da);
      }
    }
  }

  const mm = String(monthIndex + 1).padStart(2, '0');
  return Array.from(matchedDays)
    .sort((a, b) => a - b)
    .map((da) => `${year}-${mm}-${String(da).padStart(2, '0')}`);
}

function PawIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="6.5" cy="8.2" r="1.8" />
      <circle cx="9.7" cy="5.5" r="1.8" />
      <circle cx="14.3" cy="5.5" r="1.8" />
      <circle cx="17.5" cy="8.2" r="1.8" />
      <path d="M12 11.2c-3.1 0-5.6 2.3-5.6 5.1 0 1.9 1.4 3.1 3.1 3.1 1 0 1.8-.4 2.5-.4s1.5.4 2.5.4c1.7 0 3.1-1.2 3.1-3.1 0-2.8-2.5-5.1-5.6-5.1z" />
    </svg>
  );
}

function BoneIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.3 7.1a2.3 2.3 0 1 1 3.1 1.6l5.9 5.9a2.3 2.3 0 1 1-1.6 3.1 2.3 2.3 0 1 1-3.1-1.6L4.7 10.2a2.3 2.3 0 1 1 1.6-3.1z" />
    </svg>
  );
}

function CatSilhouetteIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M5 4.5l3.4 2.7c1.1-.4 2.3-.7 3.6-.7s2.5.3 3.6.7L19 4.5l-.6 4.8c.9 1.1 1.4 2.4 1.4 3.9 0 3.6-3.5 6.3-7.8 6.3s-7.8-2.7-7.8-6.3c0-1.5.5-2.8 1.4-3.9L5 4.5zm4.5 7.7a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm5 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 14.8l-1.2 1.1h2.4L12 14.8z" />
    </svg>
  );
}

interface BackdropSlot {
  top: string;
  left?: string;
  right?: string;
  rot: string;
}

function TranslucentSpeciesBackdrop({ species }: { species: PetSpecies }) {
  const isDog = species === 'Dog';
  const slots: BackdropSlot[] = [
    { top: '8%', left: '6%', rot: '-18deg' },
    { top: '14%', right: '8%', rot: '22deg' },
    { top: '34%', left: '12%', rot: '14deg' },
    { top: '42%', right: '6%', rot: '-24deg' },
    { top: '64%', left: '5%', rot: '-12deg' },
    { top: '72%', right: '11%', rot: '18deg' },
  ];

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {slots.map((pos, idx) => {
        const positionStyle: React.CSSProperties = {
          top: pos.top,
          transform: `rotate(${pos.rot})`,
          ...(pos.left !== undefined ? { left: pos.left } : {}),
          ...(pos.right !== undefined ? { right: pos.right } : {}),
        };
        return (
          <div
            key={idx}
            style={positionStyle}
            className={`absolute ${isDog ? 'text-teal-600/[0.08]' : 'text-sky-700/[0.08]'}`}
          >
            {isDog ? (
              idx % 2 === 0 ? (
                <BoneIcon className="w-11 h-11" />
              ) : (
                <PawIcon className="w-10 h-10" />
              )
            ) : idx % 2 === 0 ? (
              <CatSilhouetteIcon className="w-11 h-11" />
            ) : (
              <PawIcon className="w-10 h-10" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function PetProfileAvatar({
  photoUrl,
  petName,
  species,
  size = 'md',
}: {
  photoUrl: string;
  petName: string;
  species: PetSpecies;
  size?: 'sm' | 'md';
}) {
  const dims = size === 'sm' ? 'w-14 h-14' : 'w-24 h-24';
  return (
    <div
      className={`${dims} rounded-2xl bg-gradient-to-br from-teal-100 via-sky-100 to-blue-100 border-2 border-teal-200 shadow-2xs flex items-center justify-center overflow-hidden shrink-0`}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={petName ? `${petName} profile` : 'Pet profile'}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-teal-800/75">
          {species === 'Dog' ? (
            <BoneIcon className="w-5 h-5" />
          ) : (
            <CatSilhouetteIcon className="w-5 h-5" />
          )}
          <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
            {species}
          </span>
        </div>
      )}
    </div>
  );
}

function formatPetNames(pets: PetProfile[]) {
  const names = pets.map((p) => p.petName.trim()).filter(Boolean);
  if (names.length === 0) return 'Pet';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function fillTemplate(text: string, household: HouseholdSit, activePet?: PetProfile) {
  const petDisplay =
    household.pets.length > 1
      ? formatPetNames(household.pets)
      : activePet?.petName || formatPetNames(household.pets);
  return text
    .split('{pet}').join(petDisplay)
    .split('{owner}').join(household.ownerName || 'there');
}

function getHouseholdRateSummary(household: HouseholdSit, defaultRates: DefaultRates) {
  if (household.useCustomRate) {
    return household.customRate || '';
  }
  const primarySpecies = household.pets[0]?.species || 'Dog';
  const base =
    primarySpecies === 'Cat'
      ? defaultRates.cat.dropInVisit || ''
      : defaultRates.dog.dropInVisit || '';
  if (!base) return '';
  const extraCount = Math.max(0, household.pets.length - 1);
  if (extraCount > 0 && defaultRates.extraPetAddOn) {
    return `${base} (${defaultRates.extraPetAddOn} x ${extraCount})`;
  }
  return `${primarySpecies} Drop-In: ${base}`;
}

export default function App() {
  const [defaultRates, setDefaultRates] = useState<DefaultRates>(() => {
    try {
      const saved = localStorage.getItem(RATES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          dog: { ...DEFAULT_RATES.dog, ...(parsed.dog || {}) },
          cat: { ...DEFAULT_RATES.cat, ...(parsed.cat || {}) },
          extraPetAddOn: parsed.extraPetAddOn ?? DEFAULT_RATES.extraPetAddOn,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_RATES;
  });

  const [households, setHouseholds] = useState<HouseholdSit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back to blank starter if storage is unreadable
    }
    return INITIAL_HOUSEHOLDS;
  });

  const [topTab, setTopTab] = useState<TopTab>('daily');
  const [detailOpen, setDetailOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<ProfileTab>('care');
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string>(
    () => households[0]?.id || ''
  );
  const [selectedPetId, setSelectedPetId] = useState<string>(
    () => households[0]?.pets[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<SpeciesFilter>('All');
  const [showAllInDaily, setShowAllInDaily] = useState(false);
  const [hideCompletedDaily, setHideCompletedDaily] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newChecklistText, setNewChecklistText] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(defaultRates));
    } catch {
      // Ignore storage quota errors
    }
  }, [defaultRates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(households));
    } catch {
      // Ignore storage quota errors
    }
  }, [households]);

  const activeHousehold =
    households.find((h) => h.id === selectedHouseholdId) || households[0];
  const activePet =
    activeHousehold?.pets.find((p) => p.id === selectedPetId) || activeHousehold?.pets[0];

  const activeHouseholdsCount = households.filter((h) => h.isActiveBooking).length;

  const dailySourceHouseholds = showAllInDaily
    ? households
    : households.filter((h) => h.isActiveBooking);

  const routeStopsWithMiles = dailySourceHouseholds.map((hh, idx) => {
    const miles = Number.isFinite(Number(hh.milesFromPrevStop))
      ? Math.max(0, Number(hh.milesFromPrevStop))
      : 0;
    const prevLabel =
      idx === 0
        ? 'Start'
        : dailySourceHouseholds[idx - 1]?.ownerName || `Stop ${idx}`;
    return {
      household: hh,
      miles,
      legLabel: `${prevLabel} → ${hh.ownerName || 'Client'}`,
    };
  });

  const totalRouteMiles = routeStopsWithMiles.reduce((sum, s) => sum + s.miles, 0);

  const dailyScheduleItems = dailySourceHouseholds.flatMap((hh) => {
    const globalHhIdx = households.findIndex((item) => item.id === hh.id);
    return hh.pets.flatMap((pet, petIdx) => {
      const theme = getColorTheme(pet.colorId, Math.max(0, globalHhIdx) * 2 + petIdx);
      return pet.foodAndMedsRows.map((row) => ({
        householdId: hh.id,
        petId: pet.id,
        petName: pet.petName || 'Unnamed Pet',
        ownerName: hh.ownerName || '',
        isActiveBooking: hh.isActiveBooking,
        species: pet.species,
        hourBucket: parseHourBucket(row.time),
        theme,
        row,
      }));
    });
  });

  const visibleDailyItems = hideCompletedDaily
    ? dailyScheduleItems.filter((item) => !item.row.done)
    : dailyScheduleItems;

  const calYear = calendarMonth.getFullYear();
  const calMonthIdx = calendarMonth.getMonth();
  const bookingsByDateKey = new Map<
    string,
    Array<{
      householdId: string;
      ownerName: string;
      petNames: string;
      isActiveBooking: boolean;
      booking: FutureBookingRecord;
    }>
  >();

  households.forEach((hh) => {
    hh.futureBookings.forEach((booking) => {
      const dateKeys = expandBookingDatesForMonth(booking.dates, calYear, calMonthIdx);
      dateKeys.forEach((key) => {
        const list = bookingsByDateKey.get(key) || [];
        list.push({
          householdId: hh.id,
          ownerName: hh.ownerName || '',
          petNames: formatPetNames(hh.pets),
          isActiveBooking: hh.isActiveBooking,
          booking,
        });
        bookingsByDateKey.set(key, list);
      });
    });
  });

  const firstDayOfMonth = new Date(calYear, calMonthIdx, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInCalMonth = new Date(calYear, calMonthIdx + 1, 0).getDate();
  const todayKey = toIsoDateKey(new Date());

  const calendarCells: Array<{ day: number | null; dateKey: string | null }> = [];
  for (let i = 0; i < startWeekday; i++) {
    calendarCells.push({ day: null, dateKey: null });
  }
  for (let d = 1; d <= daysInCalMonth; d++) {
    const mm = String(calMonthIdx + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    calendarCells.push({ day: d, dateKey: `${calYear}-${mm}-${dd}` });
  }

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredHouseholds = households.filter((hh) => {
    if (
      speciesFilter !== 'All' &&
      !hh.pets.some((p) => p.species === speciesFilter)
    ) {
      return false;
    }
    if (!normalizedSearch) return true;
    const haystack = [
      hh.ownerName,
      hh.areaOrAddress || '',
      hh.accessNotes,
      hh.outsideAndWalks,
      hh.sitterNotes,
      hh.customRate,
      ...hh.pets.flatMap((p) => [
        p.petName,
        p.species,
        ...p.foodAndMedsRows.map((r) => `${r.time} ${r.amount} ${r.foodOrMed} ${r.howGiven}`),
      ]),
      ...hh.checklist.map((c) => c.label),
      ...hh.additionalTasks.map((t) => t.label),
      ...hh.pastSits.map((s) => `${s.dates} ${s.service} ${s.amountPaid} ${s.notes}`),
      ...hh.futureBookings.map((f) => `${f.dates} ${f.service} ${f.rateOrTotal} ${f.notes}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedSearch);
  });

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      households,
      defaultRates,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sitsync-pawpad-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupStatus('Backup downloaded.');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (Array.isArray(parsed.households) && parsed.households.length > 0) {
          setHouseholds(parsed.households);
          setSelectedHouseholdId(parsed.households[0].id);
          setSelectedPetId(parsed.households[0].pets?.[0]?.id || '');
        }
        if (parsed.defaultRates) {
          setDefaultRates({
            dog: { ...DEFAULT_RATES.dog, ...(parsed.defaultRates.dog || {}) },
            cat: { ...DEFAULT_RATES.cat, ...(parsed.defaultRates.cat || {}) },
            extraPetAddOn: parsed.defaultRates.extraPetAddOn ?? DEFAULT_RATES.extraPetAddOn,
          });
        }
        setBackupStatus('Backup restored.');
      } catch {
        setBackupStatus('Could not read that backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const openHouseholdDetail = (householdId: string, petId?: string) => {
    const target = households.find((h) => h.id === householdId);
    setSelectedHouseholdId(householdId);
    setSelectedPetId(petId || target?.pets[0]?.id || '');
    setDetailOpen(true);
    setProfileTab('care');
    setIsEditing(false);
  };

  const updateHouseholdById = (
    householdId: string,
    updater: (current: HouseholdSit) => HouseholdSit
  ) => {
    setHouseholds((prev) =>
      prev.map((item) => (item.id === householdId ? updater(item) : item))
    );
  };

  const handleToggleActiveBooking = (householdId: string) => {
    updateHouseholdById(householdId, (hh) => ({
      ...hh,
      isActiveBooking: !hh.isActiveBooking,
    }));
  };

  const updateActiveHousehold = (updater: (current: HouseholdSit) => HouseholdSit) => {
    if (!activeHousehold) return;
    updateHouseholdById(activeHousehold.id, updater);
  };

  const updateActivePet = (updater: (pet: PetProfile) => PetProfile) => {
    if (!activePet) return;
    updateActiveHousehold((hh) => ({
      ...hh,
      pets: hh.pets.map((p) => (p.id === activePet.id ? updater(p) : p)),
    }));
  };

  const handleToggleDailyRowDone = (householdId: string, petId: string, rowId: string) => {
    updateHouseholdById(householdId, (hh) => ({
      ...hh,
      pets: hh.pets.map((p) =>
        p.id === petId
          ? {
              ...p,
              foodAndMedsRows: p.foodAndMedsRows.map((r) =>
                r.id === rowId ? { ...r, done: !r.done } : r
              ),
            }
          : p
      ),
    }));
  };

  const handleResetAllDailyDone = () => {
    setHouseholds((prev) =>
      prev.map((hh) => ({
        ...hh,
        pets: hh.pets.map((p) => ({
          ...p,
          foodAndMedsRows: p.foodAndMedsRows.map((r) => ({ ...r, done: false })),
        })),
      }))
    );
  };

  const handleAddHousehold = () => {
    const hhId = makeId('hh');
    const petId = makeId('pet');
    const nextColor = PET_COLOR_THEMES[households.length % PET_COLOR_THEMES.length].id;
    const fresh: HouseholdSit = {
      id: hhId,
      ownerName: '',
      isActiveBooking: true,
      areaOrAddress: '',
      milesFromPrevStop: 0,
      pets: [
        {
          id: petId,
          petName: '',
          species: 'Dog',
          colorId: nextColor,
          photoUrl: '',
          foodAndMedsRows: createStarterScheduleRows(),
        },
      ],
      useCustomRate: false,
      customRate: '',
      accessNotes: '',
      wifiInfo: '',
      outsideAndWalks: '',
      emergencyAndVet: '',
      checklist: createStarterChecklist(),
      additionalTasks: createStarterAdditionalTasks(),
      sitterNotes: '',
      pastSits: [],
      futureBookings: [],
      templates: {
        arrival: '',
        daily: '',
        departure: '',
      },
    };
    setHouseholds((prev) => [fresh, ...prev]);
    setSelectedHouseholdId(hhId);
    setSelectedPetId(petId);
    setTopTab('clients');
    setDetailOpen(true);
    setProfileTab('care');
    setIsEditing(true);
  };

  const handleAddPetToHousehold = () => {
    if (!activeHousehold) return;
    const nextSpecies: PetSpecies = activePet?.species || 'Dog';
    const newPetId = makeId('pet');
    const colorIndex = activeHousehold.pets.length % PET_COLOR_THEMES.length;
    const nextPet: PetProfile = {
      id: newPetId,
      petName: '',
      species: nextSpecies,
      colorId: PET_COLOR_THEMES[colorIndex].id,
      photoUrl: '',
      foodAndMedsRows: createStarterScheduleRows(),
    };
    updateActiveHousehold((hh) => ({
      ...hh,
      pets: [...hh.pets, nextPet],
    }));
    setSelectedPetId(newPetId);
    setIsEditing(true);
  };

  const handleRemovePetFromHousehold = (petId: string) => {
    if (!activeHousehold || activeHousehold.pets.length <= 1) return;
    const remaining = activeHousehold.pets.filter((p) => p.id !== petId);
    updateActiveHousehold((hh) => ({
      ...hh,
      pets: remaining,
    }));
    if (selectedPetId === petId) {
      setSelectedPetId(remaining[0]?.id || '');
    }
  };

  const handleDeleteHousehold = (householdId: string) => {
    if (households.length <= 1) return;
    const remaining = households.filter((h) => h.id !== householdId);
    setHouseholds(remaining);
    if (selectedHouseholdId === householdId) {
      setSelectedHouseholdId(remaining[0].id);
      setSelectedPetId(remaining[0].pets[0]?.id || '');
    }
    setIsEditing(false);
    setDetailOpen(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateActivePet((p) => ({ ...p, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddScheduleRow = () => {
    updateActivePet((p) => ({
      ...p,
      foodAndMedsRows: [
        ...p.foodAndMedsRows,
        {
          id: makeId('row'),
          time: '',
          amount: '',
          foodOrMed: '',
          howGiven: '',
          done: false,
        },
      ],
    }));
  };

  const handleToggleScheduleDone = (rowId: string) => {
    updateActivePet((p) => ({
      ...p,
      foodAndMedsRows: p.foodAndMedsRows.map((r) =>
        r.id === rowId ? { ...r, done: !r.done } : r
      ),
    }));
  };

  const handleUpdateScheduleRow = (
    rowId: string,
    field: keyof Omit<CareScheduleRow, 'id' | 'done'>,
    value: string
  ) => {
    updateActivePet((p) => ({
      ...p,
      foodAndMedsRows: p.foodAndMedsRows.map((r) =>
        r.id === rowId ? { ...r, [field]: value } : r
      ),
    }));
  };

  const handleDeleteScheduleRow = (rowId: string) => {
    updateActivePet((p) => ({
      ...p,
      foodAndMedsRows: p.foodAndMedsRows.filter((r) => r.id !== rowId),
    }));
  };

  const handleAddPastSit = () => {
    updateActiveHousehold((hh) => ({
      ...hh,
      pastSits: [
        {
          id: makeId('past'),
          dates: '',
          service: '',
          amountPaid: '',
          paid: false,
          notes: '',
        },
        ...hh.pastSits,
      ],
    }));
  };

  const handleUpdatePastSit = (
    pastId: string,
    field: keyof Omit<PastSitRecord, 'id' | 'paid'>,
    value: string
  ) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      pastSits: hh.pastSits.map((p) => (p.id === pastId ? { ...p, [field]: value } : p)),
    }));
  };

  const handleTogglePastPaid = (pastId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      pastSits: hh.pastSits.map((p) => (p.id === pastId ? { ...p, paid: !p.paid } : p)),
    }));
  };

  const handleDeletePastSit = (pastId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      pastSits: hh.pastSits.filter((p) => p.id !== pastId),
    }));
  };

  const handleAddFutureBooking = () => {
    updateActiveHousehold((hh) => ({
      ...hh,
      futureBookings: [
        ...hh.futureBookings,
        {
          id: makeId('book'),
          dates: '',
          service: '',
          rateOrTotal: '',
          notes: '',
        },
      ],
    }));
  };

  const handleUpdateFutureBooking = (
    bookingId: string,
    field: keyof Omit<FutureBookingRecord, 'id'>,
    value: string
  ) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      futureBookings: hh.futureBookings.map((f) =>
        f.id === bookingId ? { ...f, [field]: value } : f
      ),
    }));
  };

  const handleMoveBookingToPast = (bookingId: string) => {
    updateActiveHousehold((hh) => {
      const target = hh.futureBookings.find((f) => f.id === bookingId);
      if (!target) return hh;
      const movedPast: PastSitRecord = {
        id: makeId('past'),
        dates: target.dates,
        service: target.service,
        amountPaid: target.rateOrTotal,
        paid: false,
        notes: target.notes,
      };
      return {
        ...hh,
        futureBookings: hh.futureBookings.filter((f) => f.id !== bookingId),
        pastSits: [movedPast, ...hh.pastSits],
      };
    });
  };

  const handleDeleteFutureBooking = (bookingId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      futureBookings: hh.futureBookings.filter((f) => f.id !== bookingId),
    }));
  };

  const handleToggleChecklist = (itemId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      checklist: hh.checklist.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const handleAddChecklist = () => {
    const trimmed = newChecklistText.trim();
    if (!trimmed) return;
    updateActiveHousehold((hh) => ({
      ...hh,
      checklist: [...hh.checklist, { id: makeId('chk'), label: trimmed, done: false }],
    }));
    setNewChecklistText('');
  };

  const handleDeleteChecklist = (itemId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      checklist: hh.checklist.filter((item) => item.id !== itemId),
    }));
  };

  const handleToggleTask = (taskId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      additionalTasks: hh.additionalTasks.map((t) =>
        t.id === taskId ? { ...t, done: !t.done } : t
      ),
    }));
  };

  const handleAddTask = () => {
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    updateActiveHousehold((hh) => ({
      ...hh,
      additionalTasks: [
        ...hh.additionalTasks,
        { id: makeId('tsk'), label: trimmed, done: false },
      ],
    }));
    setNewTaskText('');
  };

  const handleDeleteTask = (taskId: string) => {
    updateActiveHousehold((hh) => ({
      ...hh,
      additionalTasks: hh.additionalTasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleCopyMessage = async (key: string, message: string) => {
    try {
      await navigator.clipboard.writeText(message);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const backdropSpecies: PetSpecies = activePet?.species || 'Dog';
  const activePetTheme = getColorTheme(activePet?.colorId, 0);

  return (
    <div
      className="relative min-h-screen bg-gradient-to-b from-slate-100 via-blue-50 to-blue-100 text-slate-800 pb-14"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12px 12px, rgba(13, 148, 136, 0.08) 2px, transparent 0), radial-gradient(circle at 36px 36px, rgba(2, 132, 199, 0.08) 2px, transparent 0)',
        backgroundSize: '48px 48px',
      }}
    >
      {detailOpen && activeHousehold && (
        <TranslucentSpeciesBackdrop species={backdropSpecies} />
      )}

      <header className="sticky top-0 z-20 bg-gradient-to-r from-slate-800 via-teal-700 to-blue-700 text-white shadow-md">
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setDetailOpen(false);
                setTopTab('daily');
                setIsEditing(false);
              }}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition shrink-0"
              title="Back to Daily View"
            >
              <PawIcon className="w-6 h-6 text-blue-100" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight">SitSync <span className="text-blue-200 font-medium text-sm">PawPad</span></h1>
              <p className="text-xs text-blue-100/90 truncate">
                {detailOpen
                  ? `${formatPetNames(activeHousehold?.pets || [])} - ${activeHousehold?.ownerName || 'Owner'}`
                  : topTab === 'daily'
                  ? `Active bookings daily schedule (${activeHouseholdsCount} active)`
                  : topTab === 'hourly'
                  ? 'Hourly timeline and route mileage'
                  : topTab === 'calendar'
                  ? 'Bookings calendar'
                  : 'Clients and household directory'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['daily', 'hourly', 'calendar', 'clients'] as const).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  setTopTab(tabKey);
                  setIsEditing(false);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition capitalize ${
                  !detailOpen && topTab === tabKey
                    ? 'bg-white text-teal-950 border-white'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
                }`}
              >
                {tabKey}
              </button>
            ))}
            <button
              type="button"
              onClick={handleAddHousehold}
              className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/25 transition"
            >
              + Client
            </button>
            <button
              type="button"
              onClick={() => setIsEditing((current) => !current)}
              className="px-3 py-1.5 rounded-xl bg-blue-200 hover:bg-white text-teal-950 text-xs font-bold transition"
            >
              {isEditing ? 'Save & Lock' : 'Edit'}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {backupStatus && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-900">
            {backupStatus}
          </div>
        )}

        {detailOpen && activeHousehold ? (
          <section className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setDetailOpen(false);
                setIsEditing(false);
              }}
              className="text-xs font-bold text-teal-800 hover:text-teal-950 underline"
            >
              Back to {topTab === 'clients' ? 'Clients' : 'Daily'}
            </button>

            <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-teal-800">Household name</label>
                  <input
                    value={activeHousehold.ownerName}
                    disabled={!isEditing}
                    onChange={(e) => updateActiveHousehold((hh) => ({ ...hh, ownerName: e.target.value }))}
                    placeholder="Owner or household name"
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-teal-200 bg-white text-lg font-bold text-teal-950 disabled:bg-slate-50"
                  />
                  <input
                    value={activeHousehold.areaOrAddress || ''}
                    disabled={!isEditing}
                    onChange={(e) => updateActiveHousehold((hh) => ({ ...hh, areaOrAddress: e.target.value }))}
                    placeholder="Area or address"
                    className="mt-2 w-full px-3 py-2 rounded-xl border border-teal-200 bg-white text-sm disabled:bg-slate-50"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleActiveBooking(activeHousehold.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    activeHousehold.isActiveBooking
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                  }`}
                >
                  {activeHousehold.isActiveBooking ? 'Active today' : 'Not active'}
                </button>
              </div>

              <div className="flex gap-2 flex-wrap">
                {activeHousehold.pets.map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => setSelectedPetId(pet.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                      pet.id === activePet?.id
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-blue-50 text-blue-900 border-blue-200'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${getColorTheme(pet.colorId).dotBg}`} />
                    {pet.petName || 'Unnamed pet'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleAddPetToHousehold}
                  className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-900 border border-teal-200 text-xs font-bold"
                >
                  + Add pet
                </button>
              </div>
            </section>
            {activePet && isEditing && (
  <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1">
          Pet name
        </label>
        <input
          type="text"
          value={activePet.name}
          onChange={(e) => updateActivePet({ name: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          placeholder="Pet name"
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1">
          Species
        </label>
        <select
          value={activePet.species}
          onChange={(e) => updateActivePet({ species: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="dog">Dog</option>
          <option value="cat">Cat</option>
          <option value="other">Other</option>
        </select>
      </div>
    </div>

    <div>
      <label className="block text-xs font-bold text-slate-600 mb-1">
        Pet color
      </label>
      <div className="flex flex-wrap gap-2">
        {[
          { name: "teal", className: "bg-teal-500" },
          { name: "rose", className: "bg-rose-500" },
          { name: "amber", className: "bg-amber-500" },
          { name: "indigo", className: "bg-indigo-500" },
          { name: "emerald", className: "bg-emerald-500" },
          { name: "violet", className: "bg-violet-500" },
        ].map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => updateActivePet({ color: c.name })}
            className={`w-7 h-7 rounded-full ${c.className} ${
              activePet.color === c.name
                ? "ring-2 ring-offset-2 ring-slate-800"
                : ""
            }`}
            aria-label={`Set pet color to ${c.name}`}
          />
        ))}
      </div>
    </div>
  </section>
)}

            {activePet && (
              <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-teal-950">{activePet.petName || 'Pet care'} routine</h2>
                    <p className="text-xs text-slate-500">Food, medication, and how each care step is given.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddScheduleRow}
                    className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                  >
                    + Add row
                  </button>
                </div>
                <div className="space-y-2">
                  {activePet.foodAndMedsRows.map((row) => (
                    <div key={row.id} className="rounded-xl border border-teal-100 bg-blue-50/60 p-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={row.done}
                          onChange={() => handleToggleScheduleDone(row.id)}
                          className="w-4 h-4 accent-teal-600"
                        />
                        <span className={`text-sm font-bold ${row.done ? 'line-through text-slate-400' : 'text-teal-950'}`}>
                          {row.time || 'Unscheduled care'}
                        </span>
                        {isEditing && (
                          <button type="button" onClick={() => handleDeleteScheduleRow(row.id)} className="ml-auto text-xs font-semibold text-rose-700 hover:underline">
                            Remove
                          </button>
                        )}
                      </div>
                      {isEditing ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(['time', 'amount', 'foodOrMed', 'howGiven'] as const).map((field) => (
                            <input
                              key={field}
                              value={row[field]}
                              onChange={(e) => handleUpdateScheduleRow(row.id, field, e.target.value)}
                              placeholder={field === 'foodOrMed' ? 'Food or medication' : field === 'howGiven' ? 'How given' : field === 'amount' ? 'Amount' : 'Time'}
                              className="px-2.5 py-2 rounded-lg border border-teal-200 bg-white text-sm"
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-700">{row.amount || 'Amount not set'} · {row.foodOrMed || 'Food or medication not set'} · {row.howGiven || 'How given not set'}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
              <h2 className="font-bold text-teal-950">Care and notes</h2>
              {(['accessNotes', 'wifiInfo', 'outsideAndWalks', 'emergencyAndVet', 'sitterNotes'] as const).map((field) => (
                <label key={field} className="block">
                  <span className="block text-xs font-bold text-teal-800 mb-1">
                    {field === 'accessNotes' ? 'Access notes' : field === 'wifiInfo' ? 'Wi-Fi information' : field === 'outsideAndWalks' ? 'Outside, walks, and water' : field === 'emergencyAndVet' ? 'Emergency and vet information' : 'Sitter notes'}
                  </span>
                  <textarea
                    rows={2}
                    value={activeHousehold[field]}
                    disabled={!isEditing}
                    onChange={(e) => updateActiveHousehold((hh) => ({ ...hh, [field]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-teal-200 bg-white text-sm disabled:bg-slate-50"
                  />
                </label>
              ))}
            </section>

            <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-teal-950">Checklist</h2>
                <span className="text-xs font-bold text-teal-800">{activeHousehold.checklist.filter((item) => item.done).length}/{activeHousehold.checklist.length} done</span>
              </div>
              {activeHousehold.checklist.map((item) => (
                <div key={item.id} className="flex items-center gap-2 rounded-xl bg-teal-50/70 p-2.5">
                  <input type="checkbox" checked={item.done} onChange={() => handleToggleChecklist(item.id)} className="w-4 h-4 accent-teal-600" />
                  {isEditing ? (
                    <input value={item.label} onChange={(e) => updateActiveHousehold((hh) => ({ ...hh, checklist: hh.checklist.map((entry) => entry.id === item.id ? { ...entry, label: e.target.value } : entry) }))} className="flex-1 px-2 py-1 rounded-lg border border-teal-200 bg-white text-sm" />
                  ) : (
                    <span className={`flex-1 text-sm ${item.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>{item.label}</span>
                  )}
                  {isEditing && <button type="button" onClick={() => handleDeleteChecklist(item.id)} className="text-xs text-rose-700 hover:underline">Remove</button>}
                </div>
              ))}
              {isEditing && (
                <div className="flex gap-2">
                  <input value={newChecklistText} onChange={(e) => setNewChecklistText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddChecklist()} placeholder="Add checklist item" className="flex-1 px-3 py-2 rounded-xl border border-teal-200 text-sm" />
                  <button type="button" onClick={handleAddChecklist} className="px-3 py-2 rounded-xl bg-teal-600 text-white text-sm font-bold">Add</button>
                </div>
              )}
            </section>

            <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
              <h2 className="font-bold text-teal-950">Message templates</h2>
              {(['arrival', 'daily', 'departure'] as const).map((key) => (
                <label key={key} className="block">
                  <span className="block text-xs font-bold uppercase text-teal-800 mb-1">{key}</span>
                  <textarea
                    rows={2}
                    value={activeHousehold.templates[key]}
                    disabled={!isEditing}
                    onChange={(e) => updateActiveHousehold((hh) => ({ ...hh, templates: { ...hh.templates, [key]: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl border border-teal-200 bg-white text-sm disabled:bg-slate-50"
                  />
                  <p className="mt-1 text-xs text-slate-500">{fillTemplate(activeHousehold.templates[key], activeHousehold, activePet)}</p>
                </label>
              ))}
            </section>
          </section>
        ) : (
          <>
            {topTab === 'daily' && (
              <>
                <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-teal-950">Today’s care schedule</h2>
                    <p className="text-xs text-slate-500">{visibleDailyItems.filter((item) => item.row.done).length}/{visibleDailyItems.length} visible care steps complete</p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button type="button" onClick={() => setShowAllInDaily((value) => !value)} className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 text-xs font-bold">{showAllInDaily ? 'Active only' : 'Show all'}</button>
                    <button type="button" onClick={() => setHideCompletedDaily((value) => !value)} className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-900 border border-teal-200 text-xs font-bold">{hideCompletedDaily ? 'Show completed' : 'Hide completed'}</button>
                    <button type="button" onClick={handleResetAllDailyDone} className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">Reset</button>
                  </div>
                </section>
                <section className="space-y-2">
                  {visibleDailyItems.map((item) => (
                    <button key={`${item.householdId}-${item.petId}-${item.row.id}`} type="button" onClick={() => handleToggleDailyRowDone(item.householdId, item.petId, item.row.id)} className={`w-full text-left bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 flex items-center gap-3 ${item.row.done ? 'opacity-65' : ''}`}>
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold ${item.theme.badgeBg} ${item.theme.badgeText}`}>{item.hourBucket ? formatHourLabel(item.hourBucket).replace(':00', '') : 'Any'}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-teal-950 truncate">{item.petName} · {item.ownerName}</span>
                        <span className={`block text-xs ${item.row.done ? 'line-through text-slate-400' : 'text-slate-600'}`}>{item.row.amount || 'Amount not set'} · {item.row.foodOrMed || 'Care step'}</span>
                      </span>
                      <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${item.row.done ? 'bg-teal-600 border-teal-600 text-white' : 'border-teal-300 text-transparent'}`}>✓</span>
                    </button>
                  ))}
                  {visibleDailyItems.length === 0 && <div className="rounded-2xl bg-white/95 border border-teal-100 p-6 text-center text-sm text-slate-500">No care steps match this view.</div>}
                </section>
              </>
            )}

            {topTab === 'hourly' && (
              <section className="space-y-3">
                {HOURS_TIMELINE.map((hour) => {
                  const hourItems = dailyScheduleItems.filter((item) => item.hourBucket === hour);
                  return (
                    <div key={hour} className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100">
                      <h2 className="text-sm font-bold text-teal-950">{formatHourLabel(hour)}</h2>
                      {hourItems.length > 0 ? hourItems.map((item) => <button key={`${item.householdId}-${item.petId}-${item.row.id}`} type="button" onClick={() => handleToggleDailyRowDone(item.householdId, item.petId, item.row.id)} className="mt-2 w-full text-left rounded-xl bg-blue-50 p-3 text-sm text-blue-950">{item.petName} · {item.ownerName} — {item.row.foodOrMed || 'Care step'}{item.row.done ? ' · Done' : ''}</button>) : <p className="mt-1 text-xs text-slate-400">No scheduled care.</p>}
                    </div>
                  );
                })}
              </section>
            )}

            {topTab === 'calendar' && (
              <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 space-y-3">
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-900">Previous</button>
                  <h2 className="font-bold text-teal-950">{calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
                  <button type="button" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-900">Next</button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-slate-500">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map(({ day, dateKey }, index) => {
                    const bookings = dateKey ? bookingsByDateKey.get(dateKey) || [] : [];
                    return <button key={`${dateKey || 'empty'}-${index}`} type="button" disabled={!dateKey} onClick={() => setSelectedDateKey(dateKey)} className={`min-h-20 rounded-lg border p-1 text-left ${dateKey === todayKey ? 'border-teal-500 bg-teal-50' : 'border-slate-100 bg-slate-50'} ${selectedDateKey === dateKey ? 'ring-2 ring-blue-500' : ''}`}><span className="text-xs font-bold text-slate-700">{day || ''}</span>{bookings.slice(0, 2).map((booking) => <span key={booking.booking.id} className="mt-1 block truncate rounded bg-blue-100 px-1 py-0.5 text-[10px] font-semibold text-blue-900">{booking.ownerName}</span>)}</button>;
                  })}
                </div>
              </section>
            )}

            {topTab === 'clients' && (
              <section className="space-y-3">
                <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 flex gap-2">
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search clients or pets" className="flex-1 px-3 py-2 rounded-xl border border-teal-200 text-sm" />
                  <select value={speciesFilter} onChange={(e) => setSpeciesFilter(e.target.value as SpeciesFilter)} className="px-2 rounded-xl border border-teal-200 text-sm"><option>All</option><option>Dog</option><option>Cat</option></select>
                </div>
                {filteredHouseholds.map((hh) => <button key={hh.id} type="button" onClick={() => openHouseholdDetail(hh.id)} className="w-full text-left bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 flex items-center gap-3"><div className="flex -space-x-2">{hh.pets.slice(0, 3).map((pet) => <PetProfileAvatar key={pet.id} photoUrl={pet.photoUrl} petName={pet.petName} species={pet.species} size="sm" />)}</div><span className="min-w-0 flex-1"><span className="block font-bold text-teal-950 truncate">{hh.ownerName || 'Owner'}</span><span className="block text-xs text-slate-500 truncate">{formatPetNames(hh.pets)}</span><span className="block text-xs font-semibold text-teal-700">{hh.pets.reduce((sum, pet) => sum + pet.foodAndMedsRows.filter((row) => row.done).length, 0)} care steps complete</span></span><span className="text-teal-700">›</span></button>)}
                {filteredHouseholds.length === 0 && <div className="rounded-2xl bg-white/95 border border-teal-100 p-6 text-center text-sm text-slate-500">No clients found.</div>}
              </section>
            )}

            <section className="bg-white/95 rounded-2xl p-4 shadow-sm border border-teal-100 flex flex-wrap gap-2">
              <button type="button" onClick={handleExportBackup} className="px-3 py-2 rounded-xl bg-teal-50 text-teal-900 border border-teal-200 text-xs font-bold">Export backup</button>
              <button type="button" onClick={() => backupInputRef.current?.click()} className="px-3 py-2 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 text-xs font-bold">Import backup</button>
              <input ref={backupInputRef} type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
            </section>
          </>
        )}

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
      </main>
    </div>
  );
}
