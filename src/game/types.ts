/**
 * Definisi tipe lengkap untuk game edukasi 3D Endless Runner Adventure DOLAN.
 */

export type WorldId =
  | 'ancient-canyon'
  | 'frozen-kingdom'
  | 'enchanted-forest'
  | 'lava-kingdom'
  | 'rainy-mountain';

export type RainyAreaId =
  | 'foothills'
  | 'rainforest'
  | 'cliffside'
  | 'suspension-bridge'
  | 'waterfall';

export type CharacterId =
  | 'bahlil'
  | 'teddy'
  | 'puan'
  | 'megawati'
  | 'jokowi'
  | 'prabowo';

export type SkinTier = 'Starter' | 'Langka' | 'Epik' | 'Legendaris' | 'Mitos';

export type PowerUpType =
  | 'magnet'
  | 'shield'
  | 'double-coin'
  | 'speed-boost'
  | 'jump-boost';

export type MathTopic = 'Sejarah' | 'Geografi' | 'Sosiologi' | 'Ekonomi';

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  title: string;
  tier: SkinTier;
  description: string;
  cost: number;
  primaryColor: string;
  accentColor: string;
}

export interface WorldDefinition {
  id: WorldId;
  order: number;
  name: string;
  subtitle: string;
  topicLabel: string;
  description: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  groundColor: string;
  accentColor: string;
  badgeBg: string;
}

export interface MathRunnerQuestion {
  id: string;
  topic: MathTopic;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  kind: 'portal' | 'pattern';
  options: [string, string, string]; // 3 jalur: kiri, tengah, kanan
  correctLane: 0 | 1 | 2;
  explanation: string;
}

export interface AnsweredMathRecord {
  question: MathRunnerQuestion;
  chosenLane: 0 | 1 | 2 | null;
  isCorrect: boolean;
  isTimeout: boolean;
}

export interface ScoreBreakdown {
  distanceScore: number; // 10 poin per 10 meter
  coinScore: number; // 5 poin per koin
  mathScore: number; // 100 poin per jawaban benar
  missionBonus: number; // 200 poin jika misi selesai
  levelBonus: number; // 300 poin jika level selesai
  totalScore: number;
}

export interface ActivePowerUpState {
  type: PowerUpType;
  remainingSec: number;
  durationSec: number;
}

export interface ActiveMathChallenge {
  question: MathRunnerQuestion;
  timeRemainingSec: number;
  totalTimeSec: number;
}

export interface RunnerHudState {
  status: 'ready' | 'playing' | 'paused' | 'gameover' | 'victory';
  worldId: WorldId;
  level: number;
  areaId: RainyAreaId | null;
  areaName: string | null;
  distanceMeters: number;
  targetDistance: number;
  coins: number;
  lives: number;
  maxLives: number;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  mathCorrect: number;
  mathWrong: number;
  missionTarget: number;
  missionCompleted: boolean;
  activePowerUps: ActivePowerUpState[];
  activeMath: ActiveMathChallenge | null;
  elapsedSec: number;
  feedbackBanner: {
    id: number;
    text: string;
    tone: 'good' | 'warn' | 'bad' | 'info';
  } | null;
  mathFeedback: {
    id: number;
    isCorrect: boolean;
    title: string;
    chosenAnswer: string;
    correctAnswer: string;
    description: string;
  } | null;
  transitionBanner: {
    id: number;
    title: string;
    subtitle: string;
  } | null;
}

export interface RunnerSessionResult {
  outcome: 'gameover' | 'victory';
  worldId: WorldId;
  level: number;
  characterId: CharacterId;
  scoreBreakdown: ScoreBreakdown;
  coinsCollected: number;
  distanceMeters: number;
  mathCorrect: number;
  mathWrong: number;
  missionCompleted: boolean;
  durationSec: number;
  stars: 0 | 1 | 2 | 3;
  xpEarned: number;
  answeredQuestions: AnsweredMathRecord[];
  timestamp: number;
}

export interface RunnerHistoryItem {
  id: string;
  worldId: WorldId;
  worldName: string;
  level: number;
  outcome: 'gameover' | 'victory';
  score: number;
  coins: number;
  distanceMeters: number;
  mathCorrect: number;
  mathWrong: number;
  stars: number;
  xpEarned: number;
  timestamp: number;
}

export interface RunnerSaveData {
  coins: number;
  totalXp: number;
  unlockedCharacters: CharacterId[];
  selectedCharacter: CharacterId;
  /** Level tertinggi yang terbuka per dunia (1..5) */
  unlockedLevels: Record<WorldId, number>;
  /** Bintang terbaik per level kunci `${worldId}-${level}` */
  levelStars: Record<string, number>;
  /** Skor terbaik per level */
  levelBestScores: Record<string, number>;
  /** Skor tertinggi sepanjang masa */
  bestOverallScore: number;
  /** Level tertinggi yang pernah dicapai */
  highestLevelReached: number;
  audioVolume: number;
  audioMuted: boolean;
  history: RunnerHistoryItem[];
}
