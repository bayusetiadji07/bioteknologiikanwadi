import {
  DATA_WADI_RESMI,
  SOAL_KUIS,
  TEKS_HARI_1_6,
  TEKS_HARI_8_10,
  type AromaRasaEntry,
  type LabHari7Entry,
  type QuizOptionKey,
  type SaltLevel,
} from './wadiData';

export const FISH_WEIGHT_GRAMS = 500;

export function formatIdNumber(value: number, decimals?: number): string {
  const str = decimals !== undefined ? value.toFixed(decimals) : String(value);
  return str.replace('.', ',');
}

export function calculateSaltGrams(saltLevel: SaltLevel): number {
  const percent = Number(saltLevel);
  return (percent / 100) * FISH_WEIGHT_GRAMS;
}

export function formatSaltCalculation(saltLevel: SaltLevel): string {
  const grams = calculateSaltGrams(saltLevel);
  const pctStr = saltLevel.replace('.', ',');
  const gramStr = formatIdNumber(grams);
  return `${pctStr}% × ${FISH_WEIGHT_GRAMS} g = ${gramStr} g`;
}

export interface MicroSwitches {
  garam: boolean;
  samu: boolean;
  tutup: boolean;
}

export interface MicroSwitchOutcome {
  dominantState: 'spoilage' | 'low-samu' | 'open-air' | 'healthy';
  message: string;
  offSwitches: string[];
  acidLevel: 'rendah' | 'sedang' | 'tinggi';
  acidFill: number; // 0..1 visual bar only, never displayed as a number
}

/**
 * Evaluates Babak 2 switch rules strictly from top to bottom, picking the first match:
 * 1. Garam off -> spoilage dominates
 * 2. Samu off -> LAB few and slow
 * 3. Tutup off -> air and other microbes enter
 * 4. All on -> LAB dominates and acid drops increase
 */
export function evaluateMicroSwitches(switches: MicroSwitches): MicroSwitchOutcome {
  const offSwitches: string[] = [];
  if (!switches.garam) offSwitches.push('Garam');
  if (!switches.samu) offSwitches.push('Samu');
  if (!switches.tutup) offSwitches.push('Tutup rapat');

  if (!switches.garam) {
    return {
      dominantState: 'spoilage',
      message: 'Tanpa garam, mikroba pembusuk mudah tumbuh. Ikan cepat busuk.',
      offSwitches,
      acidLevel: 'rendah',
      acidFill: 0.16,
    };
  }

  if (!switches.samu) {
    return {
      dominantState: 'low-samu',
      message: 'Bakteri asam laktat kekurangan karbohidrat. Asam yang terbentuk sedikit.',
      offSwitches,
      acidLevel: 'rendah',
      acidFill: 0.28,
    };
  }

  if (!switches.tutup) {
    return {
      dominantState: 'open-air',
      message: 'Toples terbuka. Udara masuk dan ikan mudah tercemar.',
      offSwitches,
      acidLevel: 'sedang',
      acidFill: 0.52,
    };
  }

  return {
    dominantState: 'healthy',
    message: 'Asam laktat bertambah, pH turun, dan mikroba pembusuk terhambat.',
    offSwitches,
    acidLevel: 'tinggi',
    acidFill: 0.88,
  };
}

export type DayDataState =
  | {
      kind: 'no-measurement';
      day: number;
      phaseLabel: string;
      notice: string;
      aromaRasa: null;
      lab: null;
      capsules: null;
    }
  | {
      kind: 'day-7-full';
      day: 7;
      phaseLabel: string;
      aromaRasa: AromaRasaEntry;
      lab: LabHari7Entry;
      capsules: number;
    }
  | {
      kind: 'aroma-only';
      day: number;
      phaseLabel: string;
      notice: string;
      aromaRasa: AromaRasaEntry;
      lab: null;
      capsules: null;
    };

export function getResearchDayData(saltLevel: SaltLevel, day: number): DayDataState {
  const clampedDay = Math.max(1, Math.min(10, Math.round(day)));

  if (clampedDay <= 6) {
    const phaseLabel =
      clampedDay === 1
        ? 'Tahap penggaraman'
        : clampedDay === 2
          ? 'Dibilas, dibalur samu, masuk toples'
          : 'Toples tertutup, gelembung kecil bergerak';
    return {
      kind: 'no-measurement',
      day: clampedDay,
      phaseLabel,
      notice: TEKS_HARI_1_6,
      aromaRasa: null,
      lab: null,
      capsules: null,
    };
  }

  const aromaRasa = DATA_WADI_RESMI.ujiAromaRasa[saltLevel][String(clampedDay)];

  if (clampedDay === 7) {
    const lab = DATA_WADI_RESMI.laboratoriumHari7[saltLevel];
    return {
      kind: 'day-7-full',
      day: 7,
      phaseLabel: 'Pengukuran laboratorium lengkap',
      aromaRasa,
      lab,
      capsules: lab.kapsul,
    };
  }

  return {
    kind: 'aroma-only',
    day: clampedDay,
    phaseLabel: 'Uji aroma dan rasa',
    notice: TEKS_HARI_8_10,
    aromaRasa,
    lab: null,
    capsules: null,
  };
}

export function getDayDescriptionLabel(day: number): string {
  if (day === 1) return 'Hari 1: penggaraman';
  if (day === 2) return 'Hari 2: dibilas, dibalur samu, masuk toples';
  if (day >= 3 && day <= 6) return `Hari ${day}: toples tertutup, gelembung kecil bergerak`;
  if (day === 7) return 'Hari 7: data lab lengkap dan kapsul bakteri';
  return `Hari ${day}: uji aroma dan rasa`;
}

export function getQuizScore(answers: Record<number, QuizOptionKey>): {
  correct: number;
  total: number;
  wrongIds: number[];
} {
  let correct = 0;
  const wrongIds: number[] = [];

  for (const q of SOAL_KUIS) {
    if (answers[q.id] === q.correctKey) {
      correct += 1;
    } else {
      wrongIds.push(q.id);
    }
  }

  return { correct, total: SOAL_KUIS.length, wrongIds };
}

export interface ResearchLogEntry {
  key: string;
  salt: SaltLevel;
  day: number;
  aroma: string;
  rasa: string;
  status: string;
}

export function appendResearchLog(
  logs: ResearchLogEntry[],
  salt: SaltLevel,
  day: number,
): ResearchLogEntry[] {
  const data = getResearchDayData(salt, day);
  if (data.kind === 'no-measurement') return logs;
  const key = `${salt}-${day}`;
  if (logs.some((item) => item.key === key)) return logs;
  return [
    ...logs,
    {
      key,
      salt,
      day,
      aroma: data.aromaRasa.aroma,
      rasa: data.aromaRasa.rasa,
      status: data.aromaRasa.status,
    },
  ];
}

export function canAccessKitchenStep(
  targetStep: number,
  completedSteps: number[],
  teacherMode: boolean,
): boolean {
  if (teacherMode || targetStep <= 1) return true;
  return completedSteps.includes(targetStep - 1) || completedSteps.includes(targetStep);
}

export function hasEarnedPeracik(completedSteps: number[]): boolean {
  return [1, 2, 3, 4, 5, 6].every((s) => completedSteps.includes(s));
}

export function hasEarnedPenjelajahMikro(
  tappedSamu: boolean,
  testedSwitch: boolean,
): boolean {
  return tappedSamu && testedSwitch;
}

export function isSpoiledSample(salt: SaltLevel, day: number): boolean {
  const data = getResearchDayData(salt, day);
  return data.kind !== 'no-measurement' && data.aromaRasa.status === 'Busuk';
}

export function isEarliestSpoiledSample(salt: SaltLevel, day: number): boolean {
  return salt === '5' && day === 9;
}

export function hasEarnedPeneliti(progress: {
  researchSawDay7: boolean;
  researchPrediction: SaltLevel | null;
  researchTrackedSpoil: { salt: SaltLevel; day: number } | null;
  researchDecision: { salt: SaltLevel; day: number; reasons: string[] } | null;
}): boolean {
  return Boolean(
    progress.researchSawDay7 &&
      progress.researchPrediction &&
      progress.researchTrackedSpoil &&
      progress.researchDecision,
  );
}

export interface QuizPreviewSpec {
  babak: 1 | 2 | 3;
  kitchenStep?: number;
  researchDay?: number;
  selectedJar?: SaltLevel;
  showChart3D?: boolean;
  chartMetric?: 'pH' | 'airPersen' | 'proteinPersen' | 'lemakPersen' | 'garamPersen';
}

export function getQuizPreviewSpec(questionId: number): QuizPreviewSpec {
  switch (questionId) {
    case 1:
      return { babak: 2 };
    case 2:
      return { babak: 1, kitchenStep: 3 };
    case 3:
      return { babak: 2 };
    case 4:
      return { babak: 3, researchDay: 7, selectedJar: '7.5', showChart3D: true, chartMetric: 'pH' };
    case 5:
      return { babak: 3, researchDay: 7, selectedJar: '5', showChart3D: false };
    case 6:
      return { babak: 1, kitchenStep: 2, selectedJar: '7.5' };
    case 7:
      return { babak: 3, researchDay: 9, selectedJar: '5', showChart3D: false };
    case 8:
      return { babak: 3, researchDay: 7, selectedJar: '7.5', showChart3D: false };
    default:
      return { babak: 3, researchDay: 7, selectedJar: '7.5', showChart3D: false };
  }
}

export interface WadiProgressState {
  currentBabak: 0 | 1 | 2 | 3 | 4;
  unlockedBabak: number; // 0..4
  chosenSalt: SaltLevel;
  kitchenStep: number; // 1..6
  kitchenCompletedSteps: number[];
  samuStage: 'raw' | 'roasted' | 'ground';
  microTappedSamu: boolean;
  microTestedSwitch: boolean;
  microSwitches: MicroSwitches;
  badges: {
    peracik: boolean;
    penjelajahMikro: boolean;
    peneliti: boolean;
  };
  researchSawDay7: boolean;
  researchPrediction: SaltLevel | null;
  researchTrackedSpoil: { salt: SaltLevel; day: number } | null;
  researchDecision: { salt: SaltLevel; day: number; reasons: string[] } | null;
  researchLogs: ResearchLogEntry[];
  quizAnswers: Record<number, QuizOptionKey>;
  quizIndex: number;
  quizRevealedIds: number[];
  quizFinished: boolean;
  teacherMode: boolean;
}

export const STORAGE_KEY = 'rahasia-wadi-3d-progress-v1';

export function createInitialProgress(): WadiProgressState {
  return {
    currentBabak: 0,
    unlockedBabak: 0,
    chosenSalt: '7.5',
    kitchenStep: 1,
    kitchenCompletedSteps: [],
    samuStage: 'raw',
    microTappedSamu: false,
    microTestedSwitch: false,
    microSwitches: { garam: true, samu: true, tutup: true },
    badges: {
      peracik: false,
      penjelajahMikro: false,
      peneliti: false,
    },
    researchSawDay7: false,
    researchPrediction: null,
    researchTrackedSpoil: null,
    researchDecision: null,
    researchLogs: [],
    quizAnswers: {},
    quizIndex: 0,
    quizRevealedIds: [],
    quizFinished: false,
    teacherMode: false,
  };
}

export function loadProgress(): WadiProgressState {
  const initial = createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<WadiProgressState>;
    return {
      ...initial,
      ...parsed,
      microSwitches: {
        ...initial.microSwitches,
        ...(parsed.microSwitches ?? {}),
      },
      badges: {
        ...initial.badges,
        ...(parsed.badges ?? {}),
      },
      researchLogs: Array.isArray(parsed.researchLogs) ? parsed.researchLogs : [],
      kitchenCompletedSteps: Array.isArray(parsed.kitchenCompletedSteps)
        ? parsed.kitchenCompletedSteps
        : [],
      quizAnswers:
        parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
      quizIndex:
        typeof parsed.quizIndex === 'number'
          ? Math.max(0, Math.min(SOAL_KUIS.length - 1, Math.floor(parsed.quizIndex)))
          : 0,
      quizRevealedIds: Array.isArray(parsed.quizRevealedIds) ? parsed.quizRevealedIds : [],
    };
  } catch {
    return initial;
  }
}

export function saveProgress(state: WadiProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}
