/**
 * Persistência local + sincronização leve da Ofensiva Bíblica (Streak 🔥), XP e Ranking das RCAs
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_KEY = 'ibpmcr_games_progress_v1';

export interface GameProgress {
  xp: number;
  streak: number;
  lastPlayedDate: string | null; // YYYY-MM-DD
  termoConcluidos: Record<string, { won: boolean; attempts: number; grid: string[] }>;
  conexoesConcluidos: string[];
  quizzesFeitos: number;
  kidsEstrelas: number;
  rcaNome: string;
}

export const DEFAULT_PROGRESS: GameProgress = {
  xp: 0,
  streak: 0,
  lastPlayedDate: null,
  termoConcluidos: {},
  conexoesConcluidos: [],
  quizzesFeitos: 0,
  kidsEstrelas: 0,
  rcaNome: 'RCA Carvalho Ramos',
};

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function loadGameProgress(): Promise<GameProgress> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveGameProgress(next: GameProgress): Promise<GameProgress> {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export async function awardGamePoints(
  deltaXp: number,
  options?: { isKidsStar?: number; incrementQuiz?: boolean; conexaoId?: string }
): Promise<GameProgress> {
  const cur = await loadGameProgress();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  let nextStreak = cur.streak;
  if (cur.lastPlayedDate === today) {
    nextStreak = Math.max(1, cur.streak);
  } else if (cur.lastPlayedDate === yesterday) {
    nextStreak = cur.streak + 1;
  } else {
    nextStreak = 1;
  }

  const next: GameProgress = {
    ...cur,
    xp: cur.xp + deltaXp,
    streak: nextStreak,
    lastPlayedDate: today,
    kidsEstrelas: cur.kidsEstrelas + (options?.isKidsStar || 0),
    quizzesFeitos: cur.quizzesFeitos + (options?.incrementQuiz ? 1 : 0),
    conexoesConcluidos:
      options?.conexaoId && !cur.conexoesConcluidos.includes(options.conexaoId)
        ? [...cur.conexoesConcluidos, options.conexaoId]
        : cur.conexoesConcluidos,
  };

  return saveGameProgress(next);
}

export async function saveTermoResult(
  dateKey: string,
  won: boolean,
  attempts: number,
  grid: string[]
): Promise<GameProgress> {
  const cur = await loadGameProgress();
  const already = cur.termoConcluidos[dateKey];
  const updated: GameProgress = {
    ...cur,
    termoConcluidos: {
      ...cur.termoConcluidos,
      [dateKey]: { won, attempts, grid },
    },
  };
  await saveGameProgress(updated);
  if (!already && won) {
    return awardGamePoints(50);
  }
  if (!already) {
    return awardGamePoints(15);
  }
  return updated;
}

export const RCA_RANKING_SEED = [
  { nome: 'RCA Coração Ardente (Centro)', lider: 'Célula Segunda 19h30', xpBase: 1420 },
  { nome: 'RCA Família de Fé (Salim)', lider: 'Célula Segunda 19h30', xpBase: 1280 },
  { nome: 'RCA Jovens & Adolescentes', lider: 'Geração Face a Face', xpBase: 1190 },
  { nome: 'RCA Carvalho Ramos', lider: 'Sua Célula', xpBase: 1050 },
  { nome: 'RCA Jardim de Oração', lider: 'Intercessores', xpBase: 940 },
];
