import * as THREE from 'three';
import { GameAudioEngine } from './audio';
import {
  animateCharacterRig,
  buildCharacterRig,
  CharacterAnimationState,
  CharacterRig,
} from './characters';
import { getLevelConfig, LevelConfig, ObstaclePatternKind } from './levelConfigs';
import { getWorldQuestions } from './mathQuestions';
import {
  createMathSignTexture,
  createRoadTexture,
  createWaterFlowTexture,
  createWoodBridgeTexture,
} from './textures';
import {
  ActivePowerUpState,
  AnsweredMathRecord,
  CharacterId,
  MathRunnerQuestion,
  PowerUpType,
  RainyAreaId,
  RunnerHudState,
  RunnerSessionResult,
  ScoreBreakdown,
  WorldId,
} from './types';
import { getRainyAreaAtProgress, WORLD_MAP } from './worlds';

const LANE_X = [-2.4, 0, 2.4] as const;
const SEGMENT_LENGTH = 20;
const SEGMENT_COUNT = 10;
const GRAVITY = -35;
const BASE_JUMP_VELOCITY = 12.8;
const BOOST_JUMP_VELOCITY = 16.4;
const SLIDE_DURATION = 0.65;

interface TrackSegment {
  group: THREE.Group;
  roadMesh: THREE.Mesh;
  bridgeMesh: THREE.Mesh;
  sideWaterL: THREE.Mesh;
  sideWaterR: THREE.Mesh;
  swayTrees: THREE.Object3D[];
  puddles: THREE.Mesh[];
  z: number;
}

interface ObstacleEntity {
  group: THREE.Group;
  lane: 0 | 1 | 2;
  kind: 'low' | 'high' | 'tall' | 'moving' | 'falling';
  z: number;
  y: number;
  vy: number;
  speedOffset: number;
  hit: boolean;
  warningMesh?: THREE.Mesh;
  fallingStarted?: boolean;
}

interface CoinEntity {
  mesh: THREE.Mesh;
  lane: 0 | 1 | 2;
  z: number;
  y: number;
  collected: boolean;
  magnetized: boolean;
}

interface PowerUpEntity {
  group: THREE.Group;
  type: PowerUpType;
  lane: 0 | 1 | 2;
  z: number;
  y: number;
  collected: boolean;
}

interface MathGateEntity {
  group: THREE.Group;
  question: MathRunnerQuestion;
  z: number;
  resolved: boolean;
  spawnTime: number;
  textures: THREE.Texture[];
}

interface ParticleBurst {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
}

export interface RunnerEngineCallbacks {
  onHudUpdate: (hud: RunnerHudState) => void;
  onSessionEnd: (result: RunnerSessionResult) => void;
  onWebGLError?: (message: string) => void;
}

/**
 * Engine 3D Three.js utama untuk game Endless Runner Adventure DOLAN.
 */
export class RunnerEngine {
  private container: HTMLElement;
  private callbacks: RunnerEngineCallbacks;
  private audio: GameAudioEngine;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private ambientLight: THREE.AmbientLight;
  private dirLight: THREE.DirectionalLight;
  private accentLight: THREE.PointLight;

  private worldId: WorldId;
  private level: number;
  private characterId: CharacterId;
  private levelConfig: LevelConfig;

  private characterRig: CharacterRig;
  private roadTex: THREE.CanvasTexture;
  private bridgeTex: THREE.CanvasTexture;
  private waterTex: THREE.CanvasTexture;
  private roadMat: THREE.MeshStandardMaterial;
  private bridgeMat: THREE.MeshStandardMaterial;
  private waterMat: THREE.MeshBasicMaterial;

  private segments: TrackSegment[] = [];
  private obstacles: ObstacleEntity[] = [];
  private coins: CoinEntity[] = [];
  private powerUps: PowerUpEntity[] = [];
  private mathGates: MathGateEntity[] = [];
  private bursts: ParticleBurst[] = [];

  // Elemen lingkungan spesial
  private rainPoints: THREE.Points | null = null;
  private snowPoints: THREE.Points | null = null;
  private emberPoints: THREE.Points | null = null;
  private waterfallGroup: THREE.Group | null = null;
  private waterfallMat: THREE.MeshBasicMaterial | null = null;
  private bossGroup: THREE.Group | null = null;
  private lightningTimer = 7;
  private lightningFlash = 0;

  // State fisik karakter & sesi
  private status: RunnerHudState['status'] = 'ready';
  private targetLane: 0 | 1 | 2 = 1;
  private playerX = 0;
  private playerY = 0;
  private playerVy = 0;
  private slideTimer = 0;
  private invulnTimer = 0;
  private hitAnimTimer = 0;
  private pickupAnimTimer = 0;
  private cameraShake = 0;
  private footstepTimer = 0;

  // State permainan & skor akurat
  private distanceMeters = 0;
  private coinsCollected = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private mathCorrect = 0;
  private mathWrong = 0;
  private missionCompleted = false;
  private answeredQuestions: AnsweredMathRecord[] = [];
  private elapsedSec = 0;
  private totalTime = 0;
  private endDelayTimer = 0;
  private pendingOutcome: 'gameover' | 'victory' | null = null;

  // Power-up timer
  private powerTimers: Record<PowerUpType, number> = {
    magnet: 0,
    shield: 0,
    'double-coin': 0,
    'speed-boost': 0,
    'jump-boost': 0,
  };
  private readonly powerDurations: Record<PowerUpType, number> = {
    magnet: 8,
    shield: 14,
    'double-coin': 10,
    'speed-boost': 5,
    'jump-boost': 10,
  };

  // Spawner state
  private nextObstacleZ = -34;
  private nextCoinZ = -18;
  private nextPowerUpZ = -75;
  private questionPool: MathRunnerQuestion[] = [];
  private nextQuestionIndex = 0;
  private nextMathGateDist = 85;
  private mathGateInterval = 110;
  private currentRainyArea: RainyAreaId = 'foothills';

  // Notifikasi dalam game
  private bannerCounter = 0;
  private feedbackBanner: RunnerHudState['feedbackBanner'] = null;
  private feedbackTimer = 0;
  private mathFeedback: RunnerHudState['mathFeedback'] = null;
  private mathFeedbackTimer = 0;
  private transitionBanner: RunnerHudState['transitionBanner'] = null;
  private transitionTimer = 0;

  // Loop
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private hudSyncAccumulator = 0;
  private disposed = false;

  constructor(
    container: HTMLElement,
    options: {
      worldId: WorldId;
      level: number;
      characterId: CharacterId;
      audio: GameAudioEngine;
    },
    callbacks: RunnerEngineCallbacks
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.audio = options.audio;
    this.worldId = options.worldId;
    this.level = options.level;
    this.characterId = options.characterId;
    this.levelConfig = getLevelConfig(this.worldId, this.level);

    // Scene & Fog
    const worldDef = WORLD_MAP[this.worldId];
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(worldDef.skyTop);
    this.scene.fog = new THREE.FogExp2(
      worldDef.fogColor,
      this.worldId === 'rainy-mountain' ? 0.015 : 0.011
    );

    // Camera third-person di belakang karakter
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 480);
    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 220);
    this.camera.position.set(0, 3.35, 5.85);
    this.camera.lookAt(0, 1.35, -10);

    // Lights
    this.ambientLight = new THREE.AmbientLight('#FFFFFF', 0.85);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight('#FFFBEB', 1.35);
    this.dirLight.position.set(12, 22, 10);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.dirLight);

    this.accentLight = new THREE.PointLight(worldDef.accentColor, 1.4, 38);
    this.accentLight.position.set(0, 5, -14);
    this.scene.add(this.accentLight);

    // Tekstur & Material dunia
    this.roadTex = createRoadTexture(this.worldId);
    this.bridgeTex = createWoodBridgeTexture();
    this.waterTex = createWaterFlowTexture(this.worldId === 'lava-kingdom');

    this.roadMat = new THREE.MeshStandardMaterial({
      map: this.roadTex,
      roughness: this.worldId === 'rainy-mountain' || this.worldId === 'frozen-kingdom' ? 0.18 : 0.78,
      metalness: this.worldId === 'rainy-mountain' ? 0.28 : 0.06,
    });
    this.bridgeMat = new THREE.MeshStandardMaterial({
      map: this.worldId === 'frozen-kingdom' ? this.roadTex : this.bridgeTex,
      color: this.worldId === 'frozen-kingdom' ? '#BAE6FD' : '#FFFFFF',
      roughness: this.worldId === 'frozen-kingdom' ? 0.08 : 0.75,
      metalness: this.worldId === 'frozen-kingdom' ? 0.35 : 0.05,
    });
    this.waterMat = new THREE.MeshBasicMaterial({
      map: this.waterTex,
      transparent: true,
      opacity: this.worldId === 'lava-kingdom' ? 0.95 : 0.82,
    });

    // Bangun karakter
    this.characterRig = buildCharacterRig(this.characterId);
    this.scene.add(this.characterRig.root);

    // Bangun lintasan, latar dunia, cuaca, dan boss level 5
    this.buildSkyHorizon();
    this.buildTrackSegments();
    this.buildWeatherParticles();
    if (this.levelConfig.isBossLevel) {
      this.buildBossGuardian();
    }

    // Setup Renderer
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(this.renderer.domElement);
    } catch {
      this.callbacks.onWebGLError?.(
        'Perangkat atau browser ini belum mendukung WebGL 3D secara penuh.'
      );
    }

    this.resetRunState();
    this.emitHud();
    this.startLoop();
  }

  public resize(): void {
    if (!this.renderer || this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 480);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public start(): void {
    if (this.disposed) return;
    this.audio.unlock();
    this.audio.startWorldAudio(this.worldId);
    this.status = 'playing';
    this.showTransitionBanner(
      WORLD_MAP[this.worldId].name,
      this.worldId === 'rainy-mountain'
        ? `Area 1: ${getRainyAreaAtProgress(0).name}`
        : `Level ${this.level} · ${this.levelConfig.title}`
    );
    this.emitHud();
  }

  public pause(): void {
    if (this.status !== 'playing') return;
    this.status = 'paused';
    this.emitHud();
  }

  public resume(): void {
    if (this.status !== 'paused') return;
    this.audio.unlock();
    this.status = 'playing';
    this.lastFrameMs = performance.now();
    this.emitHud();
  }

  /**
   * Reset total seluruh state permainan tanpa sisa sesi sebelumnya (sesuai Bagian 11).
   */
  public resetRun(): void {
    this.resetRunState();
    this.start();
  }

  private resetRunState(): void {
    // Hapus objek dinamis lama
    for (const o of this.obstacles) this.scene.remove(o.group);
    for (const c of this.coins) this.scene.remove(c.mesh);
    for (const p of this.powerUps) this.scene.remove(p.group);
    for (const g of this.mathGates) {
      g.textures.forEach((t) => t.dispose());
      this.scene.remove(g.group);
    }
    for (const b of this.bursts) {
      b.points.geometry.dispose();
      (b.points.material as THREE.Material).dispose();
      this.scene.remove(b.points);
    }

    this.obstacles = [];
    this.coins = [];
    this.powerUps = [];
    this.mathGates = [];
    this.bursts = [];

    // Reset fisika & statistik sesi
    this.status = 'ready';
    this.targetLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVy = 0;
    this.slideTimer = 0;
    this.invulnTimer = 0;
    this.hitAnimTimer = 0;
    this.pickupAnimTimer = 0;
    this.cameraShake = 0;
    this.footstepTimer = 0;

    this.distanceMeters = 0;
    this.coinsCollected = 0;
    this.lives = this.maxLives;
    this.mathCorrect = 0;
    this.mathWrong = 0;
    this.missionCompleted = false;
    this.answeredQuestions = [];
    this.elapsedSec = 0;
    this.endDelayTimer = 0;
    this.pendingOutcome = null;

    this.powerTimers = {
      magnet: 0,
      shield: 0,
      'double-coin': 0,
      'speed-boost': 0,
      'jump-boost': 0,
    };

    this.questionPool = getWorldQuestions(this.worldId, this.level);
    this.nextQuestionIndex = 0;
    this.mathGateInterval = Math.max(
      85,
      Math.floor(this.levelConfig.targetDistance / (this.levelConfig.missionTarget + 1.25))
    );
    this.nextMathGateDist = Math.min(82, this.mathGateInterval);
    this.currentRainyArea = 'foothills';

    this.nextObstacleZ = -34;
    this.nextCoinZ = -18;
    this.nextPowerUpZ = -70;
    this.feedbackBanner = null;
    this.mathFeedback = null;
    this.mathFeedbackTimer = 0;
    this.transitionBanner = null;

    // Reset posisi segmen lintasan
    this.segments.forEach((seg, idx) => {
      seg.z = SEGMENT_LENGTH - idx * SEGMENT_LENGTH;
      seg.group.position.z = seg.z;
    });

    this.characterRig.root.position.set(0, 0, 0);
    this.characterRig.root.visible = true;
    this.characterRig.shieldMesh.visible = false;
    this.characterRig.magnetRing.visible = false;
    this.characterRig.pickupRing.visible = false;

    if (this.bossGroup) {
      this.bossGroup.visible = true;
    }

    // Spawn awal koin & rintangan
    this.populateAhead();
    this.emitHud();
  }

  public moveLeft(): void {
    if (this.status !== 'playing' || this.pendingOutcome) return;
    if (this.targetLane > 0) {
      this.targetLane = (this.targetLane - 1) as 0 | 1 | 2;
    }
  }

  public moveRight(): void {
    if (this.status !== 'playing' || this.pendingOutcome) return;
    if (this.targetLane < 2) {
      this.targetLane = (this.targetLane + 1) as 0 | 1 | 2;
    }
  }

  public jump(): void {
    if (this.status !== 'playing' || this.pendingOutcome) return;
    if (this.playerY <= 0.06) {
      this.slideTimer = 0;
      const boost = this.powerTimers['jump-boost'] > 0;
      this.playerVy = boost ? BOOST_JUMP_VELOCITY : BASE_JUMP_VELOCITY;
      this.audio.playJump();
    }
  }

  public slide(): void {
    if (this.status !== 'playing' || this.pendingOutcome) return;
    if (this.playerY > 0.15) {
      // Fast-fall langsung mendarat untuk sliding
      this.playerVy = Math.min(this.playerVy, -26);
    }
    this.slideTimer = SLIDE_DURATION;
    this.audio.playSlide();
  }

  private buildSkyHorizon(): void {
    const worldDef = WORLD_MAP[this.worldId];
    // Latar gunung / siluet di kejauhan
    const horizonGroup = new THREE.Group();
    const peakColor =
      this.worldId === 'ancient-canyon'
        ? '#B45309'
        : this.worldId === 'frozen-kingdom'
        ? '#7DD3FC'
        : this.worldId === 'enchanted-forest'
        ? '#065F46'
        : this.worldId === 'lava-kingdom'
        ? '#450A0A'
        : '#334155';

    const peakMat = new THREE.MeshStandardMaterial({ color: peakColor, roughness: 0.9 });
    for (let i = -4; i <= 4; i++) {
      const h = 24 + ((Math.abs(i) * 7) % 18);
      const peak = new THREE.Mesh(new THREE.ConeGeometry(16, h, 5), peakMat);
      peak.position.set(i * 19, h / 2 - 4, -140 - (Math.abs(i) % 2) * 14);
      horizonGroup.add(peak);
    }

    // Air terjun megah di area pegunungan hujan
    if (this.worldId === 'rainy-mountain') {
      const wfGroup = new THREE.Group();
      const cliff = new THREE.Mesh(
        new THREE.BoxGeometry(28, 36, 12),
        new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.95 })
      );
      cliff.position.set(16, 16, -98);
      wfGroup.add(cliff);

      this.waterfallMat = new THREE.MeshBasicMaterial({
        map: createWaterFlowTexture(false),
        color: '#E0F2FE',
        transparent: true,
        opacity: 0.85,
      });
      const waterSheet = new THREE.Mesh(new THREE.PlaneGeometry(10, 34), this.waterfallMat);
      waterSheet.position.set(14, 15, -91.5);
      wfGroup.add(waterSheet);

      // Kabut puncak gunung
      const mistMat = new THREE.MeshBasicMaterial({
        color: '#CBD5E1',
        transparent: true,
        opacity: 0.28,
      });
      const mist = new THREE.Mesh(new THREE.SphereGeometry(12, 12, 10), mistMat);
      mist.scale.set(2.5, 0.65, 1.2);
      mist.position.set(0, 26, -125);
      wfGroup.add(mist);

      this.waterfallGroup = wfGroup;
      this.scene.add(wfGroup);
    } else {
      // Matahari / Bulan bercahaya
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(9, 16, 16),
        new THREE.MeshBasicMaterial({ color: worldDef.skyBottom })
      );
      orb.position.set(0, 26, -155);
      horizonGroup.add(orb);
    }

    this.scene.add(horizonGroup);
  }

  private buildTrackSegments(): void {
    const cliffMat = new THREE.MeshStandardMaterial({
      color:
        this.worldId === 'ancient-canyon'
          ? '#B45309'
          : this.worldId === 'frozen-kingdom'
          ? '#93C5FD'
          : this.worldId === 'enchanted-forest'
          ? '#14532D'
          : this.worldId === 'lava-kingdom'
          ? '#292524'
          : '#334155',
      roughness: 0.9,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color:
        this.worldId === 'frozen-kingdom'
          ? '#E0F2FE'
          : this.worldId === 'enchanted-forest'
          ? '#10B981'
          : '#15803D',
      roughness: 0.75,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5C3A21', roughness: 0.85 });
    const puddleMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      roughness: 0.05,
      metalness: 0.65,
      transparent: true,
      opacity: 0.52,
    });

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const group = new THREE.Group();
      const z = SEGMENT_LENGTH - i * SEGMENT_LENGTH;
      group.position.z = z;

      // Jalan utama
      const roadMesh = new THREE.Mesh(
        new THREE.BoxGeometry(8.2, 0.6, SEGMENT_LENGTH),
        this.roadMat
      );
      roadMesh.position.y = -0.3;
      roadMesh.receiveShadow = true;
      group.add(roadMesh);

      // Jembatan kayu / gantung (ditampilkan pada area/dunia jembatan)
      const bridgeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 0.5, SEGMENT_LENGTH),
        this.bridgeMat
      );
      bridgeMesh.position.y = -0.24;
      bridgeMesh.receiveShadow = true;
      bridgeMesh.visible = false;
      group.add(bridgeMesh);

      // Tali & tiang jembatan gantung
      for (const side of [-3.9, 3.9]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.28), trunkMat);
        post.position.set(side, 0.9, 0);
        bridgeMesh.add(post);
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.12, SEGMENT_LENGTH),
          trunkMat
        );
        rail.position.set(side, 1.5, 0);
        bridgeMesh.add(rail);
      }

      // Sungai / lava / jurang di sisi kanan & kiri
      const sideWaterL = new THREE.Mesh(
        new THREE.PlaneGeometry(18, SEGMENT_LENGTH),
        this.waterMat
      );
      sideWaterL.rotation.x = -Math.PI / 2;
      sideWaterL.position.set(-13, -1.8, 0);
      group.add(sideWaterL);

      const sideWaterR = new THREE.Mesh(
        new THREE.PlaneGeometry(18, SEGMENT_LENGTH),
        this.waterMat
      );
      sideWaterR.rotation.x = -Math.PI / 2;
      sideWaterR.position.set(13, -1.8, 0);
      group.add(sideWaterR);

      const swayTrees: THREE.Object3D[] = [];
      const puddles: THREE.Mesh[] = [];

      // Dekorasi kiri & kanan lintasan sesuai dunia
      for (const side of [-1, 1]) {
        const xBase = side * (6.8 + (i % 2) * 1.4);

        if (this.worldId === 'ancient-canyon') {
          const rock = new THREE.Mesh(
            new THREE.BoxGeometry(4.2, 6 + (i % 3) * 2.5, 6),
            cliffMat
          );
          rock.position.set(xBase + side * 2, 2.5, -4);
          group.add(rock);
          if (i % 2 === 0) {
            const pillar = new THREE.Mesh(
              new THREE.CylinderGeometry(0.55, 0.7, 5, 8),
              new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: 0.8 })
            );
            pillar.position.set(side * 5.1, 2.2, 4);
            group.add(pillar);
          }
        } else if (this.worldId === 'frozen-kingdom') {
          const spire = new THREE.Mesh(new THREE.ConeGeometry(2.8, 9 + (i % 3) * 2, 5), cliffMat);
          spire.position.set(xBase + side * 2, 3.8, -3);
          group.add(spire);
          const tree = this.createPineTree(trunkMat, foliageMat);
          tree.position.set(side * 5.4, 0, 5);
          group.add(tree);
          swayTrees.push(tree);
        } else if (this.worldId === 'enchanted-forest') {
          const tree = this.createPineTree(trunkMat, foliageMat);
          tree.scale.setScalar(1.35);
          tree.position.set(side * 5.8, 0, -5);
          group.add(tree);
          swayTrees.push(tree);

          const mushroomCap = new THREE.Mesh(
            new THREE.ConeGeometry(1.1, 0.8, 12),
            new THREE.MeshStandardMaterial({
              color: i % 2 === 0 ? '#22D3EE' : '#F472B6',
              emissive: i % 2 === 0 ? '#0891B2' : '#BE185D',
              emissiveIntensity: 0.4,
            })
          );
          const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.35, 1.4, 8),
            new THREE.MeshStandardMaterial({ color: '#FEF3C7' })
          );
          stem.position.set(side * 4.8, 0.7, 5);
          mushroomCap.position.set(side * 4.8, 1.6, 5);
          group.add(stem, mushroomCap);
        } else if (this.worldId === 'lava-kingdom') {
          const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 10, 6), cliffMat);
          spire.position.set(xBase + side * 2, 4.2, -2);
          group.add(spire);
          const glowRock = new THREE.Mesh(
            new THREE.DodecahedronGeometry(1.0),
            new THREE.MeshStandardMaterial({
              color: '#F97316',
              emissive: '#EA580C',
              emissiveIntensity: 0.85,
            })
          );
          glowRock.position.set(side * 5.0, 0.6, 5);
          group.add(glowRock);
        } else {
          // Rainy Mountain: tebing tinggi + pohon pinus bergoyang
          const cliff = new THREE.Mesh(
            new THREE.BoxGeometry(5.5, 14 + (i % 3) * 3, 14),
            cliffMat
          );
          cliff.position.set(side * 9.5, 5, 0);
          group.add(cliff);

          for (const zOff of [-6, 4]) {
            const pine = this.createPineTree(trunkMat, foliageMat);
            pine.scale.setScalar(1.15);
            pine.position.set(side * 5.2, 0, zOff);
            group.add(pine);
            swayTrees.push(pine);
          }
        }
      }

      // Genangan air reflektif pada jalan basah di Rainy Mountain
      if (this.worldId === 'rainy-mountain') {
        for (let p = 0; p < 2; p++) {
          const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.05, 14), puddleMat);
          puddle.rotation.x = -Math.PI / 2;
          const laneIdx = (i + p * 2) % 3;
          puddle.position.set(LANE_X[laneIdx], 0.025, -4 + p * 9);
          group.add(puddle);
          puddles.push(puddle);
        }
      }

      this.scene.add(group);
      this.segments.push({
        group,
        roadMesh,
        bridgeMesh,
        sideWaterL,
        sideWaterR,
        swayTrees,
        puddles,
        z,
      });
    }
  }

  private createPineTree(
    trunkMat: THREE.Material,
    foliageMat: THREE.Material
  ): THREE.Group {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.8, 7), trunkMat);
    trunk.position.y = 0.9;
    tree.add(trunk);

    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.2, 7), foliageMat);
    c1.position.y = 2.4;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 7), foliageMat);
    c2.position.y = 3.5;
    tree.add(c1, c2);
    return tree;
  }

  private buildWeatherParticles(): void {
    if (this.worldId === 'rainy-mountain') {
      const count = 480;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 26;
        pos[i * 3 + 1] = Math.random() * 18;
        pos[i * 3 + 2] = -Math.random() * 65 + 8;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: '#BAE6FD',
        size: 0.16,
        transparent: true,
        opacity: 0.72,
      });
      this.rainPoints = new THREE.Points(geo, mat);
      this.scene.add(this.rainPoints);
    } else if (this.worldId === 'frozen-kingdom') {
      const count = 260;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 26;
        pos[i * 3 + 1] = Math.random() * 16;
        pos[i * 3 + 2] = -Math.random() * 60 + 8;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.snowPoints = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color: '#FFFFFF', size: 0.18, transparent: true, opacity: 0.8 })
      );
      this.scene.add(this.snowPoints);
    } else if (this.worldId === 'lava-kingdom' || this.worldId === 'enchanted-forest') {
      const count = 180;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 22;
        pos[i * 3 + 1] = Math.random() * 10;
        pos[i * 3 + 2] = -Math.random() * 60 + 6;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.emberPoints = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          color: this.worldId === 'lava-kingdom' ? '#FB923C' : '#6EE7B7',
          size: 0.2,
          transparent: true,
          opacity: 0.85,
        })
      );
      this.scene.add(this.emberPoints);
    }
  }

  private buildBossGuardian(): void {
    const g = new THREE.Group();
    const color = WORLD_MAP[this.worldId].accentColor;
    const body = new THREE.Mesh(
      new THREE.DodecahedronGeometry(3.2, 0),
      new THREE.MeshStandardMaterial({
        color: '#1E293B',
        emissive: color,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      })
    );
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.5, 0),
      new THREE.MeshBasicMaterial({ color })
    );
    core.position.z = 2.6;
    g.add(body, core);
    g.position.set(0, 6.5, -58);
    this.bossGroup = g;
    this.scene.add(g);
  }

  private spawnBurst(x: number, y: number, z: number, color: string, count = 20): void {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      velocities[i * 3] = (Math.random() - 0.5) * 7;
      velocities[i * 3 + 1] = Math.random() * 6 + 1.5;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size: 0.24,
      transparent: true,
      opacity: 1,
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.bursts.push({ points, velocities, age: 0, maxAge: 0.55 });
  }

  private createObstacleMesh(
    kind: ObstacleEntity['kind'],
    lane: 0 | 1 | 2,
    z: number
  ): ObstacleEntity {
    const group = new THREE.Group();
    const accent = WORLD_MAP[this.worldId].accentColor;
    const baseColor =
      this.worldId === 'ancient-canyon'
        ? '#9A3412'
        : this.worldId === 'frozen-kingdom'
        ? '#38BDF8'
        : this.worldId === 'enchanted-forest'
        ? '#5C4033'
        : this.worldId === 'lava-kingdom'
        ? '#44403C'
        : '#475569';

    const mainMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: this.worldId === 'frozen-kingdom' ? 0.15 : 0.75,
    });
    const warnMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.35,
    });

    if (kind === 'low') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 1.05), mainMat);
      box.position.y = 0.48;
      box.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 1.1), warnMat);
      stripe.position.y = 0.85;
      group.add(box, stripe);
    } else if (kind === 'high') {
      // Gerbang rintangan tinggi untuk sliding di bawahnya
      for (const dx of [-0.88, 0.88]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.7, 0.4), mainMat);
        leg.position.set(dx, 1.35, 0);
        group.add(leg);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.9, 0.85), warnMat);
      beam.position.y = 1.65;
      beam.castShadow = true;
      group.add(beam);
    } else if (kind === 'tall') {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.65, 3.1, 1.35), mainMat);
      pillar.position.y = 1.55;
      pillar.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.9, 4), warnMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 3.55;
      group.add(pillar, cap);
    } else if (kind === 'moving') {
      const wheel = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85, 0),
        new THREE.MeshStandardMaterial({
          color: this.worldId === 'lava-kingdom' ? '#EA580C' : accent,
          emissive: this.worldId === 'lava-kingdom' ? '#C2410C' : '#000000',
          emissiveIntensity: 0.5,
          roughness: 0.5,
        })
      );
      wheel.position.y = 0.85;
      wheel.castShadow = true;
      group.add(wheel);
    } else {
      // Falling rock + cincin peringatan merah di jalan
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 0), mainMat);
      rock.castShadow = true;
      group.add(rock);

      const warningRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.95, 20),
        new THREE.MeshBasicMaterial({
          color: '#FB7185',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      warningRing.rotation.x = -Math.PI / 2;
      warningRing.position.set(LANE_X[lane], 0.04, z);
      this.scene.add(warningRing);

      group.position.set(LANE_X[lane], 11.5, z);
      this.scene.add(group);
      return {
        group,
        lane,
        kind: 'falling',
        z,
        y: 11.5,
        vy: 0,
        speedOffset: 0,
        hit: false,
        warningMesh: warningRing,
        fallingStarted: false,
      };
    }

    group.position.set(LANE_X[lane], 0, z);
    this.scene.add(group);
    return {
      group,
      lane,
      kind,
      z,
      y: 0,
      vy: 0,
      speedOffset: kind === 'moving' ? 8.5 : 0,
      hit: false,
    };
  }

  private spawnPattern(pattern: ObstaclePatternKind, z: number): void {
    const lanes: (0 | 1 | 2)[] = [0, 1, 2];
    const pick = () => lanes[Math.floor(Math.random() * lanes.length)];

    if (pattern === 'single-low') {
      this.obstacles.push(this.createObstacleMesh('low', pick(), z));
    } else if (pattern === 'single-tall') {
      this.obstacles.push(this.createObstacleMesh('tall', pick(), z));
    } else if (pattern === 'single-high') {
      this.obstacles.push(this.createObstacleMesh('high', pick(), z));
    } else if (pattern === 'double-tall-open') {
      const openLane = pick();
      for (const l of lanes) {
        if (l !== openLane) {
          this.obstacles.push(this.createObstacleMesh('tall', l, z));
        }
      }
    } else if (pattern === 'jump-and-tall') {
      const jumpLane = pick();
      for (const l of lanes) {
        this.obstacles.push(this.createObstacleMesh(l === jumpLane ? 'low' : 'tall', l, z));
      }
    } else if (pattern === 'slide-and-tall') {
      const slideLane = pick();
      for (const l of lanes) {
        this.obstacles.push(this.createObstacleMesh(l === slideLane ? 'high' : 'tall', l, z));
      }
    } else if (pattern === 'moving-hazard') {
      const movingLane = pick();
      this.obstacles.push(this.createObstacleMesh('moving', movingLane, z - 8));
      const other = ((movingLane + 1) % 3) as 0 | 1 | 2;
      this.obstacles.push(this.createObstacleMesh('low', other, z));
    } else if (pattern === 'zig-zag-jump-slide') {
      const l = pick();
      this.obstacles.push(this.createObstacleMesh('low', l, z));
      this.obstacles.push(this.createObstacleMesh('high', l, z - 12));
    } else if (pattern === 'falling-rock') {
      this.obstacles.push(this.createObstacleMesh('falling', pick(), z));
      this.obstacles.push(this.createObstacleMesh('falling', ((pick() + 1) % 3) as 0 | 1 | 2, z - 6));
    } else if (pattern === 'boss-barrage') {
      const safe = pick();
      for (const l of lanes) {
        if (l !== safe) {
          this.obstacles.push(this.createObstacleMesh('moving', l, z - 6));
        }
      }
    }
  }

  private spawnCoinLine(zStart: number): void {
    const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
    const isArc = Math.random() < 0.28;
    const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16);
    const mat = new THREE.MeshStandardMaterial({
      color: '#FBBF24',
      emissive: '#D97706',
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.25,
    });

    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      const y = isArc ? 0.9 + Math.sin((i / 3) * Math.PI) * 1.85 : 0.85;
      const z = zStart - i * 3.1;
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(LANE_X[lane], y, z);
      this.scene.add(mesh);
      this.coins.push({ mesh, lane, z, y, collected: false, magnetized: false });
    }
  }

  private spawnPowerUp(z: number): void {
    const types: PowerUpType[] = ['magnet', 'shield', 'double-coin', 'speed-boost', 'jump-boost'];
    const type = types[Math.floor(Math.random() * types.length)];
    const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;

    const colors: Record<PowerUpType, string> = {
      magnet: '#F472B6',
      shield: '#22D3EE',
      'double-coin': '#FBBF24',
      'speed-boost': '#F97316',
      'jump-boost': '#34D399',
    };

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({
        color: colors[type],
        emissive: colors[type],
        emissiveIntensity: 0.55,
      })
    );
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.06, 8, 20),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    );
    group.add(core, halo);
    group.position.set(LANE_X[lane], 1.15, z);
    this.scene.add(group);
    this.powerUps.push({ group, type, lane, z, y: 1.15, collected: false });
  }

  private spawnMathGate(z: number): void {
    if (this.questionPool.length === 0) return;
    const question = this.questionPool[this.nextQuestionIndex % this.questionPool.length];
    this.nextQuestionIndex += 1;

    // Bersihkan rintangan di sekitar gerbang matematika agar jalur jelas
    this.obstacles = this.obstacles.filter((obs) => {
      if (Math.abs(obs.z - z) < 16) {
        if (obs.warningMesh) this.scene.remove(obs.warningMesh);
        this.scene.remove(obs.group);
        return false;
      }
      return true;
    });

    const group = new THREE.Group();
    group.position.z = z;
    const textures: THREE.Texture[] = [];
    const laneColors = ['#818CF8', '#22D3EE', '#FBBF24'];

    for (let lane = 0 as 0 | 1 | 2; lane < 3; lane = (lane + 1) as 0 | 1 | 2) {
      const color = laneColors[lane];
      const postMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.4,
      });

      for (const dx of [-0.92, 0.92]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 0.25), postMat);
        post.position.set(LANE_X[lane] + dx, 1.55, 0);
        group.add(post);
      }

      const signTex = createMathSignTexture(question.options[lane], color);
      textures.push(signTex);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 1.12),
        new THREE.MeshBasicMaterial({ map: signTex, transparent: true, side: THREE.DoubleSide })
      );
      sign.position.set(LANE_X[lane], 2.9, 0);
      group.add(sign);
    }

    this.scene.add(group);
    this.mathGates.push({
      group,
      question,
      z,
      resolved: false,
      spawnTime: this.elapsedSec,
      textures,
    });
  }

  private populateAhead(): void {
    // Hindari spawn rintangan terlalu dekat gerbang matematika atau melewati garis finis
    const currentProjectedTarget = this.levelConfig.targetDistance;
    const nearFinish = this.distanceMeters >= currentProjectedTarget - 35;

    if (
      !nearFinish &&
      this.distanceMeters >= this.nextMathGateDist &&
      this.mathGates.every((g) => g.resolved)
    ) {
      this.spawnMathGate(-96);
      this.nextMathGateDist += this.mathGateInterval;
    }

    while (this.nextObstacleZ > -140) {
      const pattern =
        this.levelConfig.patterns[
          Math.floor(Math.random() * this.levelConfig.patterns.length)
        ];
      const blockedByMath = this.mathGates.some(
        (g) => !g.resolved && Math.abs(g.z - this.nextObstacleZ) < 18
      );
      if (!blockedByMath && !nearFinish) {
        this.spawnPattern(pattern, this.nextObstacleZ);
      }
      const gap =
        this.levelConfig.obstacleGapMin +
        Math.random() * (this.levelConfig.obstacleGapMax - this.levelConfig.obstacleGapMin);
      this.nextObstacleZ -= gap;
    }

    while (this.nextCoinZ > -130) {
      this.spawnCoinLine(this.nextCoinZ);
      this.nextCoinZ -= 18 + Math.random() * 10;
    }

    while (this.nextPowerUpZ > -140) {
      this.spawnPowerUp(this.nextPowerUpZ);
      this.nextPowerUpZ -= 55 + Math.random() * 35;
    }
  }

  private getScoreBreakdown(levelCompleted: boolean): ScoreBreakdown {
    // Rumus sesuai Bagian 12:
    // Jarak: 10 poin setiap 10 meter; Koin: 5 poin/koin; Jawaban benar: 100 poin;
    // Bonus misi: 200 poin; Bonus level: 300 poin.
    const distanceScore = Math.floor(this.distanceMeters / 10) * 10;
    const coinScore = this.coinsCollected * 5;
    const mathScore = this.mathCorrect * 100;
    const missionBonus = this.missionCompleted ? 200 : 0;
    const levelBonus = levelCompleted ? 300 : 0;
    return {
      distanceScore,
      coinScore,
      mathScore,
      missionBonus,
      levelBonus,
      totalScore: distanceScore + coinScore + mathScore + missionBonus + levelBonus,
    };
  }

  private showFeedback(
    text: string,
    tone: NonNullable<RunnerHudState['feedbackBanner']>['tone']
  ): void {
    this.bannerCounter += 1;
    this.feedbackBanner = { id: this.bannerCounter, text, tone };
    this.feedbackTimer = 2.0;
  }

  private showTransitionBanner(title: string, subtitle: string): void {
    this.bannerCounter += 1;
    this.transitionBanner = { id: this.bannerCounter, title, subtitle };
    this.transitionTimer = 2.6;
  }

  private startLoop(): void {
    this.lastFrameMs = performance.now();
    const loop = (now: number) => {
      if (this.disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private update(dt: number): void {
    this.totalTime += dt;

    if (this.status === 'ready') {
      // Animasi idle di garis start
      animateCharacterRig(this.characterRig, 'run', this.totalTime * 0.6, 0.2, 0);
      return;
    }

    if (this.status === 'paused') {
      return;
    }

    if (this.mathFeedback) {
      this.updateBursts(dt);
      animateCharacterRig(
        this.characterRig,
        this.mathFeedback.isCorrect ? 'pickup' : 'hit',
        this.totalTime,
        0,
        0
      );
      return;
    }

    if (this.status === 'gameover' || this.status === 'victory') {
      animateCharacterRig(
        this.characterRig,
        this.status === 'victory' ? 'victory' : 'defeat',
        this.totalTime,
        0,
        0
      );
      this.updateBursts(dt);
      return;
    }

    // Jika sedang transisi akhir kemenangan/kekalahan singkat sebelum modal muncul
    if (this.pendingOutcome) {
      this.endDelayTimer -= dt;
      animateCharacterRig(
        this.characterRig,
        this.pendingOutcome === 'victory' ? 'victory' : 'defeat',
        this.totalTime,
        0,
        0
      );
      this.updateBursts(dt);
      if (this.endDelayTimer <= 0) {
        const finalOutcome = this.pendingOutcome;
        this.pendingOutcome = null;
        this.status = finalOutcome;
        this.audio.stopMusicAndAmbient();
        this.emitHud();
        this.finishSession(finalOutcome);
      }
      return;
    }

    // Berjalan aktif!
    this.elapsedSec += dt;

    // Update timer power-up & banner
    (Object.keys(this.powerTimers) as PowerUpType[]).forEach((k) => {
      if (this.powerTimers[k] > 0) {
        this.powerTimers[k] = Math.max(0, this.powerTimers[k] - dt);
      }
    });
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hitAnimTimer > 0) this.hitAnimTimer = Math.max(0, this.hitAnimTimer - dt);
    if (this.pickupAnimTimer > 0) this.pickupAnimTimer = Math.max(0, this.pickupAnimTimer - dt);
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 2.5);
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) this.feedbackBanner = null;
    }
    if (this.mathFeedbackTimer > 0) {
      this.mathFeedbackTimer -= dt;
      if (this.mathFeedbackTimer <= 0) this.mathFeedback = null;
    }
    if (this.transitionTimer > 0) {
      this.transitionTimer -= dt;
      if (this.transitionTimer <= 0) this.transitionBanner = null;
    }

    // Kecepatan progresif berdasar jarak + Speed Boost
    const progress = Math.min(1, this.distanceMeters / this.levelConfig.targetDistance);
    let forwardSpeed =
      this.levelConfig.baseSpeed +
      (this.levelConfig.maxSpeed - this.levelConfig.baseSpeed) * progress;
    if (this.powerTimers['speed-boost'] > 0) {
      forwardSpeed *= 1.45;
    }

    const forwardDelta = forwardSpeed * dt;
    this.distanceMeters = Math.min(
      this.levelConfig.targetDistance,
      this.distanceMeters + forwardDelta
    );

    // Gerakkan karakter antar jalur
    const desiredX = LANE_X[this.targetLane];
    const dx = desiredX - this.playerX;
    this.playerX += dx * Math.min(1, 16 * dt);

    // Fisika lompat & gravitasi
    if (this.playerY > 0 || this.playerVy > 0) {
      this.playerY += this.playerVy * dt;
      this.playerVy += GRAVITY * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVy = 0;
      }
    }
    if (this.slideTimer > 0) {
      this.slideTimer = Math.max(0, this.slideTimer - dt);
    }

    this.characterRig.root.position.set(this.playerX, this.playerY, 0);

    // Kedipan singkat saat invulnerable setelah tabrakan
    this.characterRig.root.visible =
      this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 18) % 2 === 0;
    this.characterRig.shieldMesh.visible = this.powerTimers.shield > 0;
    this.characterRig.shieldMesh.rotation.y += dt * 1.6;
    this.characterRig.magnetRing.visible = this.powerTimers.magnet > 0;
    this.characterRig.magnetRing.rotation.z += dt * 4;
    this.characterRig.pickupRing.visible = this.pickupAnimTimer > 0;

    // Pilih animasi karakter
    let animState: CharacterAnimationState = 'run';
    if (this.hitAnimTimer > 0) animState = 'hit';
    else if (this.pickupAnimTimer > 0) animState = 'pickup';
    else if (this.playerY > 0.12) animState = 'jump';
    else if (this.slideTimer > 0) animState = 'slide';

    animateCharacterRig(
      this.characterRig,
      animState,
      this.totalTime,
      forwardSpeed / 16,
      THREE.MathUtils.clamp(-dx * 0.65, -1, 1)
    );

    // Suara langkah kaki saat berlari di darat
    if (this.playerY <= 0.05 && this.slideTimer <= 0) {
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.footstepTimer = Math.max(0.16, 0.34 - forwardSpeed * 0.005);
        this.audio.playFootstep(false);
      }
    }

    // Scroll tekstur jalan & air
    this.roadTex.offset.y -= forwardDelta * 0.05;
    this.bridgeTex.offset.y -= forwardDelta * 0.05;
    this.waterTex.offset.y -= dt * 0.85;
    if (this.waterfallMat?.map) {
      this.waterfallMat.map.offset.y += dt * 2.2;
    }

    // Update area Dunia 5 Rainy Mountain
    let bridgeSway = 0;
    if (this.worldId === 'rainy-mountain') {
      const area = getRainyAreaAtProgress(progress);
      if (area.id !== this.currentRainyArea) {
        this.currentRainyArea = area.id;
        this.audio.updateRainyAreaAudio(area.id);
        this.showTransitionBanner(area.name, area.subtitle);
      }

      if (area.id === 'suspension-bridge') {
        bridgeSway = Math.sin(this.totalTime * 2.6) * 0.14;
      }

      // Petir sesekali di kejauhan
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 7 + Math.random() * 8;
        this.lightningFlash = 1;
        this.audio.playThunder();
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 4.5);
        this.ambientLight.intensity = 0.85 + this.lightningFlash * 2.2;
        this.dirLight.intensity = 1.35 + this.lightningFlash * 2.6;
      } else {
        this.ambientLight.intensity = 0.85;
        this.dirLight.intensity = 1.35;
      }
    }

    // Update segmen lintasan & efek genangan (jembatan tampak di depan sebelum dilintasi)
    for (const seg of this.segments) {
      seg.z += forwardDelta;
      if (seg.z > SEGMENT_LENGTH + 12) {
        seg.z -= SEGMENT_COUNT * SEGMENT_LENGTH;
      }
      seg.group.position.z = seg.z;

      const segProgress = Math.min(
        1,
        (this.distanceMeters + Math.max(0, -seg.z)) / this.levelConfig.targetDistance
      );
      const segArea =
        this.worldId === 'rainy-mountain' ? getRainyAreaAtProgress(segProgress) : null;
      const segUseBridge =
        segArea?.id === 'suspension-bridge' ||
        (this.worldId === 'enchanted-forest' && segProgress > 0.45 && segProgress < 0.78) ||
        (this.worldId === 'ancient-canyon' && segProgress > 0.5 && segProgress < 0.72) ||
        (this.worldId === 'frozen-kingdom' && segProgress > 0.45 && segProgress < 0.7) ||
        (this.worldId === 'lava-kingdom' && segProgress > 0.48 && segProgress < 0.75);

      seg.roadMesh.visible = !segUseBridge;
      seg.bridgeMesh.visible = segUseBridge;
      seg.bridgeMesh.rotation.z =
        segArea?.id === 'suspension-bridge' ? bridgeSway * 0.35 : 0;

      // Jurang/sungai lebih dalam pada area tebing & jembatan gantung
      const riverY =
        segArea?.id === 'cliffside' || segArea?.id === 'suspension-bridge' ? -3.4 : -1.8;
      seg.sideWaterL.position.y = riverY;
      seg.sideWaterR.position.y = riverY;

      // Pohon bergoyang tertiup angin
      for (let t = 0; t < seg.swayTrees.length; t++) {
        const tree = seg.swayTrees[t];
        const windAmp = this.worldId === 'rainy-mountain' ? 0.08 : 0.035;
        tree.rotation.z = Math.sin(this.totalTime * 2.4 + t + seg.z * 0.1) * windAmp;
      }

      // Cek genangan air di Rainy Mountain untuk percikan air
      if (this.worldId === 'rainy-mountain' && this.playerY <= 0.15) {
        for (const puddle of seg.puddles) {
          const worldPuddleZ = seg.z + puddle.position.z;
          if (
            Math.abs(worldPuddleZ) < 0.5 &&
            Math.abs(puddle.position.x - this.playerX) < 1.05
          ) {
            if (Math.random() < 0.25) {
              this.spawnBurst(this.playerX, 0.15, 0, '#BAE6FD', 8);
              this.audio.playSplash();
            }
          }
        }
      }
    }

    if (this.waterfallGroup) {
      // Air terjun terlihat semakin dekat dan megah saat mendekati area 5
      this.waterfallGroup.position.z = Math.max(-20, (0.85 - progress) * -65);
    }

    // Update partikel cuaca (hujan / salju / bara api)
    this.updateWeather(dt, forwardDelta);

    // Update Boss Level 5
    if (this.bossGroup) {
      this.bossGroup.position.y = 6.2 + Math.sin(this.totalTime * 2.5) * 0.9;
      this.bossGroup.position.x = Math.sin(this.totalTime * 1.4) * 2.6;
      this.bossGroup.rotation.y += dt * 1.2;
    }

    // Update rintangan & collision detection
    const playerHalfW = 0.36;
    const playerBottom = this.playerY;
    const playerTop = this.playerY + (this.slideTimer > 0 ? 0.78 : 1.72);

    this.obstacles = this.obstacles.filter((obs) => {
      obs.z += forwardDelta + obs.speedOffset * dt;

      if (obs.kind === 'falling') {
        if (obs.z > -44) {
          obs.fallingStarted = true;
        }
        if (obs.fallingStarted && obs.y > 0) {
          obs.vy -= 26 * dt;
          obs.y = Math.max(0, obs.y + obs.vy * dt);
        }
        obs.group.position.set(LANE_X[obs.lane], obs.y, obs.z);
        if (obs.warningMesh) {
          obs.warningMesh.position.z = obs.z;
          obs.warningMesh.visible = obs.y > 0.2;
        }
      } else {
        obs.group.position.z = obs.z;
        if (obs.kind === 'moving') {
          obs.group.children[0].rotation.x += dt * 7;
        }
      }

      // Deteksi tabrakan AABB akurat
      if (!obs.hit && Math.abs(obs.z) < 0.65) {
        const obsX = LANE_X[obs.lane];
        const xOverlap = Math.abs(this.playerX - obsX) < 0.62 + playerHalfW;

        let obsBottom = obs.y;
        let obsTop = obs.y + 1.0;
        if (obs.kind === 'low') {
          obsBottom = 0;
          obsTop = 0.96;
        } else if (obs.kind === 'high') {
          obsBottom = 1.05;
          obsTop = 2.75;
        } else if (obs.kind === 'tall') {
          obsBottom = 0;
          obsTop = 3.1;
        } else if (obs.kind === 'moving') {
          obsBottom = 0;
          obsTop = 1.45;
        } else if (obs.kind === 'falling') {
          obsBottom = obs.y;
          obsTop = obs.y + 1.5;
        }

        const yOverlap = playerTop > obsBottom + 0.08 && playerBottom < obsTop - 0.08;
        if (xOverlap && yOverlap) {
          obs.hit = true;
          this.handleObstacleHit(obs);
        }
      }

      if (obs.z > 14) {
        if (obs.warningMesh) this.scene.remove(obs.warningMesh);
        this.scene.remove(obs.group);
        return false;
      }
      return true;
    });

    // Update koin & magnet
    const magnetOn = this.powerTimers.magnet > 0;
    this.coins = this.coins.filter((c) => {
      c.z += forwardDelta;
      c.mesh.rotation.z += dt * 4.5;

      if (!c.collected) {
        if (magnetOn) {
          const dist = Math.hypot(
            c.mesh.position.x - this.playerX,
            c.mesh.position.y - (this.playerY + 0.9),
            c.z
          );
          if (dist < 11.5) {
            c.magnetized = true;
          }
        }

        if (c.magnetized) {
          c.mesh.position.x += (this.playerX - c.mesh.position.x) * Math.min(1, 14 * dt);
          c.mesh.position.y += (this.playerY + 0.95 - c.mesh.position.y) * Math.min(1, 14 * dt);
          c.z += (0 - c.z) * Math.min(1, 14 * dt);
        }

        c.mesh.position.z = c.z;

        const dX = Math.abs(c.mesh.position.x - this.playerX);
        const dY = Math.abs(c.mesh.position.y - (this.playerY + 0.85));
        const dZ = Math.abs(c.z);
        if (dX < 0.9 && dY < 1.15 && dZ < 0.95) {
          c.collected = true;
          const doubled = this.powerTimers['double-coin'] > 0;
          this.coinsCollected += doubled ? 2 : 1;
          this.audio.playCoin(doubled);
          this.spawnBurst(c.mesh.position.x, c.mesh.position.y, 0, '#FBBF24', 10);
          this.scene.remove(c.mesh);
          return false;
        }
      }

      if (c.z > 12) {
        this.scene.remove(c.mesh);
        return false;
      }
      return true;
    });

    // Update power-up collectibles
    this.powerUps = this.powerUps.filter((p) => {
      p.z += forwardDelta;
      p.group.position.z = p.z;
      p.group.position.y = p.y + Math.sin(this.totalTime * 3.5 + p.z) * 0.16;
      p.group.rotation.y += dt * 2.5;

      if (!p.collected) {
        const dX = Math.abs(p.group.position.x - this.playerX);
        const dY = Math.abs(p.group.position.y - (this.playerY + 0.95));
        const dZ = Math.abs(p.z);
        if (dX < 0.95 && dY < 1.25 && dZ < 0.95) {
          p.collected = true;
          this.activatePowerUp(p.type);
          this.scene.remove(p.group);
          return false;
        }
      }

      if (p.z > 12) {
        this.scene.remove(p.group);
        return false;
      }
      return true;
    });

    // Update gerbang matematika
    this.mathGates = this.mathGates.filter((gate) => {
      gate.z += forwardDelta;
      gate.group.position.z = gate.z;

      if (!gate.resolved && gate.z >= -0.4) {
        gate.resolved = true;
        this.resolveMathGate(gate);
      }

      if (gate.z > 16) {
        gate.textures.forEach((t) => t.dispose());
        this.scene.remove(gate.group);
        return false;
      }
      return true;
    });

    // Update partikel ledakan & kamera dinamis
    this.updateBursts(dt);
    const targetFov = this.powerTimers['speed-boost'] > 0 ? 68 : 60;
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, 7 * dt);
    this.camera.updateProjectionMatrix();

    const shakeX = this.cameraShake > 0 ? (Math.random() - 0.5) * this.cameraShake * 0.45 : 0;
    const shakeY = this.cameraShake > 0 ? (Math.random() - 0.5) * this.cameraShake * 0.45 : 0;
    this.camera.position.set(
      this.playerX * 0.55 + shakeX,
      3.35 + this.playerY * 0.35 + shakeY + bridgeSway * 0.6,
      5.85
    );
    this.camera.lookAt(this.playerX * 0.35, 1.35 + this.playerY * 0.35, -10);

    // Spawn objek ke depan
    this.nextObstacleZ += forwardDelta;
    this.nextCoinZ += forwardDelta;
    this.nextPowerUpZ += forwardDelta;
    this.populateAhead();

    // Cek garis finis level!
    if (this.distanceMeters >= this.levelConfig.targetDistance && !this.pendingOutcome) {
      this.pendingOutcome = 'victory';
      this.endDelayTimer = 1.05;
      this.audio.playVictory();
      this.spawnBurst(this.playerX, 2.0, 0, '#FBBF24', 36);
      this.showFeedback(`Level ${this.level} Selesai! +300 Bonus`, 'good');
      this.emitHud();
      return;
    }

    // Emit HUD secara berkala (~15Hz agar UI React ringan & mulus)
    this.hudSyncAccumulator += dt;
    if (this.hudSyncAccumulator >= 0.065) {
      this.hudSyncAccumulator = 0;
      this.emitHud();
    }
  }

  private updateWeather(dt: number, forwardDelta: number): void {
    const updateSystem = (
      pts: THREE.Points | null,
      vx: number,
      vy: number,
      vz: number,
      maxY: number
    ) => {
      if (!pts) return;
      const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        let x = attr.getX(i) + vx * dt;
        let y = attr.getY(i) + vy * dt;
        let z = attr.getZ(i) + vz * dt + forwardDelta * 0.35;
        if (y < 0 || y > maxY || z > 10) {
          x = (Math.random() - 0.5) * 26;
          y = vy < 0 ? maxY - Math.random() * 2 : 0.2;
          z = -Math.random() * 60 + 4;
        }
        attr.setXYZ(i, x, y, z);
      }
      attr.needsUpdate = true;
    };

    updateSystem(this.rainPoints, -2.5, -24, 2.0, 18);
    updateSystem(this.snowPoints, 1.4, -3.5, 0.5, 16);
    updateSystem(this.emberPoints, 0.6, 2.8, 0.2, 11);
  }

  private updateBursts(dt: number): void {
    this.bursts = this.bursts.filter((b) => {
      b.age += dt;
      if (b.age >= b.maxAge) {
        b.points.geometry.dispose();
        (b.points.material as THREE.Material).dispose();
        this.scene.remove(b.points);
        return false;
      }
      const attr = b.points.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        attr.setXYZ(
          i,
          attr.getX(i) + b.velocities[i * 3] * dt,
          attr.getY(i) + b.velocities[i * 3 + 1] * dt,
          attr.getZ(i) + b.velocities[i * 3 + 2] * dt
        );
        b.velocities[i * 3 + 1] -= 12 * dt;
      }
      attr.needsUpdate = true;
      (b.points.material as THREE.PointsMaterial).opacity = 1 - b.age / b.maxAge;
      return true;
    });
  }

  private handleObstacleHit(obs: ObstacleEntity): void {
    if (this.powerTimers['speed-boost'] > 0) {
      this.spawnBurst(obs.group.position.x, 1.0, obs.z, '#F97316', 18);
      this.scene.remove(obs.group);
      this.showFeedback('Speed Boost menembus rintangan!', 'info');
      return;
    }

    if (this.powerTimers.shield > 0) {
      this.powerTimers.shield = 0;
      this.invulnTimer = 0.9;
      this.cameraShake = 0.45;
      this.audio.playHit(true);
      this.spawnBurst(this.playerX, 1.1, 0, '#22D3EE', 24);
      this.showFeedback('Perisai melindungi nyawamu!', 'info');
      this.emitHud();
      return;
    }

    if (this.invulnTimer > 0) return;

    this.lives = Math.max(0, this.lives - 1);
    this.invulnTimer = 1.65;
    this.hitAnimTimer = 0.48;
    this.cameraShake = 0.9;
    this.audio.playHit(false);
    this.spawnBurst(this.playerX, 1.0, 0, '#FB7185', 22);

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([40, 30, 40]);
      } catch {
        // abaikan
      }
    }

    if (this.lives === 0) {
      this.pendingOutcome = 'gameover';
      this.endDelayTimer = 0.95;
      this.audio.playGameOver();
      this.showFeedback('Nyawa habis!', 'bad');
    } else {
      this.showFeedback(`Awas! Sisa ${this.lives} nyawa`, 'warn');
    }

    this.emitHud();
  }

  private activatePowerUp(type: PowerUpType): void {
    this.powerTimers[type] = this.powerDurations[type];
    this.pickupAnimTimer = 0.45;
    this.audio.playPowerUp();
    this.spawnBurst(this.playerX, 1.2, 0, '#22D3EE', 18);

    const labels: Record<PowerUpType, string> = {
      magnet: 'Magnet Aktif! Koin tertarik otomatis',
      shield: 'Perisai Aktif! Terlindung dari 1 benturan',
      'double-coin': 'Double Coin 2× Aktif!',
      'speed-boost': 'Speed Boost Aktif! Kebal sementara',
      'jump-boost': 'Jump Boost Aktif! Lompatan lebih tinggi',
    };
    this.showFeedback(labels[type], 'info');
    this.emitHud();
  }

  public dismissMathFeedback(): void {
    if (!this.mathFeedback) return;
    this.mathFeedback = null;
    this.mathFeedbackTimer = 0;
    this.lastFrameMs = performance.now();
    this.emitHud();
  }

  public answerMathChallenge(chosenLane: 0 | 1 | 2): void {
    if (this.status !== 'playing' || this.pendingOutcome) return;
    const pendingGate = this.mathGates.find((g) => !g.resolved && g.z > -105);
    if (!pendingGate) return;
    pendingGate.resolved = true;
    this.resolveMathGate(pendingGate, chosenLane);
  }

  private resolveMathGate(gate: MathGateEntity, overrideLane?: 0 | 1 | 2): void {
    const chosenLane = overrideLane ?? this.targetLane;
    const isCorrect = chosenLane === gate.question.correctLane;
    const chosenText = gate.question.options[chosenLane];
    const correctText = gate.question.options[gate.question.correctLane];

    this.answeredQuestions.push({
      question: gate.question,
      chosenLane,
      isCorrect,
      isTimeout: false,
    });

    if (isCorrect) {
      this.mathCorrect += 1;
      this.pickupAnimTimer = 0.5;
      this.audio.playMathResult(true);
      this.spawnBurst(this.playerX, 1.8, 0, '#34D399', 26);

      const title =
        !this.missionCompleted && this.mathCorrect >= this.levelConfig.missionTarget
          ? 'Jawaban Benar! +100 & Misi Selesai (+200)'
          : 'Jawaban Benar! +100 Poin';

      if (!this.missionCompleted && this.mathCorrect >= this.levelConfig.missionTarget) {
        this.missionCompleted = true;
      }

      this.bannerCounter += 1;
      this.mathFeedback = {
        id: this.bannerCounter,
        isCorrect: true,
        title,
        chosenAnswer: chosenText,
        correctAnswer: correctText,
        description: gate.question.explanation,
      };
      this.mathFeedbackTimer = 999;
    } else {
      this.mathWrong += 1;
      this.hitAnimTimer = 0.35;
      this.audio.playMathResult(false);
      this.spawnBurst(this.playerX, 1.5, 0, '#FB7185', 14);

      this.bannerCounter += 1;
      this.mathFeedback = {
        id: this.bannerCounter,
        isCorrect: false,
        title: 'Yah, Jawaban Belum Tepat!',
        chosenAnswer: chosenText,
        correctAnswer: correctText,
        description: gate.question.explanation,
      };
      this.mathFeedbackTimer = 999;
    }

    this.emitHud();
  }

  private finishSession(outcome: 'gameover' | 'victory'): void {
    const isVictory = outcome === 'victory';
    const breakdown = this.getScoreBreakdown(isVictory);
    let stars: 0 | 1 | 2 | 3 = 0;
    if (isVictory) {
      if (this.lives === 3 && this.missionCompleted) stars = 3;
      else if (this.lives >= 2 || this.missionCompleted) stars = 2;
      else stars = 1;
    }

    const xpEarned = Math.max(15, Math.round(breakdown.totalScore / 12) + (isVictory ? 35 : 0));

    this.callbacks.onSessionEnd({
      outcome,
      worldId: this.worldId,
      level: this.level,
      characterId: this.characterId,
      scoreBreakdown: breakdown,
      coinsCollected: this.coinsCollected,
      distanceMeters: Math.floor(this.distanceMeters),
      mathCorrect: this.mathCorrect,
      mathWrong: this.mathWrong,
      missionCompleted: this.missionCompleted,
      durationSec: Math.max(1, Math.round(this.elapsedSec)),
      stars,
      xpEarned,
      answeredQuestions: [...this.answeredQuestions],
      timestamp: Date.now(),
    });
  }

  private emitHud(): void {
    const activePowerUps: ActivePowerUpState[] = (
      Object.keys(this.powerTimers) as PowerUpType[]
    )
      .filter((t) => this.powerTimers[t] > 0)
      .map((t) => ({
        type: t,
        remainingSec: this.powerTimers[t],
        durationSec: this.powerDurations[t],
      }));

    const pendingGate = this.mathGates.find((g) => !g.resolved && g.z > -105);
    const activeMath = pendingGate
      ? {
          question: pendingGate.question,
          timeRemainingSec: Math.max(0, Math.ceil(Math.abs(pendingGate.z) / 18)),
          totalTimeSec: 6,
        }
      : null;

    const progress = Math.min(1, this.distanceMeters / this.levelConfig.targetDistance);
    const area =
      this.worldId === 'rainy-mountain' ? getRainyAreaAtProgress(progress) : null;

    const breakdown = this.getScoreBreakdown(this.status === 'victory');

    this.callbacks.onHudUpdate({
      status: this.status,
      worldId: this.worldId,
      level: this.level,
      areaId: area?.id ?? null,
      areaName: area?.name ?? null,
      distanceMeters: Math.floor(this.distanceMeters),
      targetDistance: this.levelConfig.targetDistance,
      coins: this.coinsCollected,
      lives: this.lives,
      maxLives: this.maxLives,
      score: breakdown.totalScore,
      scoreBreakdown: breakdown,
      mathCorrect: this.mathCorrect,
      mathWrong: this.mathWrong,
      missionTarget: this.levelConfig.missionTarget,
      missionCompleted: this.missionCompleted,
      activePowerUps,
      activeMath,
      elapsedSec: Math.floor(this.elapsedSec),
      feedbackBanner: this.feedbackBanner,
      mathFeedback: this.mathFeedback,
      transitionBanner: this.transitionBanner,
    });
  }

  private render(): void {
    if (!this.renderer || this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.audio.stopMusicAndAmbient();
    this.characterRig.dispose();
    this.roadTex.dispose();
    this.bridgeTex.dispose();
    this.waterTex.dispose();
    this.roadMat.dispose();
    this.bridgeMat.dispose();
    this.waterMat.dispose();
    for (const g of this.mathGates) {
      g.textures.forEach((t) => t.dispose());
    }
    for (const pts of [this.rainPoints, this.snowPoints, this.emberPoints]) {
      if (pts) {
        pts.geometry.dispose();
        (pts.material as THREE.Material).dispose();
      }
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}
