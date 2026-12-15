import * as THREE from 'three';
import { WorldId } from './types';

/**
 * Generator tekstur prosedural berbasis Canvas agar setiap dunia 3D memiliki
 * pola jalan, jembatan, air terjun, dan papan jawaban matematika yang tajam tanpa aset eksternal.
 */

export function createRoadTexture(worldId: WorldId): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (worldId === 'ancient-canyon') {
    ctx.fillStyle = '#C97B3A';
    ctx.fillRect(0, 0, 512, 512);
    // Tekstur batu & riak pasir hangat
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? 'rgba(255,215,150,0.12)' : 'rgba(120,53,15,0.12)';
      ctx.fillRect(0, y, 512, 14);
    }
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254,243,199,0.22)' : 'rgba(146,64,14,0.2)';
      ctx.fillRect((i * 73) % 512, (i * 137) % 512, 6, 3);
    }
  } else if (worldId === 'frozen-kingdom') {
    ctx.fillStyle = '#D7F0FF';
    ctx.fillRect(0, 0, 512, 512);
    // Kristal es dan pantulan salju
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 83) % 512, (i * 47) % 512);
      ctx.lineTo(((i * 83) % 512) + 46, ((i * 47) % 512) + 28);
      ctx.stroke();
    }
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc((i * 97) % 512, (i * 193) % 512, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (worldId === 'enchanted-forest') {
    ctx.fillStyle = '#2F6F4E';
    ctx.fillRect(0, 0, 512, 512);
    // Tanah berlumut dan batu setapak fantasi
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 85) {
        ctx.fillStyle = (x + y) % 128 === 0 ? '#4B5563' : '#374151';
        ctx.beginPath();
        ctx.roundRect(x + 6, y + 6, 72, 50, 12);
        ctx.fill();
      }
    }
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(52, 211, 153, 0.38)' : 'rgba(167, 243, 208, 0.2)';
      ctx.beginPath();
      ctx.arc((i * 67) % 512, (i * 113) % 512, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (worldId === 'lava-kingdom') {
    ctx.fillStyle = '#1F1B1A';
    ctx.fillRect(0, 0, 512, 512);
    // Retakan magma bercahaya di jalan basalt
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      const sx = (i * 91) % 512;
      const sy = (i * 59) % 512;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 38, sy + 24);
      ctx.lineTo(sx + 18, sy + 56);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      const sx = (i * 117) % 512;
      const sy = (i * 71) % 512;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 34, sy + 22);
      ctx.stroke();
    }
  } else {
    // Rainy Mountain: Jalan berbatu basah memantul cahaya
    ctx.fillStyle = '#2B3748';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        ctx.fillStyle = (x + y) % 128 === 0 ? '#334155' : '#293545';
        ctx.fillRect(x + 2, y + 2, 60, 60);
      }
    }
    // Kilau basah
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Garis pemisah 3 jalur yang halus
  ctx.fillStyle =
    worldId === 'frozen-kingdom'
      ? 'rgba(14, 165, 233, 0.42)'
      : worldId === 'lava-kingdom'
      ? 'rgba(251, 146, 60, 0.4)'
      : 'rgba(255, 255, 255, 0.34)';

  for (const laneX of [170, 342]) {
    for (let y = 12; y < 512; y += 64) {
      ctx.fillRect(laneX - 4, y, 8, 36);
    }
  }

  // Garis tepi lintasan
  ctx.fillStyle =
    worldId === 'lava-kingdom'
      ? '#FB923C'
      : worldId === 'frozen-kingdom'
      ? '#38BDF8'
      : worldId === 'enchanted-forest'
      ? '#6EE7B7'
      : worldId === 'rainy-mountain'
      ? '#7DD3FC'
      : '#FCD34D';
  ctx.fillRect(8, 0, 10, 512);
  ctx.fillRect(494, 0, 10, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWoodBridgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#784828';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#8C5835' : '#6F4021';
    ctx.fillRect(4, y + 2, 248, 26);
    ctx.fillStyle = 'rgba(20, 10, 5, 0.35)';
    ctx.fillRect(0, y + 28, 256, 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWaterFlowTexture(isLava = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isLava ? '#DC2626' : '#0284C7';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = isLava
      ? i % 2 === 0
        ? 'rgba(251, 191, 36, 0.55)'
        : 'rgba(124, 45, 18, 0.5)'
      : i % 2 === 0
      ? 'rgba(224, 242, 254, 0.45)'
      : 'rgba(14, 116, 144, 0.45)';
    const x = (i * 53) % 240;
    const y = (i * 37) % 240;
    ctx.fillRect(x, y, 18, 42);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMathSignTexture(
  label: string,
  laneColorHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 170;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 320, 170);

  // Panel gelap kontras tinggi dengan tepi bercahaya
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(10, 10, 300, 150, 26);
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = laneColorHex;
  ctx.stroke();

  // Teks jawaban tebal & jelas
  ctx.fillStyle = '#FFFFFF';
  const fontSize = label.length > 7 ? 42 : label.length > 4 ? 52 : 64;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 160, 88);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
