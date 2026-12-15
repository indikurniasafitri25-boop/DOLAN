import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Coins,
  Gamepad2,
  History,
  Play,
  Sparkles,
  Star,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CharacterPreview3D } from '../components/game/CharacterPreview3D';
import { WorldIllustration } from '../components/game/WorldIllustration';
import { WorldPreview3D } from '../components/game/WorldPreview3D';
import { CHARACTERS } from '../game/characters';
import { getLevelConfig } from '../game/levelConfigs';
import { CharacterId, RunnerSaveData, WorldId } from '../game/types';
import { RAINY_AREAS, WORLDS } from '../game/worlds';
import { Chapter } from '../types/dolan';

interface PracticeScreenProps {
  saveData: RunnerSaveData;
  chapters: Chapter[];
  onStartRunner: (worldId: WorldId, level: number) => void;
  onUnlockOrSelectCharacter: (characterId: CharacterId) => void;
  onChangeAudio: (volume: number, muted: boolean) => void;
  onStartClassicPractice: (chapter: Chapter) => void;
}

export function PracticeScreen({
  saveData,
  chapters,
  onStartRunner,
  onUnlockOrSelectCharacter,
  onChangeAudio,
  onStartClassicPractice,
}: PracticeScreenProps) {
  const [tab, setTab] = useState<'worlds' | 'characters' | 'history'>('worlds');
  const [openedWorldId, setOpenedWorldId] = useState<WorldId | null>(null);
  const [inspectedCharId, setInspectedCharId] = useState<CharacterId>(saveData.selectedCharacter);
  const [showClassicBank, setShowClassicBank] = useState(false);

  const openedWorld = openedWorldId
    ? WORLDS.find((w) => w.id === openedWorldId) ?? WORLDS[0]
    : null;
  const activeLevelConfig = openedWorld
    ? getLevelConfig(openedWorld.id, openedWorld.order)
    : null;

  const isFullEarthMap = tab === 'worlds' && !openedWorld;

  return (
    <div
      className={`h-full overflow-y-auto no-scrollbar bg-[#F4F7FF] ${
        isFullEarthMap ? 'flex flex-col' : 'px-5 pt-5 pb-6 space-y-4'
      }`}
    >
      {/* Header & Ringkasan Progres Permanen (Seragam dengan halaman lain) */}
      <header className={isFullEarthMap ? 'px-5 pt-5 space-y-3' : 'space-y-3'}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[#2563EB]">
              <Gamepad2 className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-wider">
                3D Endless Runner
              </span>
            </div>
            <h1 className="font-display font-extrabold text-xl text-[#0F1A3D] mt-0.5">
              Petualangan Logika
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onChangeAudio(saveData.audioVolume, !saveData.audioMuted)}
            aria-label={saveData.audioMuted ? 'Nyalakan suara game' : 'Bisukan suara game'}
            className="w-11 h-11 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-[#0F1A3D] hover:bg-blue-50"
          >
            {saveData.audioMuted ? (
              <VolumeX className="w-5 h-5 text-rose-600" />
            ) : (
              <Volume2 className="w-5 h-5 text-[#2563EB]" />
            )}
          </button>
        </div>

        {/* Kartu statistik koin, XP, & rekor */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white rounded-2xl p-2.5 border border-amber-100 shadow-blue-soft">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Coins className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Koin</span>
            </div>
            <div className="font-display font-extrabold text-base text-[#0F1A3D] mt-0.5">
              {saveData.coins}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-2.5 border border-blue-100 shadow-blue-soft">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Total XP</span>
            </div>
            <div className="font-display font-extrabold text-base text-[#0F1A3D] mt-0.5">
              {saveData.totalXp}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-2.5 border border-emerald-100 shadow-blue-soft">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Trophy className="w-3.5 h-3.5 text-emerald-600" />
              <span>Skor Terbaik</span>
            </div>
            <div className="font-display font-extrabold text-base text-[#0F1A3D] mt-0.5">
              {saveData.bestOverallScore}
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigasi Internal Latihan */}
      <div className={isFullEarthMap ? 'px-5 pt-4 pb-3' : ''}>
        <div
          className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm"
          role="tablist"
          aria-label="Menu Latihan 3D"
        >
          {(
            [
              { id: 'worlds', label: '5 Level' },
              { id: 'characters', label: 'Karakter' },
              { id: 'history', label: 'Riwayat' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-[44px] rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-blue-soft'
                    : 'text-slate-600 hover:bg-blue-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: LAYAR FULL PULAU DI ATAS BUMI & DETAIL DUNIA */}
      {tab === 'worlds' && (
        <AnimatePresence mode="wait">
          {!openedWorld ? (
            <motion.div
              key="world-map-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="relative w-full min-h-[600px] flex-1 overflow-hidden bg-gradient-to-b from-[#F4F7FF] via-[#BFDBFE] to-[#1E3A8A]"
              aria-label="Peta Pulau di Atas Bumi"
            >
              {/* Latar Belakang Bumi Full Screen + Atmosfer + Awan + Jalur Antar Pulau */}
              <svg
                viewBox="0 0 390 620"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="earth-ocean" cx="50%" cy="62%" r="72%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="55%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                  </radialGradient>
                  <radialGradient id="earth-atmosphere" cx="50%" cy="62%" r="68%">
                    <stop offset="68%" stopColor="#38BDF8" stopOpacity="0" />
                    <stop offset="88%" stopColor="#60A5FA" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#93C5FD" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="sky-trail" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="35%" stopColor="#2563EB" />
                    <stop offset="70%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>

                {/* Bola Bumi melengkung cerah di bawah pulau-pulau */}
                <circle cx="195" cy="495" r="360" fill="url(#earth-atmosphere)" />
                <circle cx="195" cy="495" r="332" fill="url(#earth-ocean)" />

                {/* Benua / daratan hijau-tosca di permukaan Bumi */}
                <path
                  d="M 15 390 Q 75 345 130 380 Q 175 410 140 465 Q 85 485 35 455 Z"
                  fill="#10B981"
                  opacity="0.34"
                />
                <path
                  d="M 225 320 Q 305 295 365 340 Q 385 405 320 435 Q 250 420 220 370 Z"
                  fill="#059669"
                  opacity="0.32"
                />
                <path
                  d="M 95 515 Q 195 480 290 520 Q 320 575 245 605 Q 145 615 80 570 Z"
                  fill="#34D399"
                  opacity="0.28"
                />

                {/* Lapisan awan lembut di atas atmosfer Bumi */}
                <g fill="#FFFFFF" opacity="0.16">
                  <ellipse cx="95" cy="245" rx="68" ry="16" />
                  <ellipse cx="295" cy="185" rx="74" ry="17" />
                  <ellipse cx="195" cy="365" rx="95" ry="18" />
                  <ellipse cx="78" cy="495" rx="64" ry="15" />
                  <ellipse cx="315" cy="515" rx="70" ry="15" />
                </g>

                {/* Jalur angin bercahaya menghubungkan pulau Level 1 -> Level 5 */}
                <path
                  d="M 105 68 C 210 85, 295 120, 282 182 C 268 242, 102 238, 108 298 C 114 358, 284 356, 276 416 C 268 474, 232 505, 195 534"
                  fill="none"
                  stroke="#020617"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.35"
                />
                <path
                  d="M 105 68 C 210 85, 295 120, 282 182 C 268 242, 102 238, 108 298 C 114 358, 284 356, 276 416 C 268 474, 232 505, 195 534"
                  fill="none"
                  stroke="url(#sky-trail)"
                  strokeWidth="4"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                />
              </svg>

              {/* 5 Pulau Mengapung di Atas Bumi (Berurutan Level 1 -> Level 5) */}
              {WORLDS.map((world) => {
                const stars = saveData.levelStars[`${world.id}-${world.order}`] ?? 0;
                const isCompleted = stars > 0;

                const islandConfig: Record<
                  number,
                  {
                    pos: string;
                    topicColor: string;
                    badge: string;
                  }
                > = {
                  1: {
                    pos: 'left-4 top-[18px] w-[166px]',
                    topicColor: 'text-amber-300',
                    badge: 'Mulai',
                  },
                  2: {
                    pos: 'right-4 top-[132px] w-[166px]',
                    topicColor: 'text-sky-200',
                    badge: 'Terbuka',
                  },
                  3: {
                    pos: 'left-4 top-[248px] w-[166px]',
                    topicColor: 'text-emerald-300',
                    badge: 'Terbuka',
                  },
                  4: {
                    pos: 'right-4 top-[364px] w-[166px]',
                    topicColor: 'text-orange-300',
                    badge: 'Terbuka',
                  },
                  5: {
                    pos: 'inset-x-0 mx-auto top-[480px] w-[190px]',
                    topicColor: 'text-cyan-300',
                    badge: 'Final',
                  },
                };

                const cfg = islandConfig[world.order] ?? islandConfig[1];

                return (
                  <motion.button
                    key={world.id}
                    type="button"
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setOpenedWorldId(world.id)}
                    aria-label={`Buka Level ${world.order}: ${world.name} (${world.topicLabel})`}
                    className={`group absolute ${cfg.pos} flex flex-col items-center text-center focus:outline-none`}
                  >
                    {/* Pulau Kotak Bersih Tanpa Garis Bingkai */}
                    <div className="relative w-full h-[84px] rounded-xl overflow-hidden shadow-[0_12px_22px_rgba(15,23,42,0.45)]">
                      <WorldIllustration
                        worldId={world.id}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/15" />

                      <div className="absolute top-1.5 inset-x-2 flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-md bg-slate-950/75 text-[9px] font-extrabold text-white">
                          LV {world.order}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[8px] font-extrabold ${
                            isCompleted
                              ? 'bg-emerald-400 text-slate-950'
                              : world.order === 5
                              ? 'bg-cyan-300 text-slate-950'
                              : 'bg-white/90 text-slate-950'
                          }`}
                        >
                          {isCompleted ? 'Selesai' : cfg.badge}
                        </span>
                      </div>
                    </div>

                    {/* Label Pulau mengambang bersih tanpa frame */}
                    <div className="mt-1 relative z-20 px-1 max-w-full">
                      <div className="font-display font-extrabold text-[11px] text-white leading-tight drop-shadow-[0_2px_4px_rgba(15,23,42,0.95)] truncate">
                        {world.name}
                      </div>
                      <div className="flex items-center justify-center gap-1.5 mt-0.5">
                        <span
                          className={`text-[9px] font-bold ${cfg.topicColor} drop-shadow-[0_1px_3px_rgba(15,23,42,0.95)] truncate`}
                        >
                          {world.topicLabel}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-2.5 h-2.5 drop-shadow ${
                                s <= stars
                                  ? 'text-[#FBBF24] fill-[#FBBF24]'
                                  : 'text-white/40'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`world-detail-${openedWorld.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.22 }}
              className="rounded-3xl bg-[#0B1B4D] text-white border border-cyan-400/40 shadow-arena-neon p-4 space-y-3.5"
            >
              {/* Bar Navigasi Kembali */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOpenedWorldId(null)}
                  className="min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 inline-flex items-center gap-1.5 text-xs font-bold text-slate-100"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Peta Dunia
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-extrabold uppercase">
                    Level {openedWorld.order}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-cyan-400/20 border border-cyan-300/40 text-[10px] font-bold text-[#22D3EE]">
                    {openedWorld.topicLabel}
                  </span>
                </div>
              </div>

              {/* Preview Lingkungan 3D Dunia Terpilih */}
              <WorldPreview3D worldId={openedWorld.id} />

              {/* Nama, Deskripsi, & Progres */}
              <div className="space-y-1.5">
                <h2 className="font-display font-extrabold text-lg leading-tight">
                  {openedWorld.name}
                </h2>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {openedWorld.description}
                </p>

                {openedWorld.id === 'rainy-mountain' && (
                  <div className="pt-1 flex flex-wrap gap-1">
                    {RAINY_AREAS.map((a, idx) => (
                      <span
                        key={a.id}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-cyan-200 border border-white/10"
                      >
                        {idx + 1}. {a.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {activeLevelConfig && (
                <div className="rounded-2xl bg-slate-950/55 border border-white/15 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-bold text-xs text-white">
                      {activeLevelConfig.title}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Target {activeLevelConfig.targetDistance}m · Misi{' '}
                      {activeLevelConfig.missionTarget} soal
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {[1, 2, 3].map((s) => {
                      const earned =
                        saveData.levelStars[`${openedWorld.id}-${openedWorld.order}`] ?? 0;
                      return (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= earned ? 'text-[#FBBF24] fill-[#FBBF24]' : 'text-slate-600'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onStartRunner(openedWorld.id, openedWorld.order)}
                className="w-full min-h-[52px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-extrabold text-sm shadow-orange-glow inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                MULAI BERMAIN (LEVEL {openedWorld.order})
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* TAB 2: KARAKTER 3D REALISTIS FULL-BODY */}
      {tab === 'characters' && (() => {
        const activeChar =
          CHARACTERS.find((c) => c.id === inspectedCharId) ?? CHARACTERS[0];
        const isUnlocked = saveData.unlockedCharacters.includes(activeChar.id);
        const isSelected = saveData.selectedCharacter === activeChar.id;
        const canAfford = saveData.coins >= activeChar.cost;

        return (
          <div className="space-y-3">
            {/* Showcase Studio 3D Full-Body */}
            <div className="rounded-3xl bg-white border border-slate-200/80 shadow-blue-soft p-3.5 space-y-3">
              <CharacterPreview3D characterId={activeChar.id} />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h2 className="font-display font-extrabold text-base text-[#0F1A3D] truncate">
                      {activeChar.name}
                    </h2>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        activeChar.tier === 'Mitos'
                          ? 'bg-cyan-100 text-cyan-900'
                          : activeChar.tier === 'Legendaris'
                          ? 'bg-amber-100 text-amber-900'
                          : activeChar.tier === 'Epik'
                          ? 'bg-indigo-100 text-indigo-900'
                          : activeChar.tier === 'Langka'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {activeChar.tier}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold shrink-0">
                      <UserCheck className="w-3 h-3" /> Dipakai
                    </span>
                  )}
                </div>

                <p className="text-xs font-bold text-[#2563EB]">{activeChar.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{activeChar.description}</p>

                <div className="pt-1">
                  {isUnlocked ? (
                    <button
                      type="button"
                      disabled={isSelected}
                      onClick={() => onUnlockOrSelectCharacter(activeChar.id)}
                      className={`w-full min-h-[44px] px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-100 text-emerald-800 cursor-default'
                          : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-blue-soft'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      {isSelected ? 'Karakter Sedang Digunakan' : 'Pilih Karakter'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onUnlockOrSelectCharacter(activeChar.id)}
                      className={`w-full min-h-[44px] px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                        canAfford
                          ? 'bg-[#F97316] hover:bg-orange-500 text-white shadow-orange-glow'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="w-4 h-4" />
                      Buka Karakter ({activeChar.cost} Koin)
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Daftar Pilihan 6 Tokoh */}
            <div className="grid grid-cols-2 gap-2">
              {CHARACTERS.map((char) => {
                const unlocked = saveData.unlockedCharacters.includes(char.id);
                const selected = saveData.selectedCharacter === char.id;
                const inspected = inspectedCharId === char.id;

                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => setInspectedCharId(char.id)}
                    className={`rounded-2xl p-2.5 border text-left transition-all space-y-1 ${
                      inspected
                        ? 'bg-[#0B1B4D] text-white border-[#22D3EE] shadow-arena-neon'
                        : 'bg-white text-[#0F1A3D] border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          inspected
                            ? 'bg-cyan-400/20 text-[#22D3EE]'
                            : 'bg-blue-50 text-[#2563EB]'
                        }`}
                      >
                        {char.tier}
                      </span>
                      {selected ? (
                        <UserCheck className="w-3.5 h-3.5 text-[#34D399]" />
                      ) : !unlocked ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-500">
                          <Coins className="w-3 h-3" />
                          {char.cost}
                        </span>
                      ) : null}
                    </div>
                    <div className="font-display font-extrabold text-xs truncate">
                      {char.name}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        inspected ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {char.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* TAB 3: RIWAYAT, AUDIO, & BANK SOAL KLASIK */}
      {tab === 'history' && (
        <div className="space-y-4">
          {/* Pengaturan Audio */}
          <section className="rounded-3xl bg-white border border-slate-200/80 shadow-blue-soft p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm text-[#0F1A3D]">
                Pengaturan Audio Game
              </h2>
              <button
                type="button"
                onClick={() => onChangeAudio(saveData.audioVolume, !saveData.audioMuted)}
                className="min-h-[44px] px-3 rounded-xl bg-blue-50 text-[#2563EB] text-xs font-bold inline-flex items-center gap-1.5"
              >
                {saveData.audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                {saveData.audioMuted ? 'Bisukan' : 'Suara Aktif'}
              </button>
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Volume Efek & Musik Dunia</span>
                <span className="font-bold">{Math.round(saveData.audioVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(saveData.audioVolume * 100)}
                onChange={(e) => onChangeAudio(Number(e.target.value) / 100, saveData.audioMuted)}
                className="w-full accent-[#2563EB]"
              />
            </label>
          </section>

          {/* Riwayat Permainan */}
          <section className="space-y-2">
            <div className="flex items-center gap-1.5 text-[#0F1A3D]">
              <History className="w-4 h-4 text-[#2563EB]" />
              <h2 className="font-display font-bold text-sm">Riwayat Petualangan Terbaru</h2>
            </div>

            {saveData.history.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-4 text-center text-xs text-slate-600">
                Belum ada riwayat permainan. Mainkan level 3D pertama untuk mencatat skormu!
              </div>
            ) : (
              saveData.history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-slate-100 shadow-blue-soft p-3.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.outcome === 'victory'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.outcome === 'victory' ? 'Menang' : 'Game Over'}
                      </span>
                      <span className="font-display font-bold text-xs text-[#0F1A3D]">
                        {item.worldName} · Lv {item.level}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {item.distanceMeters}m · {item.coins} koin · {item.mathCorrect} benar /{' '}
                      {item.mathWrong} salah
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-display font-extrabold text-sm text-[#2563EB]">
                      {item.score}
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700">
                      +{item.xpEarned} XP
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Opsi Latihan Soal Klasik per Bab agar fitur sebelumnya tetap utuh */}
          <section className="rounded-3xl bg-white border border-slate-200/80 shadow-blue-soft p-4 space-y-3">
            <button
              type="button"
              onClick={() => setShowClassicBank((v) => !v)}
              className="w-full min-h-[44px] flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2563EB]" />
                <span className="font-display font-bold text-sm text-[#0F1A3D]">
                  Bank Soal Klasik (Matematika & Biologi)
                </span>
              </div>
              <span className="text-xs font-bold text-[#2563EB]">
                {showClassicBank ? 'Tutup' : 'Buka'}
              </span>
            </button>

            {showClassicBank && (
              <div className="space-y-2 pt-1">
                {chapters.map((chapter) => (
                  <div
                    key={chapter.id}
                    className="rounded-2xl bg-[#F4F7FF] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs text-[#0F1A3D] truncate">
                        {chapter.chapterBadge} · {chapter.title}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {chapter.subject} · {chapter.totalQuestions} soal
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartClassicPractice(chapter)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold shrink-0"
                    >
                      Main
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
