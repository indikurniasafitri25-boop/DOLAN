import * as THREE from 'three';
import { CharacterDefinition, CharacterId } from './types';

export const CHARACTERS: CharacterDefinition[] = [
  {
    id: 'bahlil',
    name: 'Bahlil Lahadalia',
    title: 'Menteri Kabinet',
    tier: 'Starter',
    description:
      'Si paling gaspol—prinsipnya nggak usah kebanyakan mikir, yang penting lari jalan terus.',
    cost: 0,
    primaryColor: '#2B303A',
    accentColor: '#7BA6D6',
  },
  {
    id: 'teddy',
    name: 'Mayor Teddy',
    title: 'Sekretaris Kabinet',
    tier: 'Langka',
    description:
      'Ajudan paling sigap se-TikTok; tatapan fokusnya aja udah bikin rintangan minggir sendiri.',
    cost: 150,
    primaryColor: '#1E2538',
    accentColor: '#8CB4E0',
  },
  {
    id: 'puan',
    name: 'Puan Maharani',
    title: 'Ketua DPR RI',
    tier: 'Langka',
    description:
      'Ratu plot twist ruang rapat; kalau udah masuk lintasan, jalur kiri-tengah-kanan auto clear.',
    cost: 320,
    primaryColor: '#C81E2B',
    accentColor: '#D92638',
  },
  {
    id: 'megawati',
    name: 'Megawati Soekarnoputri',
    title: 'Presiden ke-5 RI',
    tier: 'Epik',
    description:
      'The OG senior paling disegani; kebaya tetap rapi, sekali melirik rintangan langsung sungkem.',
    cost: 580,
    primaryColor: '#B83A1D',
    accentColor: '#F3DC7A',
  },
  {
    id: 'jokowi',
    name: 'Joko Widodo',
    title: 'Presiden ke-7 RI',
    tier: 'Legendaris',
    description:
      'Vibes "yo ndak tau kok tanya saya", tapi pas lari tetap santai, kalem, dan anti panik.',
    cost: 900,
    primaryColor: '#17191E',
    accentColor: '#A81C2E',
  },
  {
    id: 'prabowo',
    name: 'Prabowo Subianto',
    title: 'Presiden ke-8 RI',
    tier: 'Mitos',
    description:
      'Mode gemoy aktif! Joget tipis dulu sebelum sprint, peci tetap on point di segala medan.',
    cost: 1400,
    primaryColor: '#22252D',
    accentColor: '#9E1B2B',
  },
];

export const CHARACTER_MAP: Record<CharacterId, CharacterDefinition> = {
  bahlil: CHARACTERS[0],
  teddy: CHARACTERS[1],
  puan: CHARACTERS[2],
  megawati: CHARACTERS[3],
  jokowi: CHARACTERS[4],
  prabowo: CHARACTERS[5],
};

export type CharacterAnimationState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'slide'
  | 'hit'
  | 'pickup'
  | 'victory'
  | 'defeat';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  upperBodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftEyeGroup: THREE.Group;
  rightEyeGroup: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouthMesh: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightKneePivot: THREE.Group;
  shieldMesh: THREE.Mesh;
  magnetRing: THREE.Mesh;
  pickupRing: THREE.Mesh;
  dispose: () => void;
}

const SKIN_TONES: Record<CharacterId, string> = {
  bahlil: '#D9A077',
  teddy: '#ECC1A1',
  puan: '#F3CCB0',
  megawati: '#EEC4A5',
  jokowi: '#DBA47D',
  prabowo: '#E6B796',
};

function createCartoonFabricTexture(id: CharacterId): THREE.CanvasTexture {
  const def = CHARACTER_MAP[id];
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = def.primaryColor;
  ctx.fillRect(0, 0, 256, 256);

  if (id === 'megawati' || id === 'puan') {
    ctx.strokeStyle = 'rgba(255, 226, 200, 0.22)';
    ctx.lineWidth = 2;
    for (let y = 12; y < 256; y += 26) {
      for (let x = 12; x < 256; x += 26) {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    for (let x = 0; x < 256; x += 10) {
      ctx.fillRect(x, 0, 2, 256);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBatikSashTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#F7E183';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.bezierCurveTo(64, i - 18, 192, i + 18, 256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLatheFromProfile(points: [number, number][], segments = 24): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments
  );
}

/**
 * Membangun karakter kartun 3D bergaya animasi keluarga (inspirasi Upin & Ipin):
 * kepala bulat proporsional agak besar, mata besar jernih bisa berkedip, pipi lembut,
 * tubuh berisi seimbang, pakaian mengikuti bentuk tubuh, serta sendi siku & lutut luwes.
 */
export function buildCharacterRig(characterId: CharacterId): CharacterRig {
  const def = CHARACTER_MAP[characterId] ?? CHARACTERS[0];
  const isFemale = characterId === 'puan' || characterId === 'megawati';
  const hasPeci =
    characterId === 'teddy' || characterId === 'jokowi' || characterId === 'prabowo';
  const hasSuit = !isFemale;

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const fabricTex = createCartoonFabricTexture(characterId);
  const batikTex = characterId === 'megawati' ? createBatikSashTexture() : null;

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: SKIN_TONES[characterId] ?? '#E6B796',
    roughness: 0.48,
    sheen: 0.3,
    sheenColor: new THREE.Color('#FFE0C8'),
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: '#F48FB1',
    transparent: true,
    opacity: 0.25,
  });
  const suitMat = new THREE.MeshPhysicalMaterial({
    map: fabricTex,
    roughness: 0.52,
    sheen: 0.4,
    sheenColor: new THREE.Color('#CBD5E1'),
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.38 });
  const tieMat = new THREE.MeshStandardMaterial({ color: def.accentColor, roughness: 0.35 });
  const sashMat = batikTex
    ? new THREE.MeshStandardMaterial({ map: batikTex, roughness: 0.5 })
    : new THREE.MeshStandardMaterial({ color: def.accentColor, roughness: 0.5 });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: isFemale ? def.primaryColor : '#161A24',
    roughness: 0.58,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: '#14171F',
    roughness: 0.26,
    clearcoat: 0.35,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#F1F5F9', roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#FBBF24',
    roughness: 0.22,
    metalness: 0.7,
  });
  const peciMat = new THREE.MeshStandardMaterial({ color: '#0B0D12', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.55 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: '#3B2314', roughness: 0.15 });
  const darkMat = new THREE.MeshBasicMaterial({ color: '#090A0F' });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: isFemale ? '#E11D48' : '#7C2D12',
    roughness: 0.4,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: '#FFFFFF',
    roughness: 0.15,
    clearcoat: 0.6,
  });

  // Bayangan kontak halus di bawah kaki
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 22),
    new THREE.MeshBasicMaterial({ color: '#020617', transparent: true, opacity: 0.3 })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  root.add(contactShadow);

  // --- PINGGUL & TUBUH KARTUN BERISI (tinggi total ~1.58m, proporsi kartun seimbang) ---
  const pelvis = new THREE.Mesh(
    createLatheFromProfile([
      [0.01, 0.0],
      [0.19, 0.04],
      [0.2, 0.13],
      [0.18, 0.2],
    ]),
    pantsMat
  );
  pelvis.scale.set(1.12, 1, 0.86);
  pelvis.position.y = 0.54;
  pelvis.castShadow = true;
  bodyPivot.add(pelvis);

  const upperBodyPivot = new THREE.Group();
  upperBodyPivot.position.y = 0.68;
  bodyPivot.add(upperBodyPivot);

  // Torso kartun halus mengikuti tubuh
  const torso = new THREE.Mesh(
    createLatheFromProfile([
      [0.175, -0.1], // hem jas/kebaya
      [0.19, 0.02],
      [0.18, 0.12],
      [0.21, 0.28], // dada berisi
      [0.215, 0.4],
      [0.12, 0.47],
      [0.072, 0.5],
    ]),
    suitMat
  );
  torso.scale.set(1.14, 1, 0.84);
  torso.castShadow = true;
  upperBodyPivot.add(torso);

  // Bahu membulat halus
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 10, 16), suitMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.42;
  shoulders.castShadow = true;
  upperBodyPivot.add(shoulders);

  if (hasSuit) {
    const shirtV = new THREE.Mesh(
      createLatheFromProfile([
        [0.006, 0.18],
        [0.095, 0.36],
        [0.088, 0.45],
      ]),
      shirtMat
    );
    shirtV.scale.set(1.1, 1, 0.45);
    shirtV.position.set(0, 0, -0.145);
    upperBodyPivot.add(shirtV);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 20), shirtMat);
    collar.rotation.x = Math.PI / 2 + 0.15;
    collar.position.set(0, 0.47, -0.01);
    upperBodyPivot.add(collar);

    const tieKnot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), tieMat);
    tieKnot.position.set(0, 0.41, -0.176);
    const tieBlade = new THREE.Mesh(
      createLatheFromProfile([
        [0.004, 0],
        [0.04, 0.06],
        [0.024, 0.22],
      ]),
      tieMat
    );
    tieBlade.scale.set(1, 1, 0.35);
    tieBlade.position.set(0, 0.18, -0.178);
    upperBodyPivot.add(tieKnot, tieBlade);

    for (const by of [0.16, 0.05]) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.01, 12), shoeMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, by, -0.182);
      upperBodyPivot.add(btn);
    }

    if (characterId === 'teddy') {
      const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.022, 0.014), shirtMat);
      pocketSquare.position.set(0.12, 0.3, -0.168);
      upperBodyPivot.add(pocketSquare);
    }
    if (characterId === 'bahlil') {
      const lapelPin = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), goldMat);
      lapelPin.position.set(0.105, 0.33, -0.176);
      upperBodyPivot.add(lapelPin);
    }
    if (characterId === 'jokowi') {
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.055, 0.012), tieMat);
      ribbon.position.set(0.12, 0.33, -0.172);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), goldMat);
      star.position.set(0.12, 0.285, -0.176);
      upperBodyPivot.add(ribbon, star);
    }
  } else {
    // Kebaya & selendang melengkung
    const sashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(characterId === 'megawati' ? -0.14 : 0.14, 0.44, 0.12),
      new THREE.Vector3(characterId === 'megawati' ? -0.15 : 0.15, 0.45, -0.02),
      new THREE.Vector3(characterId === 'megawati' ? -0.11 : 0.11, 0.22, -0.178),
      new THREE.Vector3(characterId === 'megawati' ? -0.08 : 0.08, -0.04, -0.17),
    ]);
    const sash = new THREE.Mesh(new THREE.TubeGeometry(sashCurve, 18, 0.056, 10, false), sashMat);
    sash.scale.set(1.1, 1, 0.55);
    upperBodyPivot.add(sash);

    const brooch = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), goldMat);
    brooch.position.set(characterId === 'puan' ? 0.12 : 0.0, 0.29, -0.184);
    upperBodyPivot.add(brooch);

    if (characterId === 'megawati') {
      const medal = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), goldMat);
      medal.position.set(0.125, 0.28, -0.18);
      upperBodyPivot.add(medal);
    } else {
      const pearlBrooch = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), pearlMat);
      pearlBrooch.position.set(0.12, 0.25, -0.186);
      upperBodyPivot.add(pearlBrooch);
    }
  }

  // --- LEHER & KEPALA KARTUN UPIN & IPIN (bulat halus, pipi natural, mata besar) ---
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.1, 14), skinMat);
  neck.position.y = 0.47;
  upperBodyPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.52, 0);
  upperBodyPivot.add(headPivot);

  // Kepala bulat lembut dengan pipi berisi
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.225, 28, 22), skinMat);
  head.scale.set(1.04, 1.0, 0.98);
  head.position.y = 0.21;
  head.castShadow = true;
  headPivot.add(head);

  // Pipi merona halus
  for (const side of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), blushMat);
    blush.position.set(side * 0.11, 0.16, -0.195);
    blush.rotation.y = side * -0.45;
    headPivot.add(blush);
  }

  // Telinga proporsional & anting mutiara
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), skinMat);
    ear.scale.set(0.55, 1.0, 0.78);
    ear.position.set(side * 0.22, 0.2, 0.0);
    headPivot.add(ear);

    if (isFemale) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), pearlMat);
      pearl.position.set(side * 0.225, 0.155, -0.005);
      headPivot.add(pearl);
    }
  }

  // Hidung kartun halus
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), skinMat);
  nose.scale.set(1.1, 0.9, 1.0);
  nose.position.set(0, 0.185, -0.222);
  headPivot.add(nose);

  // Mata besar jernih ekspresif (dalam Group agar bisa berkedip alami!)
  const makeEye = (side: -1 | 1) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.082, 0.225, -0.195);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 14), whiteMat);
    sclera.scale.set(0.95, 1.12, 0.55);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 12), irisMat);
    iris.scale.set(1, 1.08, 0.5);
    iris.position.z = -0.016;
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), darkMat);
    pupil.position.z = -0.025;
    eyeGroup.add(pupil);

    // Kilau cahaya mata khas animasi 3D Upin & Ipin
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), whiteMat);
    glint.position.set(0.011, 0.013, -0.031);
    eyeGroup.add(glint);

    headPivot.add(eyeGroup);
    return eyeGroup;
  };
  const leftEyeGroup = makeEye(-1);
  const rightEyeGroup = makeEye(1);

  // Alis ekspresif
  const makeBrow = (side: -1 | 1) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.055, 6, 10), hairMat);
    brow.rotation.z = Math.PI / 2;
    brow.position.set(side * 0.082, 0.29, -0.2);
    headPivot.add(brow);
    return brow;
  };
  const leftBrow = makeBrow(-1);
  const rightBrow = makeBrow(1);

  // Mulut ekspresif
  const mouthMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI),
    mouthMat
  );
  mouthMesh.rotation.x = Math.PI;
  mouthMesh.position.set(0, 0.125, -0.205);
  headPivot.add(mouthMesh);

  // Kacamata Megawati
  if (characterId === 'megawati') {
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.005, 8, 18), goldMat);
      frame.scale.set(1.12, 0.86, 1);
      frame.position.set(side * 0.082, 0.222, -0.226);
      headPivot.add(frame);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.006, 0.006), goldMat);
    bridge.position.set(0, 0.228, -0.226);
    headPivot.add(bridge);
  }

  // Rambut halus & Peci
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.232,
      26,
      20,
      0,
      Math.PI * 2,
      0,
      characterId === 'bahlil' ? Math.PI * 0.42 : Math.PI * 0.54
    ),
    hairMat
  );
  hairCap.scale.set(1.05, 1.02, 1.01);
  hairCap.position.set(0, characterId === 'bahlil' ? 0.23 : 0.22, 0.022);
  headPivot.add(hairCap);

  if (isFemale) {
    const bun = new THREE.Mesh(
      new THREE.SphereGeometry(characterId === 'megawati' ? 0.12 : 0.105, 18, 14),
      hairMat
    );
    bun.position.set(0, 0.21, 0.21);
    headPivot.add(bun);
  }

  if (hasPeci) {
    const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.215, 0.155, 28), peciMat);
    peci.scale.set(0.96, 1, 1.06);
    peci.position.set(0, 0.395, 0.01);
    headPivot.add(peci);
  }

  // --- LENGAN KARTUN NATURAL + JARI JELAS ---
  const makeHandWithFingers = () => {
    const handGroup = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), skinMat);
    palm.scale.set(1.0, 1.15, 0.72);
    palm.position.y = -0.032;
    handGroup.add(palm);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.032, 4, 8), skinMat);
      finger.position.set(-0.024 + f * 0.016, -0.078, 0);
      handGroup.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.025, 4, 8), skinMat);
    thumb.position.set(0.042, -0.038, -0.012);
    thumb.rotation.z = -0.5;
    handGroup.add(thumb);
    return handGroup;
  };

  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.265, 0.41, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.16, 8, 14), suitMat);
    upperArm.position.y = -0.11;
    upperArm.castShadow = true;
    armPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.22, 0);
    armPivot.add(elbowPivot);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.15, 8, 14), suitMat);
    forearm.position.y = -0.1;
    forearm.castShadow = true;
    elbowPivot.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), shirtMat);
    cuff.position.y = -0.195;
    elbowPivot.add(cuff);

    const hand = makeHandWithFingers();
    hand.position.y = -0.21;
    elbowPivot.add(hand);

    upperBodyPivot.add(armPivot);
    return { armPivot, elbowPivot };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // --- KAKI KARTUN PROPORSIONAL + SEPATU DETAIL ---
  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.115, 0.56, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.2, 8, 14), pantsMat);
    thigh.position.y = -0.14;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.28, 0);
    legPivot.add(kneePivot);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.19, 8, 14), pantsMat);
    calf.position.y = -0.13;
    calf.castShadow = true;
    kneePivot.add(calf);

    const shoeBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.11, 8, 14), shoeMat);
    shoeBody.rotation.x = Math.PI / 2;
    shoeBody.position.set(0, -0.27, -0.04);
    shoeBody.castShadow = true;
    kneePivot.add(shoeBody);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.028, 14), soleMat);
    sole.scale.set(1, 1, 1.5);
    sole.position.set(0, -0.31, -0.04);
    kneePivot.add(sole);

    bodyPivot.add(legPivot);
    return { legPivot, kneePivot };
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Aura power-up
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 22, 18),
    new THREE.MeshBasicMaterial({
      color: '#22D3EE',
      transparent: true,
      opacity: 0.24,
      wireframe: true,
    })
  );
  shieldMesh.position.y = 0.92;
  shieldMesh.visible = false;
  root.add(shieldMesh);

  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.04, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#F472B6', transparent: true, opacity: 0.85 })
  );
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.position.y = 0.2;
  magnetRing.visible = false;
  root.add(magnetRing);

  const pickupRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.05, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#FBBF24', transparent: true, opacity: 0.9 })
  );
  pickupRing.rotation.x = Math.PI / 2;
  pickupRing.position.y = 0.96;
  pickupRing.visible = false;
  root.add(pickupRing);

  const dispose = () => {
    fabricTex.dispose();
    batikTex?.dispose();
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  };

  return {
    root,
    bodyPivot,
    upperBodyPivot,
    headPivot,
    leftEyeGroup,
    rightEyeGroup,
    leftBrow,
    rightBrow,
    mouthMesh,
    leftArmPivot: leftArm.armPivot,
    rightArmPivot: rightArm.armPivot,
    leftElbowPivot: leftArm.elbowPivot,
    rightElbowPivot: rightArm.elbowPivot,
    leftLegPivot: leftLeg.legPivot,
    rightLegPivot: rightLeg.legPivot,
    leftKneePivot: leftLeg.kneePivot,
    rightKneePivot: rightLeg.kneePivot,
    shieldMesh,
    magnetRing,
    pickupRing,
    dispose,
  };
}

function damp(current: number, target: number, factor = 0.22): number {
  return current + (target - current) * factor;
}

/**
 * Animasi kartun 3D super luwes ala Upin & Ipin:
 * transisi halus (interpolasi sendi), squash & stretch, anticipation, follow-through,
 * serta ekspresi wajah hidup (kedip alami, senyum, terkejut, senang).
 */
export function animateCharacterRig(
  rig: CharacterRig,
  state: CharacterAnimationState,
  timeSec: number,
  speedFactor: number,
  laneTilt: number
): void {
  const {
    bodyPivot,
    upperBodyPivot,
    headPivot,
    leftEyeGroup,
    rightEyeGroup,
    leftBrow,
    rightBrow,
    mouthMesh,
    leftArmPivot,
    rightArmPivot,
    leftElbowPivot,
    rightElbowPivot,
    leftLegPivot,
    rightLegPivot,
    leftKneePivot,
    rightKneePivot,
  } = rig;

  // Kedipan mata alami setiap ~3.2 detik
  const blinkCycle = timeSec % 3.2;
  const blinkScaleY =
    blinkCycle > 3.05 ? Math.max(0.08, Math.abs(Math.sin((blinkCycle - 3.05) * 20))) : 1;
  leftEyeGroup.scale.y = blinkScaleY;
  rightEyeGroup.scale.y = blinkScaleY;

  let targetBodyY = 0;
  let targetBodyRx = 0;
  let targetBodyRy = 0;
  let targetBodyRz = laneTilt * 0.22;
  let targetScaleX = 1;
  let targetScaleY = 1;
  let targetUpperRy = 0;
  let targetUpperRx = 0;
  let targetHeadRx = 0;
  let targetHeadRy = -laneTilt * 0.18;
  let targetLArmRx = 0;
  let targetRArmRx = 0;
  let targetLArmRz = 0.08;
  let targetRArmRz = -0.08;
  let targetLElbowRx = 0.2;
  let targetRElbowRx = 0.2;
  let targetLLegRx = 0;
  let targetRLegRx = 0;
  let targetLKneeRx = 0;
  let targetRKneeRx = 0;

  if (state === 'idle') {
    const breath = Math.sin(timeSec * 2.4);
    targetBodyY = breath * 0.015;
    targetHeadRx = breath * 0.03;
    targetLArmRx = breath * 0.04;
    targetRArmRx = -breath * 0.04;
    // Senyum cerah & alis santai
    mouthMesh.rotation.x = Math.PI;
    mouthMesh.scale.set(1, 1, 1);
    leftBrow.rotation.z = Math.PI / 2;
    rightBrow.rotation.z = Math.PI / 2;
  } else if (state === 'run') {
    const stride = timeSec * (10 + speedFactor * 3.0);
    const swing = Math.sin(stride);
    const bounce = Math.abs(Math.cos(stride));

    targetLLegRx = swing * 0.88;
    targetRLegRx = -swing * 0.88;
    targetLKneeRx = Math.max(0.1, -swing * 1.0);
    targetRKneeRx = Math.max(0.1, swing * 1.0);

    targetLArmRx = -swing * 0.8;
    targetRArmRx = swing * 0.8;
    targetLArmRz = 0.14;
    targetRArmRz = -0.14;
    targetLElbowRx = 1.05;
    targetRElbowRx = 1.05;

    targetUpperRy = swing * 0.16;
    targetUpperRx = -0.13;
    targetHeadRy = -swing * 0.1 - laneTilt * 0.22;
    targetHeadRx = 0.1 + bounce * 0.04;
    targetBodyY = bounce * 0.09;
    // Squash & stretch ringan saat melangkah
    targetScaleY = 0.96 + bounce * 0.06;
    targetScaleX = 1.02 - bounce * 0.03;

    // Ekspresi fokus bersemangat
    mouthMesh.rotation.x = Math.PI;
    mouthMesh.scale.set(0.95, 0.9, 1);
    leftBrow.rotation.z = Math.PI / 2 - 0.12;
    rightBrow.rotation.z = Math.PI / 2 + 0.12;
  } else if (state === 'jump') {
    targetUpperRx = -0.1;
    targetLArmRx = -1.75;
    targetRArmRx = -1.75;
    targetLArmRz = 0.3;
    targetRArmRz = -0.3;
    targetLElbowRx = 0.6;
    targetRElbowRx = 0.6;
    targetLLegRx = 0.6;
    targetRLegRx = -0.35;
    targetLKneeRx = 1.0;
    targetRKneeRx = 0.55;
    targetScaleY = 1.07;
    targetScaleX = 0.95;

    mouthMesh.rotation.x = Math.PI;
    mouthMesh.scale.set(1.1, 1.2, 1);
  } else if (state === 'slide') {
    targetBodyY = -0.34;
    targetBodyRx = 0.95;
    targetHeadRx = -0.6;
    targetLArmRx = 0.65;
    targetRArmRx = 0.65;
    targetLElbowRx = 0.75;
    targetRElbowRx = 0.75;
    targetLLegRx = -1.05;
    targetRLegRx = -0.82;
    targetLKneeRx = 0.35;
    targetRKneeRx = 0.8;
    targetScaleY = 0.92;
    targetScaleX = 1.06;
  } else if (state === 'hit') {
    targetBodyRx = 0.28;
    targetBodyRy = Math.sin(timeSec * 24) * 0.42;
    targetLArmRx = -1.1;
    targetRArmRx = -1.1;
    targetLLegRx = -0.25;
    targetRLegRx = 0.25;
    // Ekspresi terkejut / kecewa
    mouthMesh.rotation.x = 0;
    mouthMesh.scale.set(0.9, 1.3, 1);
    leftBrow.rotation.z = Math.PI / 2 + 0.22;
    rightBrow.rotation.z = Math.PI / 2 - 0.22;
  } else if (state === 'pickup') {
    targetBodyY = 0.14;
    targetBodyRy = Math.sin(timeSec * 14) * 0.35;
    targetRArmRx = -2.25;
    targetLArmRx = 0.35;
    targetScaleY = 1.06;
    // Ekspresi senang saat dapat koin/hadiah
    mouthMesh.rotation.x = Math.PI;
    mouthMesh.scale.set(1.25, 1.3, 1);
  } else if (state === 'victory') {
    const hop = Math.abs(Math.sin(timeSec * 5.8));
    targetBodyY = hop * 0.28;
    targetBodyRy = Math.sin(timeSec * 2.2) * 0.28;
    targetLArmRx = -2.4 + Math.sin(timeSec * 8) * 0.25;
    targetRArmRx = -2.4 - Math.sin(timeSec * 8) * 0.25;
    targetLArmRz = 0.32;
    targetRArmRz = -0.32;
    targetScaleY = 0.96 + hop * 0.08;
    mouthMesh.rotation.x = Math.PI;
    mouthMesh.scale.set(1.25, 1.35, 1);
  } else if (state === 'defeat') {
    targetBodyY = -0.3;
    targetBodyRx = 0.38;
    targetHeadRx = 0.38;
    targetLArmRx = 0.25;
    targetRArmRx = 0.25;
    targetLLegRx = -0.8;
    targetRLegRx = -0.8;
    targetLKneeRx = 0.95;
    targetRKneeRx = 0.95;
    mouthMesh.rotation.x = 0;
    mouthMesh.scale.set(1, 1, 1);
    leftBrow.rotation.z = Math.PI / 2 + 0.24;
    rightBrow.rotation.z = Math.PI / 2 - 0.24;
  }

  // Transisi antaranimasi yang halus (tidak patah-patah)
  const k = 0.24;
  bodyPivot.position.y = damp(bodyPivot.position.y, targetBodyY, k);
  bodyPivot.rotation.x = damp(bodyPivot.rotation.x, targetBodyRx, k);
  bodyPivot.rotation.y = damp(bodyPivot.rotation.y, targetBodyRy, k);
  bodyPivot.rotation.z = damp(bodyPivot.rotation.z, targetBodyRz, k);
  bodyPivot.scale.x = damp(bodyPivot.scale.x, targetScaleX, k);
  bodyPivot.scale.y = damp(bodyPivot.scale.y, targetScaleY, k);
  bodyPivot.scale.z = damp(bodyPivot.scale.z, targetScaleX, k);

  upperBodyPivot.rotation.y = damp(upperBodyPivot.rotation.y, targetUpperRy, k);
  upperBodyPivot.rotation.x = damp(upperBodyPivot.rotation.x, targetUpperRx, k);
  headPivot.rotation.x = damp(headPivot.rotation.x, targetHeadRx, k);
  headPivot.rotation.y = damp(headPivot.rotation.y, targetHeadRy, k);

  leftArmPivot.rotation.x = damp(leftArmPivot.rotation.x, targetLArmRx, k);
  rightArmPivot.rotation.x = damp(rightArmPivot.rotation.x, targetRArmRx, k);
  leftArmPivot.rotation.z = damp(leftArmPivot.rotation.z, targetLArmRz, k);
  rightArmPivot.rotation.z = damp(rightArmPivot.rotation.z, targetRArmRz, k);
  leftElbowPivot.rotation.x = damp(leftElbowPivot.rotation.x, targetLElbowRx, k);
  rightElbowPivot.rotation.x = damp(rightElbowPivot.rotation.x, targetRElbowRx, k);

  leftLegPivot.rotation.x = damp(leftLegPivot.rotation.x, targetLLegRx, k);
  rightLegPivot.rotation.x = damp(rightLegPivot.rotation.x, targetRLegRx, k);
  leftKneePivot.rotation.x = damp(leftKneePivot.rotation.x, targetLKneeRx, k);
  rightKneePivot.rotation.x = damp(rightKneePivot.rotation.x, targetRKneeRx, k);
}
