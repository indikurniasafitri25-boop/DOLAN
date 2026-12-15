import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Home, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameHud } from '../components/game/GameHud';
import { RunnerCanvas } from '../components/game/RunnerCanvas';
import { RunnerResultOverlay } from '../components/game/RunnerResultOverlay';
import { GameAudioEngine } from '../game/audio';
import { getLevelConfig } from '../game/levelConfigs';
import { RunnerEngine } from '../game/RunnerEngine';
import {
  CharacterId,
  RunnerHudState,
  RunnerSessionResult,
  WorldId,
} from '../game/types';
import { WORLDS, WORLD_MAP } from '../game/worlds';

interface RunnerGameScreenProps {
  worldId: WorldId;
  level: number;
  characterId: CharacterId;
  highestLevelReached: number;
  audioVolume: number;
  audioMuted: boolean;
  onChangeAudio: (volume: number, muted: boolean) => void;
  onSelectRunTarget: (worldId: WorldId, level: number) => void;
  onRunFinished: (result: RunnerSessionResult) => void;
  onExitToMenu: () => void;
}

/**
 * Layar permainan utama 3D Endless Runner Adventure:
 * mengelola kanvas 3D, HUD, modal jeda, pengaturan volume, dan layar hasil Game Over / Menang.
 */
export function RunnerGameScreen({
  worldId,
  level,
  characterId,
  highestLevelReached,
  audioVolume,
  audioMuted,
  onChangeAudio,
  onSelectRunTarget,
  onRunFinished,
  onExitToMenu,
}: RunnerGameScreenProps) {
  const engineRef = useRef<RunnerEngine | null>(null);
  const audio = useMemo(
    () => new GameAudioEngine(audioVolume, audioMuted),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const levelCfg = getLevelConfig(worldId, level);

  const [hud, setHud] = useState<RunnerHudState>({
    status: 'ready',
    worldId,
    level,
    areaId: worldId === 'rainy-mountain' ? 'foothills' : null,
    areaName: worldId === 'rainy-mountain' ? 'Jalan Kaki Gunung' : null,
    distanceMeters: 0,
    targetDistance: levelCfg.targetDistance,
    coins: 0,
    lives: 3,
    maxLives: 3,
    score: 0,
    scoreBreakdown: {
      distanceScore: 0,
      coinScore: 0,
      mathScore: 0,
      missionBonus: 0,
      levelBonus: 0,
      totalScore: 0,
    },
    mathCorrect: 0,
    mathWrong: 0,
    missionTarget: levelCfg.missionTarget,
    missionCompleted: false,
    activePowerUps: [],
    activeMath: null,
    elapsedSec: 0,
    feedbackBanner: null,
    mathFeedback: null,
    transitionBanner: null,
  });

  const [sessionResult, setSessionResult] = useState<RunnerSessionResult | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    audio.setVolume(audioVolume);
    audio.setMuted(audioMuted);
  }, [audio, audioMuted, audioVolume]);

  useEffect(() => {
    return () => {
      audio.dispose();
    };
  }, [audio]);

  const handleTogglePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (hud.status === 'playing') {
      engine.pause();
    } else if (hud.status === 'paused') {
      engine.resume();
    }
  }, [hud.status]);

  const handleSessionEnd = useCallback(
    (result: RunnerSessionResult) => {
      setSessionResult(result);
      onRunFinished(result);
    },
    [onRunFinished]
  );

  const handleReplay = useCallback(() => {
    setSessionResult(null);
    engineRef.current?.resetRun();
  }, []);

  const nextWorld = WORLDS.find((w) => w.order === level + 1);
  const hasNextLevel = Boolean(nextWorld);
  const nextTarget = nextWorld
    ? {
        worldId: nextWorld.id,
        level: nextWorld.order,
        label: `Lanjut Level ${nextWorld.order}: ${nextWorld.name}`,
      }
    : { worldId, level, label: '' };

  const handleNextLevel = useCallback(() => {
    setSessionResult(null);
    onSelectRunTarget(nextTarget.worldId, nextTarget.level);
  }, [nextTarget.level, nextTarget.worldId, onSelectRunTarget]);

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none">
      {webglError ? (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center text-white space-y-4">
          <h2 className="font-display font-extrabold text-lg">WebGL Tidak Tersedia</h2>
          <p className="text-xs text-slate-300">{webglError}</p>
          <button
            type="button"
            onClick={onExitToMenu}
            className="min-h-[44px] px-5 rounded-2xl bg-[#2563EB] text-xs font-bold"
          >
            Kembali ke Menu Latihan
          </button>
        </div>
      ) : (
        <RunnerCanvas
          key={`${worldId}-${level}-${characterId}`}
          worldId={worldId}
          level={level}
          characterId={characterId}
          audio={audio}
          engineRef={engineRef}
          onHudUpdate={setHud}
          onSessionEnd={handleSessionEnd}
          onTogglePause={handleTogglePause}
          onWebGLError={setWebglError}
        />
      )}

      {!webglError && !sessionResult && (
        <GameHud
          hud={hud}
          isMuted={audioMuted}
          onToggleMute={() => onChangeAudio(audioVolume, !audioMuted)}
          onPause={() => engineRef.current?.pause()}
          onAnswerMath={(lane) => engineRef.current?.answerMathChallenge(lane)}
          onDismissMathFeedback={() => engineRef.current?.dismissMathFeedback()}
        />
      )}

      {/* Modal Jeda (Pause) */}
      {hud.status === 'paused' && !sessionResult && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Permainan Dijeda"
          className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-5"
        >
          <div className="w-full arena-card rounded-3xl p-5 text-white space-y-4">
            <div className="text-center">
              <h2 className="font-display font-extrabold text-xl">Permainan Dijeda</h2>
              <p className="text-xs text-slate-300 mt-1">
                {WORLD_MAP[worldId].name} · Level {level}
              </p>
            </div>

            {/* Kontrol Volume & Mute */}
            <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Pengaturan Audio</span>
                <button
                  type="button"
                  onClick={() => onChangeAudio(audioVolume, !audioMuted)}
                  className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {audioMuted ? (
                    <>
                      <VolumeX className="w-4 h-4 text-rose-400" />
                      Dibisukan
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#22D3EE]" />
                      Aktif
                    </>
                  )}
                </button>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Volume</span>
                  <span>{Math.round(audioVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(audioVolume * 100)}
                  onChange={(e) => onChangeAudio(Number(e.target.value) / 100, audioMuted)}
                  className="w-full accent-[#22D3EE]"
                />
              </label>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.resume()}
                className="w-full min-h-[48px] rounded-2xl bg-[#34D399] hover:bg-emerald-400 text-[#0F1A3D] font-display font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Lanjutkan Bermain
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="w-full min-h-[44px] rounded-2xl bg-[#F97316] hover:bg-orange-500 text-white font-display font-bold text-xs inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi Level
              </button>

              <button
                type="button"
                onClick={onExitToMenu}
                className="w-full min-h-[44px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5"
              >
                <Home className="w-4 h-4" />
                Kembali ke Menu Latihan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hasil Game Over / Victory */}
      {sessionResult && (
        <RunnerResultOverlay
          result={sessionResult}
          highestLevelReached={highestLevelReached}
          hasNextLevel={hasNextLevel}
          nextLevelLabel={nextTarget.label}
          onReplay={handleReplay}
          onNextLevel={handleNextLevel}
          onBackToMenu={onExitToMenu}
        />
      )}
    </div>
  );
}
