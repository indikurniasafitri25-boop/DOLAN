import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createRoadTexture, createWaterFlowTexture } from '../../game/textures';
import { WorldId } from '../../game/types';
import { WORLD_MAP } from '../../game/worlds';

interface WorldPreview3DProps {
  worldId: WorldId;
  fallbackImageSrc?: string;
}

/**
 * Preview lingkungan 3D interaktif untuk halaman detail dunia pada World Map Selection.
 */
export function WorldPreview3D({ worldId, fallbackImageSrc }: WorldPreview3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const width = el.clientWidth || 320;
    const height = el.clientHeight || 190;
    const worldDef = WORLD_MAP[worldId];

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      el.innerHTML = '';
      el.appendChild(renderer.domElement);
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(worldDef.skyTop);
    scene.fog = new THREE.FogExp2(worldDef.fogColor, 0.025);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 8.5);
    camera.lookAt(0, 1.2, -10);

    const amb = new THREE.AmbientLight('#FFFFFF', 0.9);
    const dir = new THREE.DirectionalLight('#FFFBEB', 1.35);
    dir.position.set(8, 14, 6);
    scene.add(amb, dir);

    const roadTex = createRoadTexture(worldId);
    const waterTex = createWaterFlowTexture(worldId === 'lava-kingdom');

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: worldId === 'rainy-mountain' || worldId === 'frozen-kingdom' ? 0.18 : 0.75,
      metalness: worldId === 'rainy-mountain' ? 0.25 : 0.05,
    });
    const road = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 42), roadMat);
    road.position.set(0, -0.25, -10);
    scene.add(road);

    const waterMat = new THREE.MeshBasicMaterial({
      map: waterTex,
      transparent: true,
      opacity: worldId === 'lava-kingdom' ? 0.94 : 0.8,
    });
    const waterL = new THREE.Mesh(new THREE.PlaneGeometry(14, 42), waterMat);
    waterL.rotation.x = -Math.PI / 2;
    waterL.position.set(-10.5, -1.2, -10);
    const waterR = waterL.clone();
    waterR.position.x = 10.5;
    scene.add(waterL, waterR);

    // Elemen khas tiap dunia
    const propsGroup = new THREE.Group();
    const cliffColor =
      worldId === 'ancient-canyon'
        ? '#B45309'
        : worldId === 'frozen-kingdom'
        ? '#93C5FD'
        : worldId === 'enchanted-forest'
        ? '#14532D'
        : worldId === 'lava-kingdom'
        ? '#292524'
        : '#334155';
    const cliffMat = new THREE.MeshStandardMaterial({ color: cliffColor, roughness: 0.85 });

    for (let i = 0; i < 6; i++) {
      const z = 4 - i * 6.5;
      for (const side of [-1, 1]) {
        if (worldId === 'ancient-canyon') {
          const rock = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.5 + (i % 3) * 1.8, 4.2), cliffMat);
          rock.position.set(side * 6.2, 1.8, z);
          propsGroup.add(rock);
        } else if (worldId === 'frozen-kingdom') {
          const spire = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6.5 + (i % 2) * 2, 5), cliffMat);
          spire.position.set(side * 5.8, 2.5, z);
          propsGroup.add(spire);
        } else if (worldId === 'enchanted-forest') {
          const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.35, 3, 8),
            new THREE.MeshStandardMaterial({ color: '#5C3A21' })
          );
          trunk.position.set(side * 4.8, 1.5, z);
          const cap = new THREE.Mesh(
            new THREE.ConeGeometry(1.5, 2.8, 8),
            new THREE.MeshStandardMaterial({ color: '#10B981' })
          );
          cap.position.set(side * 4.8, 3.6, z);
          propsGroup.add(trunk, cap);
        } else if (worldId === 'lava-kingdom') {
          const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 7, 6), cliffMat);
          spire.position.set(side * 6.0, 2.5, z);
          propsGroup.add(spire);
        } else {
          const cliff = new THREE.Mesh(new THREE.BoxGeometry(4, 9 + (i % 2) * 2, 5.5), cliffMat);
          cliff.position.set(side * 7.2, 3.5, z);
          propsGroup.add(cliff);
        }
      }
    }
    scene.add(propsGroup);

    // Partikel cuaca ringan (hujan / salju / bara api)
    let particles: THREE.Points | null = null;
    if (
      worldId === 'rainy-mountain' ||
      worldId === 'frozen-kingdom' ||
      worldId === 'lava-kingdom' ||
      worldId === 'enchanted-forest'
    ) {
      const count = 180;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 16;
        pos[i * 3 + 1] = Math.random() * 10;
        pos[i * 3 + 2] = -Math.random() * 26 + 4;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pColor =
        worldId === 'rainy-mountain'
          ? '#BAE6FD'
          : worldId === 'frozen-kingdom'
          ? '#FFFFFF'
          : worldId === 'lava-kingdom'
          ? '#FB923C'
          : '#6EE7B7';
      particles = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ color: pColor, size: 0.16, transparent: true, opacity: 0.8 })
      );
      scene.add(particles);
    }

    const resizeObserver = new ResizeObserver(() => {
      const w = el.clientWidth || 320;
      const h = el.clientHeight || 190;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer?.setSize(w, h);
    });
    resizeObserver.observe(el);

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      roadTex.offset.y = -t * 0.45;
      waterTex.offset.y = -t * 0.65;
      camera.position.x = Math.sin(t * 0.6) * 0.65;
      camera.lookAt(0, 1.2, -10);

      if (particles) {
        const attr = particles.geometry.getAttribute('position') as THREE.BufferAttribute;
        const vy = worldId === 'rainy-mountain' ? -0.25 : worldId === 'frozen-kingdom' ? -0.05 : 0.05;
        for (let i = 0; i < attr.count; i++) {
          let y = attr.getY(i) + vy;
          if (y < 0) y = 10;
          if (y > 10) y = 0.2;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      }

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      roadTex.dispose();
      waterTex.dispose();
      roadMat.dispose();
      waterMat.dispose();
      road.geometry.dispose();
      waterL.geometry.dispose();
      cliffMat.dispose();
      if (particles) {
        particles.geometry.dispose();
        (particles.material as THREE.Material).dispose();
      }
      renderer?.dispose();
    };
  }, [worldId]);

  if (webglUnavailable && fallbackImageSrc) {
    return (
      <img
        src={fallbackImageSrc}
        alt={WORLD_MAP[worldId].name}
        className="w-full h-[185px] object-cover rounded-2xl"
      />
    );
  }

  return (
    <div
      ref={hostRef}
      className="w-full h-[185px] rounded-2xl overflow-hidden border border-white/20 shadow-lg"
      aria-label={`Preview 3D ${WORLD_MAP[worldId].name}`}
    />
  );
}
