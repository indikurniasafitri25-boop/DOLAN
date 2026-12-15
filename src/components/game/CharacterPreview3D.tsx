import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw } from 'lucide-react';
import { animateCharacterRig, buildCharacterRig } from '../../game/characters';
import { CharacterId } from '../../game/types';

interface CharacterPreview3DProps {
  characterId: CharacterId;
  interactive?: boolean;
}

/**
 * Pratinjau model manusia 3D full-body dengan pencahayaan studio elegan,
 * fitur drag-to-rotate, dan tombol cepat Depan / Samping / Belakang.
 */
export function CharacterPreview3D({
  characterId,
  interactive = true,
}: CharacterPreview3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const yawRef = useRef(0);
  const dragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  autoSpinRef.current = autoSpin;

  useEffect(() => {
    yawRef.current = 0;
  }, [characterId]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const width = el.clientWidth || 300;
    const height = el.clientHeight || 230;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      el.innerHTML = '';
      el.appendChild(renderer.domElement);
    } catch {
      setFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    // Menghadap langsung sisi depan wajah (-Z karakter) untuk tampilan full-body dari kepala hingga sepatu
    camera.position.set(0, 0.92, -3.05);
    camera.lookAt(0, 0.85, 0);

    const amb = new THREE.AmbientLight('#F8FAFC', 0.9);
    const keyLight = new THREE.DirectionalLight('#FFF7ED', 1.45);
    keyLight.position.set(2.4, 4.2, -3.5);
    keyLight.castShadow = true;
    const rimLight = new THREE.DirectionalLight('#38BDF8', 0.85);
    rimLight.position.set(-2.5, 2.8, 3.0);
    scene.add(amb, keyLight, rimLight);

    // Podium studio elegan
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.74, 0.08, 32),
      new THREE.MeshStandardMaterial({
        color: '#1E293B',
        roughness: 0.35,
        metalness: 0.45,
      })
    );
    pedestal.position.y = -0.04;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.015, 8, 36),
      new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    const rig = buildCharacterRig(characterId);
    scene.add(rig.root);

    const resizeObserver = new ResizeObserver(() => {
      const w = el.clientWidth || 300;
      const h = el.clientHeight || 230;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer?.setSize(w, h);
    });
    resizeObserver.observe(el);

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      animateCharacterRig(rig, 'idle', t, 0, 0);
      if (autoSpinRef.current && !dragRef.current.active) {
        yawRef.current += 0.014;
      }
      rig.root.rotation.y = yawRef.current;
      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      pedestal.geometry.dispose();
      (pedestal.material as THREE.Material).dispose();
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      rig.dispose();
      renderer?.dispose();
    };
  }, [characterId]);

  if (fallback) {
    return (
      <div className="w-full h-[230px] rounded-2xl bg-slate-900 text-cyan-300 flex items-center justify-center font-display font-extrabold text-sm">
        Preview 3D Tidak Tersedia
      </div>
    );
  }

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-b from-slate-900 via-[#0F172A] to-slate-950 border border-slate-700/70 overflow-hidden">
      <div
        ref={hostRef}
        onPointerDown={(e) => {
          if (!interactive) return;
          dragRef.current = { active: true, lastX: e.clientX };
        }}
        onPointerMove={(e) => {
          if (!interactive || !dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          dragRef.current.lastX = e.clientX;
          yawRef.current += dx * 0.016;
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="w-full h-[230px] touch-none select-none cursor-grab active:cursor-grabbing"
        aria-label={`Model 3D realistis ${characterId}`}
      />

      {interactive && (
        <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setAutoSpin(false);
                yawRef.current = 0;
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-950/75 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-200"
            >
              Depan
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoSpin(false);
                yawRef.current = Math.PI / 2;
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-950/75 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-200"
            >
              Samping
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoSpin(false);
                yawRef.current = Math.PI;
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-950/75 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-200"
            >
              Belakang
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            aria-label="Putar otomatis 3D"
            className={`pointer-events-auto px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 ${
              autoSpin
                ? 'bg-cyan-500/85 border-cyan-200 text-slate-950'
                : 'bg-slate-950/75 border-white/15 text-slate-200'
            }`}
          >
            <RotateCw className="w-3 h-3" />
            Putar
          </button>
        </div>
      )}
    </div>
  );
}
