import { CharacterId, RunnerHistoryItem, RunnerSaveData, RunnerSessionResult, WorldId } from './types';

const STORAGE_KEY = 'dolan_runner_save_v1';
const VALID_CHARACTERS: CharacterId[] = [
  'bahlil',
  'teddy',
  'puan',
  'megawati',
  'jokowi',
  'prabowo',
];

const DEFAULT_SAVE: RunnerSaveData = {
  coins: 120,
  totalXp: 0,
  unlockedCharacters: ['bahlil'],
  selectedCharacter: 'bahlil',
  unlockedLevels: {
    'ancient-canyon': 1,
    'frozen-kingdom': 1,
    'enchanted-forest': 1,
    'lava-kingdom': 1,
    'rainy-mountain': 1,
  },
  levelStars: {},
  levelBestScores: {},
  bestOverallScore: 0,
  highestLevelReached: 1,
  audioVolume: 0.65,
  audioMuted: false,
  history: [],
};

export function loadRunnerSave(): RunnerSaveData {
  if (typeof window === 'undefined') return DEFAULT_SAVE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<RunnerSaveData>;
    const validUnlocked = Array.isArray(parsed.unlockedCharacters)
      ? parsed.unlockedCharacters.filter((c): c is CharacterId =>
          VALID_CHARACTERS.includes(c as CharacterId)
        )
      : [];
    const unlockedCharacters = validUnlocked.includes('bahlil')
      ? validUnlocked
      : (['bahlil', ...validUnlocked] as CharacterId[]);
    const selectedCharacter =
      parsed.selectedCharacter && VALID_CHARACTERS.includes(parsed.selectedCharacter)
        ? parsed.selectedCharacter
        : 'bahlil';

    return {
      ...DEFAULT_SAVE,
      ...parsed,
      unlockedLevels: {
        ...DEFAULT_SAVE.unlockedLevels,
        ...(parsed.unlockedLevels ?? {}),
      },
      levelStars: parsed.levelStars ?? {},
      levelBestScores: parsed.levelBestScores ?? {},
      unlockedCharacters,
      selectedCharacter,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function saveRunnerData(data: RunnerSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

export function applyRunResultToSave(
  current: RunnerSaveData,
  result: RunnerSessionResult,
  worldName: string
): RunnerSaveData {
  const key = `${result.worldId}-${result.level}`;
  const prevStars = current.levelStars[key] ?? 0;
  const prevBest = current.levelBestScores[key] ?? 0;

  const currentUnlockedForWorld = current.unlockedLevels[result.worldId] ?? 1;
  const nextWorldOrder = result.level + 1;
  const worldOrderIds: WorldId[] = [
    'ancient-canyon',
    'frozen-kingdom',
    'enchanted-forest',
    'lava-kingdom',
    'rainy-mountain',
  ];
  const nextWorldId =
    result.outcome === 'victory' && nextWorldOrder <= 5
      ? worldOrderIds[nextWorldOrder - 1]
      : null;

  const updatedUnlockedLevels = {
    ...current.unlockedLevels,
    [result.worldId]: Math.max(currentUnlockedForWorld, 1),
  };
  if (nextWorldId) {
    updatedUnlockedLevels[nextWorldId] = Math.max(
      updatedUnlockedLevels[nextWorldId] ?? 1,
      nextWorldOrder
    );
  }

  const historyEntry: RunnerHistoryItem = {
    id: `run-${result.timestamp}`,
    worldId: result.worldId,
    worldName,
    level: result.level,
    outcome: result.outcome,
    score: result.scoreBreakdown.totalScore,
    coins: result.coinsCollected,
    distanceMeters: result.distanceMeters,
    mathCorrect: result.mathCorrect,
    mathWrong: result.mathWrong,
    stars: result.stars,
    xpEarned: result.xpEarned,
    timestamp: result.timestamp,
  };

  const next: RunnerSaveData = {
    ...current,
    coins: current.coins + result.coinsCollected,
    totalXp: current.totalXp + result.xpEarned,
    unlockedLevels: updatedUnlockedLevels,
    levelStars: {
      ...current.levelStars,
      [key]: Math.max(prevStars, result.stars),
    },
    levelBestScores: {
      ...current.levelBestScores,
      [key]: Math.max(prevBest, result.scoreBreakdown.totalScore),
    },
    bestOverallScore: Math.max(current.bestOverallScore, result.scoreBreakdown.totalScore),
    highestLevelReached: Math.max(current.highestLevelReached, result.level),
    history: [historyEntry, ...current.history].slice(0, 15),
  };

  saveRunnerData(next);
  return next;
}

export function getWorldStarsCount(save: RunnerSaveData, worldId: WorldId): number {
  let total = 0;
  for (let lvl = 1; lvl <= 5; lvl++) {
    total += save.levelStars[`${worldId}-${lvl}`] ?? 0;
  }
  return total;
}
