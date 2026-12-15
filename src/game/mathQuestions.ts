import { MathRunnerQuestion, MathTopic, WorldId } from './types';

const SEJARAH_BANK: MathRunnerQuestion[] = [
  {
    id: 'sej-1',
    topic: 'Sejarah',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Kerajaan Hindu tertua di Indonesia yang berada di Kalimantan Timur adalah?',
    options: ['Kutai', 'Tarumanegara', 'Majapahit'],
    correctLane: 0,
    explanation: 'Kerajaan Kutai (abad ke-4 M) merupakan kerajaan Hindu tertua di Indonesia dengan bukti prasasti Yupa di tepi Sungai Mahakam.',
  },
  {
    id: 'sej-2',
    topic: 'Sejarah',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Organisasi pergerakan nasional pertama yang berdiri pada 20 Mei 1908 adalah?',
    options: ['Sarekat Islam', 'Budi Utomo', 'Indische Partij'],
    correctLane: 1,
    explanation: 'Budi Utomo didirikan oleh dr. Sutomo dan mahasiswa STOVIA pada 20 Mei 1908, yang kini diperingati sebagai Hari Kebangkitan Nasional.',
  },
  {
    id: 'sej-3',
    topic: 'Sejarah',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Peristiwa Rengasdengklok bertujuan untuk mendesak Soekarno-Hatta agar?',
    options: ['Menyerah ke Sekutu', 'Membentuk BPUPKI', 'Segera memproklamasikan kemerdekaan'],
    correctLane: 2,
    explanation: 'Golongan muda membawa Soekarno-Hatta ke Rengasdengklok pada 16 Agustus 1945 agar segera memproklamasikan kemerdekaan tanpa campur tangan Jepang.',
  },
  {
    id: 'sej-4',
    topic: 'Sejarah',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Sumpah Palapa yang diucapkan Mahapatih Gajah Mada berasal dari Kerajaan?',
    options: ['Majapahit', 'Sriwijaya', 'Singasari'],
    correctLane: 0,
    explanation: 'Gajah Mada mengucapkan Sumpah Palapa pada masa Kerajaan Majapahit untuk menyatukan wilayah Nusantara.',
  },
  {
    id: 'sej-5',
    topic: 'Sejarah',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Konferensi Asia-Afrika tahun 1955 diselenggarakan di kota?',
    options: ['Jakarta', 'Bandung', 'Yogyakarta'],
    correctLane: 1,
    explanation: 'Konferensi Asia-Afrika (KAA) berlangsung pada 18–24 April 1955 di Gedung Merdeka, Bandung, dan menghasilkan Dasasila Bandung.',
  },
  {
    id: 'sej-6',
    topic: 'Sejarah',
    difficulty: 'hard',
    kind: 'portal',
    prompt: 'Perjanjian yang mengakui kedaulatan Indonesia oleh Belanda tahun 1949 adalah?',
    options: ['Linggarjati', 'Renville', 'KMB'],
    correctLane: 2,
    explanation: 'Konferensi Meja Bundar (KMB) di Den Haag menghasilkan pengakuan kedaulatan Indonesia oleh Belanda pada 27 Desember 1949.',
  },
];

const GEOGRAFI_BANK: MathRunnerQuestion[] = [
  {
    id: 'geo-1',
    topic: 'Geografi',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Lapisan atmosfer tempat terjadinya fenomena cuaca seperti hujan dan awan adalah?',
    options: ['Stratosfer', 'Troposfer', 'Mesosfer'],
    correctLane: 1,
    explanation: 'Troposfer adalah lapisan atmosfer terbawah (0–12 km) tempat berlangsungnya seluruh peristiwa cuaca dan iklim.',
  },
  {
    id: 'geo-2',
    topic: 'Geografi',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Secara astronomis, Indonesia terletak pada garis lintang?',
    options: ['6° LU – 11° LS', '23° LU – 23° LS', '10° LU – 15° LS'],
    correctLane: 0,
    explanation: 'Letak astronomis Indonesia adalah 6° LU – 11° LS dan 95° BT – 141° BT sehingga beriklim tropis.',
  },
  {
    id: 'geo-3',
    topic: 'Geografi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Skala peta 1 : 100.000 berarti 1 cm di peta sama dengan jarak sebenarnya?',
    options: ['100 meter', '10 km', '1 km'],
    correctLane: 2,
    explanation: '100.000 cm = 1.000 meter = 1 kilometer di permukaan bumi.',
  },
  {
    id: 'geo-4',
    topic: 'Geografi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Garis khayal yang memisahkan fauna tipe Asiatis dan Peralihan di Indonesia adalah?',
    options: ['Garis Wallace', 'Garis Weber', 'Garis Khatulistiwa'],
    correctLane: 0,
    explanation: 'Garis Wallace membatasi persebaran fauna Asiatis (Indonesia Barat) dengan fauna Peralihan (Sulawesi dan sekitarnya).',
  },
  {
    id: 'geo-5',
    topic: 'Geografi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Proses penguapan air dari permukaan laut atau sungai akibat panas matahari disebut?',
    options: ['Kondensasi', 'Evaporasi', 'Presipitasi'],
    correctLane: 1,
    explanation: 'Evaporasi adalah penguapan air dari perairan terbuka menuju atmosfer dalam siklus hidrologi.',
  },
  {
    id: 'geo-6',
    topic: 'Geografi',
    difficulty: 'hard',
    kind: 'portal',
    prompt: 'Batuan yang terbentuk dari pendinginan magma di dalam atau permukaan bumi disebut?',
    options: ['Batuan sedimen', 'Batuan metamorf', 'Batuan beku'],
    correctLane: 2,
    explanation: 'Batuan beku terbentuk langsung dari pembekuan magma, contohnya granit dan basalt.',
  },
];

const SOSIOLOGI_BANK: MathRunnerQuestion[] = [
  {
    id: 'sos-1',
    topic: 'Sosiologi',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Syarat utama terjadinya interaksi sosial adalah adanya kontak sosial dan?',
    options: ['Komunikasi', 'Konflik', 'Persaingan'],
    correctLane: 0,
    explanation: 'Menurut Soerjono Soekanto, interaksi sosial memerlukan dua syarat utama: kontak sosial dan komunikasi.',
  },
  {
    id: 'sos-2',
    topic: 'Sosiologi',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Lembaga sosial pertama yang membentuk kepribadian seorang anak adalah?',
    options: ['Sekolah', 'Keluarga', 'Media massa'],
    correctLane: 1,
    explanation: 'Keluarga merupakan agen sosialisasi primer yang pertama kali menanamkan nilai dan norma dasar kepada anak.',
  },
  {
    id: 'sos-3',
    topic: 'Sosiologi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Perubahan status sosial seseorang ke tingkat yang lebih tinggi disebut mobilitas?',
    options: ['Horizontal', 'Lateral', 'Vertikal naik'],
    correctLane: 2,
    explanation: 'Mobilitas sosial vertikal naik (social climbing) terjadi ketika status sosial seseorang meningkat, misalnya staf menjadi manajer.',
  },
  {
    id: 'sos-4',
    topic: 'Sosiologi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Proses penyesuaian dua kebudayaan berbeda tanpa menghilangkan ciri asli masing-masing disebut?',
    options: ['Akulturasi', 'Asimilasi', 'Kontravensi'],
    correctLane: 0,
    explanation: 'Akulturasi adalah perpaduan unsur budaya baru dengan budaya lokal tanpa menghilangkan kepribadian budaya asli.',
  },
  {
    id: 'sos-5',
    topic: 'Sosiologi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Penyelesaian konflik dengan melibatkan pihak ketiga sebagai penengah yang memberi keputusan mengikat disebut?',
    options: ['Mediasi', 'Arbitrase', 'Kompromi'],
    correctLane: 1,
    explanation: 'Dalam arbitrase, pihak ketiga (arbiter) memiliki wewenang memutuskan penyelesaian konflik yang wajib dipatuhi kedua pihak.',
  },
  {
    id: 'sos-6',
    topic: 'Sosiologi',
    difficulty: 'hard',
    kind: 'portal',
    prompt: 'Norma sosial yang memiliki sanksi paling tegas dan tertulis dalam undang-undang adalah?',
    options: ['Folkways', 'Mores', 'Hukum (Laws)'],
    correctLane: 2,
    explanation: 'Norma hukum (laws) bersifat resmi, tertulis, dan memiliki sanksi tegas dari aparat negara bagi pelanggarnya.',
  },
];

const EKONOMI_BANK: MathRunnerQuestion[] = [
  {
    id: 'eko-1',
    topic: 'Ekonomi',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Masalah pokok ekonomi muncul karena kebutuhan manusia tidak terbatas, sedangkan alat pemuasnya?',
    options: ['Terbatas (langka)', 'Melimpah', 'Gratis'],
    correctLane: 0,
    explanation: 'Kelangkaan (scarcity) terjadi akibat ketidakseimbangan antara kebutuhan manusia yang tak terbatas dan sumber daya yang terbatas.',
  },
  {
    id: 'eko-2',
    topic: 'Ekonomi',
    difficulty: 'easy',
    kind: 'portal',
    prompt: 'Lembaga yang bertugas menjaga stabilitas nilai rupiah di Indonesia adalah?',
    options: ['OJK', 'Bank Indonesia', 'Kementerian Sosial'],
    correctLane: 1,
    explanation: 'Bank Indonesia (BI) adalah bank sentral yang bertugas mengatur kebijakan moneter dan menjaga kestabilan nilai rupiah.',
  },
  {
    id: 'eko-3',
    topic: 'Ekonomi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Menurut hukum permintaan, jika harga suatu barang naik maka jumlah barang yang diminta akan?',
    options: ['Tetap', 'Bertambah', 'Berkurang'],
    correctLane: 2,
    explanation: 'Hukum permintaan berbanding terbalik: saat harga naik (ceteris paribus), jumlah barang yang diminta konsumen menurun.',
  },
  {
    id: 'eko-4',
    topic: 'Ekonomi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Kenaikan harga barang dan jasa secara umum dan terus-menerus disebut?',
    options: ['Inflasi', 'Deflasi', 'Devaluasi'],
    correctLane: 0,
    explanation: 'Inflasi adalah kecenderungan naiknya harga barang secara umum dan terus-menerus dalam jangka waktu tertentu.',
  },
  {
    id: 'eko-5',
    topic: 'Ekonomi',
    difficulty: 'medium',
    kind: 'portal',
    prompt: 'Pasar di mana hanya terdapat satu penjual yang menguasai penawaran barang disebut pasar?',
    options: ['Persaingan sempurna', 'Monopoli', 'Oligopoli'],
    correctLane: 1,
    explanation: 'Pasar monopoli terjadi jika hanya ada satu produsen/penjual tunggal tanpa barang substitusi terdekat.',
  },
  {
    id: 'eko-6',
    topic: 'Ekonomi',
    difficulty: 'hard',
    kind: 'portal',
    prompt: 'Nilai barang dan jasa akhir yang dihasilkan di dalam wilayah suatu negara dalam satu tahun disebut?',
    options: ['PNB (GNP)', 'Pendapatan Disposabel', 'PDB (GDP)'],
    correctLane: 2,
    explanation: 'Produk Domestik Bruto (PDB/GDP) menghitung seluruh nilai barang dan jasa akhir yang diproduksi di dalam batas wilayah suatu negara.',
  },
];

const TOPIC_TO_BANK: Record<MathTopic, MathRunnerQuestion[]> = {
  Sejarah: SEJARAH_BANK,
  Geografi: GEOGRAFI_BANK,
  Sosiologi: SOSIOLOGI_BANK,
  Ekonomi: EKONOMI_BANK,
};

export function getWorldQuestions(worldId: WorldId, level: number): MathRunnerQuestion[] {
  let pool: MathRunnerQuestion[];
  if (worldId === 'ancient-canyon') {
    pool = [...SEJARAH_BANK];
  } else if (worldId === 'frozen-kingdom') {
    pool = [...GEOGRAFI_BANK];
  } else if (worldId === 'enchanted-forest') {
    pool = [...SOSIOLOGI_BANK];
  } else if (worldId === 'lava-kingdom') {
    pool = [...EKONOMI_BANK];
  } else {
    pool = [
      ...TOPIC_TO_BANK.Sejarah,
      ...TOPIC_TO_BANK.Geografi,
      ...TOPIC_TO_BANK.Sosiologi,
      ...TOPIC_TO_BANK.Ekonomi,
    ];
  }

  const preferredDifficulty =
    level <= 1 ? 'easy' : level <= 3 ? 'medium' : 'hard';

  return [
    ...pool.filter((q) => q.difficulty === preferredDifficulty),
    ...pool.filter((q) => q.difficulty !== preferredDifficulty),
  ];
}
