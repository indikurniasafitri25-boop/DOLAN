import { WorldId } from './types';

export type ObstaclePatternKind =
  | 'single-low'
  | 'single-tall'
  | 'single-high'
  | 'double-tall-open'
  | 'jump-and-tall'
  | 'slide-and-tall'
  | 'moving-hazard'
  | 'zig-zag-jump-slide'
  | 'falling-rock'
  | 'boss-barrage';

export interface LevelConfig {
  level: number;
  title: string;
  subtitle: string;
  targetDistance: number;
  baseSpeed: number;
  maxSpeed: number;
  missionTarget: number;
  obstacleGapMin: number;
  obstacleGapMax: number;
  isBossLevel: boolean;
  bossName?: string;
  patterns: ObstaclePatternKind[];
}

const BASE_LEVEL_SPECS: Record<number, Omit<LevelConfig, 'title' | 'subtitle' | 'bossName'>> = {
  1: {
    level: 1,
    targetDistance: 320,
    baseSpeed: 10.5,
    maxSpeed: 12.2,
    missionTarget: 2,
    obstacleGapMin: 28,
    obstacleGapMax: 35,
    isBossLevel: false,
    patterns: ['single-low', 'single-tall', 'single-high'],
  },
  2: {
    level: 2,
    targetDistance: 400,
    baseSpeed: 12.0,
    maxSpeed: 14.0,
    missionTarget: 2,
    obstacleGapMin: 25,
    obstacleGapMax: 31,
    isBossLevel: false,
    patterns: ['single-low', 'single-high', 'double-tall-open', 'jump-and-tall', 'slide-and-tall'],
  },
  3: {
    level: 3,
    targetDistance: 480,
    baseSpeed: 13.5,
    maxSpeed: 15.8,
    missionTarget: 3,
    obstacleGapMin: 22,
    obstacleGapMax: 28,
    isBossLevel: false,
    patterns: [
      'double-tall-open',
      'jump-and-tall',
      'slide-and-tall',
      'moving-hazard',
      'zig-zag-jump-slide',
    ],
  },
  4: {
    level: 4,
    targetDistance: 560,
    baseSpeed: 15.0,
    maxSpeed: 17.5,
    missionTarget: 3,
    obstacleGapMin: 20,
    obstacleGapMax: 26,
    isBossLevel: false,
    patterns: [
      'double-tall-open',
      'jump-and-tall',
      'slide-and-tall',
      'moving-hazard',
      'zig-zag-jump-slide',
      'falling-rock',
    ],
  },
  5: {
    level: 5,
    targetDistance: 650,
    baseSpeed: 16.5,
    maxSpeed: 19.2,
    missionTarget: 3,
    obstacleGapMin: 18,
    obstacleGapMax: 24,
    isBossLevel: true,
    patterns: [
      'double-tall-open',
      'moving-hazard',
      'zig-zag-jump-slide',
      'falling-rock',
      'boss-barrage',
    ],
  },
};

const WORLD_BOSS_NAMES: Record<WorldId, string> = {
  'ancient-canyon': 'Penjaga Batu Kuno',
  'frozen-kingdom': 'Kolosus Kristal Es',
  'enchanted-forest': 'Raksasa Akar Rimba',
  'lava-kingdom': 'Titan Magma Vulkanik',
  'rainy-mountain': 'Golem Badai Puncak',
};

const LEVEL_TITLES: Record<number, { title: string; subtitle: string }> = {
  1: { title: 'Langkah Awal', subtitle: 'Lintasan dasar, lompat & hindari rintangan tunggal' },
  2: { title: 'Jalur Ganda', subtitle: 'Mulai muncul kombinasi dua jalur & portal cepat' },
  3: { title: 'Pacu Adrenalin', subtitle: 'Kecepatan naik & rintangan bergerak aktif' },
  4: { title: 'Labirin Logika', subtitle: 'Kombinasi rintangan padat & soal tingkat lanjut' },
  5: { title: 'Tantangan Final Boss', subtitle: 'Hadapi rintangan khusus penjaga dunia & raih 3 bintang!' },
};

export function getLevelConfig(worldId: WorldId, level: number): LevelConfig {
  const clamped = Math.max(1, Math.min(5, level));
  const base = BASE_LEVEL_SPECS[clamped];
  const meta = LEVEL_TITLES[clamped];

  // Dunia yang lebih tinggi memberi sedikit peningkatan tantangan dan variasi
  const worldIndex =
    worldId === 'ancient-canyon'
      ? 0
      : worldId === 'frozen-kingdom'
      ? 1
      : worldId === 'enchanted-forest'
      ? 2
      : worldId === 'lava-kingdom'
      ? 3
      : 4;

  const patterns = [...base.patterns];
  if (worldId === 'rainy-mountain' && !patterns.includes('falling-rock')) {
    patterns.push('falling-rock');
  }

  return {
    ...base,
    title: meta.title,
    subtitle: meta.subtitle,
    baseSpeed: base.baseSpeed + worldIndex * 0.25,
    maxSpeed: base.maxSpeed + worldIndex * 0.3,
    patterns,
    bossName: base.isBossLevel ? WORLD_BOSS_NAMES[worldId] : undefined,
  };
}
