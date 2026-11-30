# DOLAN — Digital Olah Logika Ajar Nusantara

Aplikasi belajar interaktif berbahasa Indonesia untuk siswa SMA dengan dua mode utama: **Latihan Mandiri** dan kuis langsung **ASALink Arena** yang terhubung ke smartboard guru menggunakan kode room 6 digit.

Dikembangkan oleh **Pendidikan Teknologi Informasi Universitas Nurul Huda (UNUHA)**.

---

## Fitur Utama

### Layar & Navigasi
| Layar | Deskripsi |
|---|---|
| **Splash** | Logo DOLAN dengan animasi scale & fade, progress bar halus, dan identitas UNUHA |
| **Beranda** | Header profil, kartu hero live room, 3 statistik (poin, peringkat, akurasi), daftar latihan |
| **Latihan** | Filter mata pelajaran (Semua / Matematika / Biologi), semua bab dengan progres |
| **Peringkat** | Papan peringkat mingguan kelas dengan podium visual |
| **Profil** | Identitas siswa, lencana belajar, dan kredit UNUHA |
| **Join Room** | Input kode room 6 digit, nama panggilan, dan simulasi pindai QR smartboard |
| **Menjawab Soal** | Timer melingkar, 4 opsi berwarna, bonus kecepatan + streak, efek getar |
| **Hasil per Soal** | Poin diperoleh, peringkat, pembahasan langkah demi langkah |
| **Papan Akhir** | Podium top 3 + daftar peringkat + animasi konfeti |

### Mekanisme Poin
- **Dasar:** 100 poin untuk setiap jawaban benar
- **Bonus kecepatan:** hingga +50 poin (proporsional dengan sisa waktu)
- **Bonus streak:** +15 per jawaban beruntun benar (maksimum +45), ditampilkan dengan ikon api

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
├── components/     # Komponen UI bersama
│   ├── BottomNav.tsx       — Navigasi bawah 4 tab
│   ├── CircularTimer.tsx   — Timer hitung mundur melingkar
│   ├── DolanLogo.tsx       — Logo DOLAN + badge UNUHA
│   ├── FloatingShapes.tsx  — Dekorasi kotak melayang (Splash & Arena)
│   ├── NotificationModal.tsx — Panel notifikasi slide-up
│   ├── QrScannerModal.tsx  — Simulasi pemindai QR smartboard
│   └── SkeletonHome.tsx    — Loading skeleton Beranda
│
├── data/
│   ├── mockData.json       — Mock data lokal (profil, soal, peserta)
│   └── index.ts            — Ekspor data dari JSON
│
├── hooks/
│   ├── useConfetti.ts      — Efek konfeti (jawaban benar & podium)
│   ├── useCountUp.ts       — Animasi angka menghitung naik
│   ├── useHaptics.ts       — Haptic feedback (Vibration API)
│   └── useQuizEngine.ts    — Engine kuis (timer, skor, peringkat simulasi)
│
├── screens/
│   ├── SplashScreen.tsx
│   ├── HomeScreen.tsx
│   ├── PracticeScreen.tsx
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
