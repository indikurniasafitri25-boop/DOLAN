# DOLAN — Digital Olah Logika Ajar Nusantara

Aplikasi belajar interaktif berbahasa Indonesia untuk siswa SMA dengan dua mode utama: **Latihan Mandiri** dan kuis langsung **ASALink Arena** yang terhubung ke smartboard guru menggunakan kode room 6 digit.

Dikembangkan oleh **Pendidikan Teknologi Informasi Universitas Nurul Huda (UNUHA)**.

---

## Fitur Utama

### Layar & Navigasi
| Layar | Deskripsi |
|---|---|
| **Splash** | Logo DOLAN dengan animasi scale & fade, progress bar halus, dan identitas UNUHA |
| **Beranda** | Header profil, kartu hero live room, 3 statistik (poin, peringkat, akurasi), shortcut game 3D & latihan |
| **Latihan (3D Runner)** | Game edukasi **3D Endless Runner Adventure** (5 Dunia × 5 Level, 4 Karakter 3D, Audio, Riwayat, plus Bank Soal Klasik) |
| **Peringkat** | Papan peringkat mingguan kelas dengan podium visual (terhubung skor 3D Runner) |
| **Profil** | Identitas siswa, lencana belajar, dan kredit UNUHA |
| **Join Room** | Input kode room 6 digit, nama panggilan, dan simulasi pindai QR smartboard |
| **Menjawab Soal** | Timer melingkar, 4 opsi berwarna, bonus kecepatan + streak, efek getar |
| **Hasil per Soal** | Poin diperoleh, peringkat, pembahasan langkah demi langkah |
| **Papan Akhir** | Podium top 3 + daftar peringkat + animasi konfeti |

### Mekanisme Poin
- **Dasar:** 100 poin untuk setiap jawaban benar
- **Bonus kecepatan:** hingga +50 poin (proporsional dengan sisa waktu)
- **Bonus streak:** +15 per jawaban beruntun benar (maksimum +45), ditampilkan dengan ikon api

### Game Edukasi 3D Endless Runner Adventure (Menu Latihan)
- **5 Dunia 3D & Materi Matematika SMA:**
  1. **Ancient Canyon** — Barisan dan Deret
  2. **Frozen Kingdom** — Fungsi
  3. **Enchanted Forest** — Bangun Datar
  4. **Lava Kingdom** — Statistika
  5. **Rainy Mountain Adventure** — Tantangan Campuran, lengkap dengan hujan dinamis, genangan air + percikan, kabut, pohon bergoyang, petir, batu jatuh, dan 5 area berurutan (*Jalan Kaki Gunung*, *Hutan Hujan*, *Tebing Pegunungan*, *Jembatan Gantung*, *Area Air Terjun*).
- **Kontrol Permainan:**
  - **Keyboard (Laptop):** `←` / `A` (kiri), `→` / `D` (kanan), `↑` / `Space` / `W` (lompat), `↓` / `S` (slide / fast-fall), `Esc` / `P` (pause).
  - **Touchscreen (Smartphone):** Swipe kiri, kanan, atas, bawah.
- **Sistem Nyawa & Power-Up:** 3 nyawa hati dengan perlindungan kedipan pasca-tabrakan, serta 5 power-up (*Magnet*, *Shield*, *Double Coin*, *Speed Boost*, *Jump Boost*).
- **Rumus Skor Akhir Game 3D:**
  `Skor Akhir = Skor Jarak (10 poin / 10m) + Skor Koin (5 poin / koin) + Skor Jawaban Benar (100 poin / soal) + Bonus Misi (200 poin) + Bonus Level (300 poin)`.

### Demo Kode Room (ASALink Arena)
| Kode | Pelajaran | Kelas |
|---|---|---|
| `482 913` | Speed Clash Matematika · Bab 3 | Bu Sari |
| `719 204` | Duel Biologi · Sistem Gerak | Pak Hendra |

---

## Teknologi

| Komponen | Teknologi |
|---|---|
| Framework | React 18 + TypeScript |
| Engine 3D | Three.js (WebGL) + Web Audio API |
| Styling | Tailwind CSS v3 |
| Animasi | Framer Motion |
| Ikon | Lucide React |
| Konfeti | canvas-confetti |
| Bundler | Vite |
| Font | Plus Jakarta Sans (judul), Inter (isi), JetBrains Mono (kode room) |

---

## Struktur Folder

```
src/
├── components/     # Komponen UI bersama & UI game 3D
│   ├── BottomNav.tsx       — Navigasi bawah 4 tab
│   ├── CircularTimer.tsx   — Timer hitung mundur melingkar
│   ├── DolanLogo.tsx       — Logo DOLAN + badge UNUHA
│   ├── FloatingShapes.tsx  — Dekorasi kotak melayang (Splash & Arena)
│   ├── NotificationModal.tsx — Panel notifikasi slide-up
│   ├── QrScannerModal.tsx  — Simulasi pemindai QR smartboard
│   ├── SkeletonHome.tsx    — Loading skeleton Beranda
│   └── game/
│       ├── CharacterPreview3D.tsx — Pratinjau 3D karakter berputar
│       ├── GameHud.tsx            — HUD nyawa, skor, koin, misi, power-up
│       ├── MathReviewModal.tsx    — Modal pembahasan soal matematika
│       ├── RunnerCanvas.tsx       — Kanvas Three.js + kontrol keyboard & swipe
│       └── RunnerResultOverlay.tsx — Layar Game Over & Kemenangan Level
│
├── data/
│   ├── mockData.json       — Mock data lokal (profil, soal, peserta)
│   └── index.ts            — Ekspor data dari JSON
│
├── game/           # Engine & sistem game 3D Endless Runner Adventure
│   ├── RunnerEngine.ts     — Engine Three.js, dunia, rintangan, AABB collision, skor
│   ├── audio.ts            — Synthesizer Web Audio API (musik tema, SFX, hujan, petir)
│   ├── characters.ts       — 4 karakter 3D stylized + animasi skeletal
│   ├── levelConfigs.ts     — Konfigurasi 5 level per dunia (termasuk Boss Level 5)
│   ├── mathQuestions.ts    — Bank soal SMA (Barisan & Deret, Fungsi, Bangun Datar, Statistika)
│   ├── storage.ts          — Persistensi localStorage (koin, XP, karakter, level, riwayat)
│   ├── textures.ts         — Tekstur jalan, jembatan, air, & papan soal prosedural
│   ├── types.ts            — Tipe TypeScript game 3D
│   └── worlds.ts           — Definisi 5 dunia & 5 area Rainy Mountain Adventure
│
├── hooks/
│   ├── useConfetti.ts      — Efek konfeti (jawaban benar, podium, & kemenangan 3D)
│   ├── useCountUp.ts       — Animasi angka menghitung naik
│   ├── useHaptics.ts       — Haptic feedback (Vibration API)
│   └── useQuizEngine.ts    — Engine kuis (timer, skor, peringkat simulasi)
│
├── screens/
│   ├── SplashScreen.tsx
│   ├── HomeScreen.tsx
│   ├── PracticeScreen.tsx
│   ├── RunnerGameScreen.tsx
│   ├── LeaderboardTabScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── JoinRoomScreen.tsx
│   ├── QuizQuestionScreen.tsx
│   ├── QuestionResultScreen.tsx
│   └── QuizSummaryScreen.tsx
│
├── theme/
│   └── tokens.ts           — Design token terpusat (warna, gradien, spacing, radius)
│
└── types/
    └── dolan.ts            — Definisi tipe TypeScript seluruh entitas aplikasi
```

---

## Desain

### Palet Warna
| Peran | Warna | Hex |
|---|---|---|
| Biru utama | Primary | `#2563EB` |
| Biru langit | Bright | `#3B82F6` |
| Arena gelap | Night | `#0B1B4D` |
| Aksen cyan | Sync | `#22D3EE` |
| Poin emas | Gold | `#FBBF24` |
| Aksi utama | Orange | `#F97316` |
| Jawaban A | Periwinkle | `#818CF8` |
| Jawaban B | Kuning | `#FDBA74` |
| Jawaban C | Mint | `#5EEAD4` |
| Jawaban D | Pink | `#F9A8D4` |
| Benar | Hijau mint | `#34D399` |
| Salah | Merah lembut | `#FB7185` |

---

## Cara Menjalankan

### Prasyarat
- Node.js 18+ dan npm

### Langkah

1. Masuk ke direktori proyek:
   ```bash
   cd dolan
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan (hot-reload):
   ```bash
   npm run dev
   ```
   Buka `http://localhost:5173` di browser.

4. Build produksi:
   ```bash
   npm run build
   ```
   Output akan berada di folder `dist/`.

5. Preview hasil build:
   ```bash
   npm run preview
   ```

---

## Aksesibilitas

- Kontras teks memenuhi standar WCAG AA
- Area sentuh minimal 44×44 px untuk seluruh tombol
- Label `aria-label` pada semua elemen interaktif
- Dukungan `prefers-reduced-motion` pada efek konfeti
- Atribut `role` dan `aria-current` pada navigasi

---

*Dikembangkan oleh Program Studi Pendidikan Teknologi Informasi, Universitas Nurul Huda (UNUHA).*
