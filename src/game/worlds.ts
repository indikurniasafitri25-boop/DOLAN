import { RainyAreaId, WorldDefinition, WorldId } from './types';

export const WORLDS: WorldDefinition[] = [
  {
    id: 'ancient-canyon',
    order: 1,
    name: 'Ancient Canyon',
    subtitle: 'Ngarai Gurun & Reruntuhan Kuno',
    topicLabel: 'Sejarah',
    description:
      'Lintasan berpasir di antara tebing batu merah, gerbang kuil kuno, dan jembatan ngarai.',
    skyTop: '#EA580C',
    skyBottom: '#FDE68A',
    fogColor: '#FDBA74',
    groundColor: '#D97706',
    accentColor: '#F59E0B',
    badgeBg: 'from-amber-500 to-orange-600',
  },
  {
    id: 'frozen-kingdom',
    order: 2,
    name: 'Frozen Kingdom',
    subtitle: 'Kerajaan Es & Jembatan Salju',
    topicLabel: 'Geografi',
    description:
      'Jalan bersalju berkilau di antara gunung es, pohon pinus beku, dan jembatan kristal licin.',
    skyTop: '#0284C7',
    skyBottom: '#E0F2FE',
    fogColor: '#BAE6FD',
    groundColor: '#E0F2FE',
    accentColor: '#22D3EE',
    badgeBg: 'from-sky-400 to-blue-600',
  },
  {
    id: 'enchanted-forest',
    order: 3,
    name: 'Enchanted Forest',
    subtitle: 'Hutan Fantasi & Jamur Bercahaya',
    topicLabel: 'Sosiologi',
    description:
      'Rimba purba dengan pohon raksasa, jamur bercahaya, sungai jernih, dan jembatan kayu.',
    skyTop: '#064E3B',
    skyBottom: '#6EE7B7',
    fogColor: '#34D399',
    groundColor: '#047857',
    accentColor: '#34D399',
    badgeBg: 'from-emerald-500 to-teal-700',
  },
  {
    id: 'lava-kingdom',
    order: 4,
    name: 'Lava Kingdom',
    subtitle: 'Gunung Berapi & Sungai Magma',
    topicLabel: 'Ekonomi',
    description:
      'Lintasan batu basalt di atas sungai lava membara dengan percikan bara api dan batu panas.',
    skyTop: '#450A0A',
    skyBottom: '#EA580C',
    fogColor: '#7C2D12',
    groundColor: '#292524',
    accentColor: '#FB7185',
    badgeBg: 'from-rose-600 to-orange-700',
  },
  {
    id: 'rainy-mountain',
    order: 5,
    name: 'Rainy Mountain Adventure',
    subtitle: 'Pegunungan Hujan, Jembatan Gantung & Air Terjun',
    topicLabel: 'IPS Campuran',
    description:
      'Petualangan 5 area: kaki gunung berair, hutan hujan berkabut, tebing jurang, jembatan gantung bergoyang, dan air terjun.',
    skyTop: '#1E293B',
    skyBottom: '#64748B',
    fogColor: '#64748B',
    groundColor: '#334155',
    accentColor: '#38BDF8',
    badgeBg: 'from-slate-700 to-cyan-700',
  },
];

export const WORLD_MAP: Record<WorldId, WorldDefinition> = {
  'ancient-canyon': WORLDS[0],
  'frozen-kingdom': WORLDS[1],
  'enchanted-forest': WORLDS[2],
  'lava-kingdom': WORLDS[3],
  'rainy-mountain': WORLDS[4],
};

export interface RainyAreaDefinition {
  id: RainyAreaId;
  name: string;
  subtitle: string;
  minProgress: number; // 0..1
}

export const RAINY_AREAS: RainyAreaDefinition[] = [
  {
    id: 'foothills',
    name: 'Jalan Kaki Gunung',
    subtitle: 'Jalan berbatu basah & genangan awal pendakian',
    minProgress: 0,
  },
  {
    id: 'rainforest',
    name: 'Hutan Hujan',
    subtitle: 'Pepohonan bergoyang diterpa angin & kabut tipis',
    minProgress: 0.2,
  },
  {
    id: 'cliffside',
    name: 'Tebing Pegunungan',
    subtitle: 'Jalur berkelok di sisi tebing tinggi & jurang berkabut',
    minProgress: 0.4,
  },
  {
    id: 'suspension-bridge',
    name: 'Jembatan Gantung',
    subtitle: 'Jembatan gantung bergoyang di atas sungai deras',
    minProgress: 0.6,
  },
  {
    id: 'waterfall',
    name: 'Area Air Terjun',
    subtitle: 'Air terjun megah, percikan air & batu jatuh dari tebing',
    minProgress: 0.8,
  },
];

export function getRainyAreaAtProgress(progress01: number): RainyAreaDefinition {
  let matched = RAINY_AREAS[0];
  for (const area of RAINY_AREAS) {
    if (progress01 >= area.minProgress) {
      matched = area;
    }
  }
  return matched;
}
