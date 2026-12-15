import { OptionKey } from '../theme/tokens';
import {
  ArenaRoom,
  Chapter,
  Question,
  QuestionOption,
  StudentParticipant,
  StudentProfile,
} from '../types/dolan';

// Menggunakan localhost untuk browser/emulator, atau ganti dengan IP laptop (mis. http://192.168.1.x:3000/api) saat tes di HP
const BASE_URL = 'http://localhost:3000/api';
const TOKEN_KEY = 'dolan_siswa_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.pesan || `Terjadi kesalahan (${res.status})`);
  }
  return json.data as T;
}

// 1. Login Siswa (POST /mobile/masuk)
export async function loginSiswa(kodeKelas: string, nis: string) {
  const data = await request<{
    token: string;
    siswa: { id: number; nama: string; kelas: string; tim: string };
  }>('/mobile/masuk', {
    method: 'POST',
    body: JSON.stringify({ kodeKelas, nis }),
  });
  setToken(data.token);
  return data;
}

// 2. Beranda Siswa (GET /mobile/beranda)
export async function fetchBeranda() {
  return request<{
    siswa: { id: number; nama: string; kelas: string; tim: string };
    sesiBerlangsung: Array<{
      id: number;
      nama: string;
      template: string;
      mode: string;
      kodeRoom: string;
      mulaiAt: string | null;
      kuisJudul: string;
    }>;
    statistik: {
      jumlahJawaban: number;
      akurasi: number;
      latihanSelesai: number;
      sesiDiikuti: number;
      poinSesi: number;
    };
    latihanTerakhir: Array<{
      percobaanId: number;
      kuisId: number;
      kuisJudul: string;
      skor: number;
    }>;
  }>('/mobile/beranda');
}

// 3. Daftar Kuis Latihan (GET /mobile/latihan) -> Diubah ke tipe Chapter UI
export async function fetchDaftarLatihan(): Promise<Chapter[]> {
  const list = await request<
    Array<{
      id: number;
      judul: string;
      mapel: string;
      bab: string | null;
      kelasSasaran: string | null;
      jumlahSoal: number;
      skorTerakhir: number | null;
    }>
  >('/mobile/latihan');

  return list.map((item) => {
    const isSelesai = item.skorTerakhir !== null;
    const subject: 'Matematika' | 'Biologi' =
      item.mapel.toLowerCase().includes('biologi') ? 'Biologi' : 'Matematika';

    return {
      id: String(item.id),
      subject,
      chapterBadge: item.bab || `Kuis #${item.id}`,
      title: item.judul,
      totalQuestions: item.jumlahSoal,
      completedQuestions: isSelesai ? item.jumlahSoal : 0,
      statusLabel: isSelesai
        ? `skor terakhir ${item.skorTerakhir}`
        : `${item.jumlahSoal} soal tersedia`,
      difficulty: 'Menengah',
      questions: [], // Akan diisi saat klik mulai latihan
    };
  });
}

// 4. Mulai Latihan (POST /mobile/latihan/:kuisId/mulai)
export interface ApiSoalItem {
  id: number;
  tipe: 'pilihan_ganda' | 'benar_salah' | 'isian';
  teks: string;
  bloom: string;
  durasiDetik: number;
  opsi: Array<{ id: number; huruf: OptionKey; teks: string }>;
}

export async function mulaiLatihanApi(kuisId: string) {
  const res = await request<{
    percobaanId: number;
    kuisId: number;
    kuisJudul: string;
    soal: ApiSoalItem[];
  }>(`/mobile/latihan/${kuisId}/mulai`, {
    method: 'POST',
  });

  // Mapping soal API ke format Question UI
  const mappedQuestions: Question[] = res.soal.map((s) => {
    // Jika soal isian (opsi kosong), siapkan 1 opsi placeholder agar UI tidak error
    const options: QuestionOption[] =
      s.opsi.length > 0
        ? s.opsi.map((o) => ({
            key: o.huruf,
            label: o.teks,
          }))
        : [{ key: 'A', label: 'Jawab via isian (lihat pembahasan)' }];

    return {
      id: String(s.id),
      prompt: s.teks,
      options,
      correctKey: 'A', // Kunci asli disembunyikan server sampai dijawab
      timeLimitSec: s.durasiDetik || 30,
      explanation: '',
    };
  });

  return {
    percobaanId: res.percobaanId,
    rawSoal: res.soal,
    questions: mappedQuestions,
  };
}

// 5. Kirim Jawaban ke Server (POST /mobile/latihan/percobaan/:id/jawab)
export async function kirimJawabanApi(
  percobaanId: number,
  payload: { soalId: number; opsiId?: number; isian?: string; waktuMs: number }
) {
  return request<{
    benar: boolean;
    kunciHuruf: OptionKey | null;
    kunciTeks: string;
    pembahasan: string;
    poin: number;
    percobaanSelesai: boolean;
  }>(`/mobile/latihan/percobaan/${percobaanId}/jawab`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// 6. Gabung Sesi Kelas (POST /mobile/sesi/gabung)
export async function gabungSesiApi(kodeRoom: string): Promise<{
  room: ArenaRoom;
  peserta: { tim: string; poin: number };
}> {
  const res = await request<{
    sesi: {
      id: number;
      nama: string;
      template: string;
      mode: string;
      status: string;
      kodeRoom: string;
      jumlahSoal: number;
      kuisJudul: string;
    };
    peserta: { tim: string; poin: number };
  }>('/mobile/sesi/gabung', {
    method: 'POST',
    body: JSON.stringify({ kodeRoom }),
  });

  return {
    room: {
      code: res.sesi.kodeRoom,
      title: `${res.sesi.nama} · ${res.sesi.kuisJudul}`,
      chapterId: String(res.sesi.id),
      teacherName: `Tim ${res.peserta.tim}`,
      joinedCount: res.sesi.jumlahSoal,
      isLive: res.sesi.status === 'berlangsung' || res.sesi.status === 'terjadwal',
    },
    peserta: res.peserta,
  };
}

// 7. Peringkat Kelas (GET /mobile/peringkat)
const AVATAR_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];

export async function fetchPeringkat(
  className: string
): Promise<{ participants: StudentParticipant[]; myRank: number; totalStudents: number }> {
  const res = await request<{
    periode: string;
    siswa: Array<{
      peringkat: number;
      id: number;
      nama: string;
      tim: string;
      poin: number;
      saya: boolean;
    }>;
  }>('/mobile/peringkat?periode=minggu');

  let myRank = 1;
  const participants: StudentParticipant[] = res.siswa.map((s, idx) => {
    if (s.saya) myRank = s.peringkat;
    const initials = s.nama
      .split(' ')
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);

    return {
      id: String(s.id),
      name: s.nama,
      initials: initials || 'SW',
      className: `${className} · Tim ${s.tim}`,
      points: s.poin,
      streak: 0,
      accuracy: 85,
      isUser: s.saya,
      avatarColor: s.saya ? '#22D3EE' : AVATAR_COLORS[idx % AVATAR_COLORS.length],
    };
  });

  return {
    participants,
    myRank,
    totalStudents: participants.length || 1,
  };
}

// Helper membentuk profil siswa untuk UI
export function buildStudentProfile(
  siswa: { nama: string; kelas: string; tim: string },
  statistik: { akurasi: number; poinSesi: number; latihanSelesai: number },
  rank: number,
  totalStudents: number,
  totalWeeklyPoints: number
): StudentProfile {
  const initials = siswa.nama
    .split(' ')
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2);

  return {
    name: siswa.nama,
    initials: initials || 'SW',
    className: `${siswa.kelas} (Tim ${siswa.tim})`,
    school: 'SMA Nusantara · DOLAN',
    weeklyPoints: totalWeeklyPoints,
    weeklyGrowthPercent: 12,
    classRank: rank,
    classTotalStudents: totalStudents,
    accuracy: statistik.akurasi,
    streakDays: Math.max(1, statistik.latihanSelesai),
  };
}