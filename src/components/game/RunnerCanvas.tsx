import { useEffect, useRef } from 'react';
import { GameAudioEngine } from '../../game/audio';
import { RunnerEngine } from '../../game/RunnerEngine';
import {
  CharacterId,
  RunnerHudState,
  RunnerSessionResult,
  WorldId,
} from '../../game/types';

interface RunnerCanvasProps {
  worldId: WorldId;
  level: number;
  characterId: CharacterId;
  audio: GameAudioEngine;
  engineRef: React.MutableRefObject<RunnerEngine | null>;
  onHudUpdate: (hud: RunnerHudState) => void;
  onSessionEnd: (result: RunnerSessionResult) => void;
  onTogglePause: () => void;
  onWebGLError: (msg: string) => void;
}

/**
 * Komponen kanvas WebGL 3D untuk game Endless Runner lengkap dengan kontrol keyboard
 * (panah/Space/Esc) dan swipe layar sentuh yang responsif.
 */
export function RunnerCanvas({
  worldId,
  level,
  characterId,
  audio,
  engineRef,
  onHudUpdate,
  onSessionEnd,
  onTogglePause,
  onWebGLError,
}: RunnerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; handled: boolean } | null>(null);

  const callbacksRef = useRef({
    onHudUpdate,
    onSessionEnd,
    onTogglePause,
    onWebGLError,
  });
  callbacksRef.current = { onHudUpdate, onSessionEnd, onTogglePause, onWebGLError };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const engine = new RunnerEngine(
      el,
      { worldId, level, characterId, audio },
      {
        onHudUpdate: (hud) => callbacksRef.current.onHudUpdate(hud),
        onSessionEnd: (res) => callbacksRef.current.onSessionEnd(res),
        onWebGLError: (msg) => callbacksRef.current.onWebGLError(msg),
      }
    );
    engineRef.current = engine;
    engine.start();

    const observer = new ResizeObserver(() => engine.resize());
    observer.observe(el);

    return () => {
      observer.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [audio, characterId, engineRef, level, worldId]);

  // Kontrol Keyboard untuk pengguna laptop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        engine.moveLeft();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        engine.moveRight();
      } else if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        engine.jump();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        engine.slide();
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        callbacksRef.current.onTogglePause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [engineRef]);

  // Kontrol Swipe Touch / Pointer yang responsif (langsung memicu saat melewati threshold)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    audio.unlock();
    swipeStartRef.current = { x: e.clientX, y: e.clientY, handled: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    const engine = engineRef.current;
    if (!start || start.handled || !engine) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const threshold = 24;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    start.handled = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) engine.moveLeft();
      else engine.moveRight();
    } else {
      if (dy < 0) engine.jump();
      else engine.slide();
    }
  };

  const handlePointerUp = () => {
    swipeStartRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
      aria-label="Arena Game 3D Endless Runner"
    />
  );
}
