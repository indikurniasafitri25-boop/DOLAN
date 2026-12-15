import { useCallback, useEffect, useMemo, useState } from 'react';
import { classmates } from '../data';
import { OptionKey } from '../theme/tokens';
import {
  AnswerOutcome,
  ArenaRoom,
  Chapter,
  QuizMode,
  StudentParticipant,
} from '../types/dolan';

interface QuizSessionConfig {
  mode: QuizMode;
  chapter: Chapter;
  nickname: string;
  room?: ArenaRoom;
}

/**
 * Engine terpusat untuk mengelola state kuis (ASALink Arena & Latihan Mandiri):
 * timer, skor (100 dasar + maks 50 kecepatan + bonus streak), dan peringkat simulasi real-time.
 */
export function useQuizEngine() {
  const [session, setSession] = useState<QuizSessionConfig | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const [isLocked, setIsLocked] = useState(false);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);
  const [lastOutcome, setLastOutcome] = useState<AnswerOutcome | null>(null);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [peers, setPeers] = useState<StudentParticipant[]>([]);
  const [peersSnapshot, setPeersSnapshot] = useState<StudentParticipant[] | null>(null);

  const currentQuestion = session?.chapter.questions[currentIndex] ?? null;

  // Inisialisasi sesi kuis baru
  const startSession = useCallback((config: QuizSessionConfig) => {
    const firstTime = config.chapter.questions[0]?.timeLimitSec ?? 18;
    const initialPeers = classmates.map((c) => ({
      ...c,
      points: 0,
      streak: 0,
    }));
    setSession(config);
    setCurrentIndex(0);
    setTimeLeft(firstTime);
    setIsLocked(false);
    setSelectedKey(null);
    setTotalPoints(0);
    setStreak(0);
    setBestStreak(0);
    setOutcomes([]);
    setLastOutcome(null);
    setIsTimerPaused(false);

    // Siapkan peserta simulasi mulai dari 0 poin agar naik bertahap tiap soal
    setPeers(initialPeers);
    setPeersSnapshot(initialPeers);
  }, []);

  // Simulasikan poin teman sekelas tiap soal agar peringkat berubah secara real-time
  const advancePeerScores = useCallback(
    (questionIndex: number) => {
      setPeersSnapshot(peers);
      setPeers((prev) =>
        prev.map((peer, idx) => {
          // Faktor deterministik ringan + variasi agar terasa dinamis tiap soal
          const seed = (questionIndex * 7 + idx * 13) % 10;
          const getsRight = seed < (idx < 2 ? 8 : 6);
          if (!getsRight) {
            return { ...peer, streak: 0 };
          }
          const peerSpeed = 18 + ((idx * 11 + questionIndex * 5) % 30);
          const nextStreak = peer.streak + 1;
          const peerStreakBonus = nextStreak >= 2 ? Math.min((nextStreak - 1) * 10, 30) : 0;
          return {
            ...peer,
            points: peer.points + 100 + peerSpeed + peerStreakBonus,
            streak: nextStreak,
          };
        })
      );
    },
    [peers]
  );

  // Hitung jawaban siswa
  const submitAnswer = useCallback(
    (choice: OptionKey | null) => {
      if (!currentQuestion || isLocked) return;

      setIsLocked(true);
      setIsTimerPaused(true);
      setSelectedKey(choice);

      const isTimeout = choice === null;
      const isCorrect = !isTimeout && choice === currentQuestion.correctKey;
      const timeSpentSec = Math.max(1, currentQuestion.timeLimitSec - timeLeft);

      let basePoints = 0;
      let speedBonus = 0;
      let streakBonus = 0;
      let nextStreak = 0;

      if (isCorrect) {
        basePoints = 100;
        speedBonus = Math.min(
          50,
          Math.max(5, Math.round((timeLeft / currentQuestion.timeLimitSec) * 50))
        );
        nextStreak = streak + 1;
        streakBonus = nextStreak >= 2 ? Math.min((nextStreak - 1) * 15, 45) : 0;
      }

      const earnedPoints = basePoints + speedBonus + streakBonus;

      const outcome: AnswerOutcome = {
        questionIndex: currentIndex,
        selectedKey: choice,
        isCorrect,
        isTimeout,
        basePoints,
        speedBonus,
        streakBonus,
        earnedPoints,
        timeSpentSec,
        currentStreak: nextStreak,
      };

      setTotalPoints((prev) => prev + earnedPoints);
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      setLastOutcome(outcome);
      setOutcomes((prev) => {
        const filtered = prev.filter((item) => item.questionIndex !== currentIndex);
        return [...filtered, outcome];
      });

      advancePeerScores(currentIndex);
    },
    [advancePeerScores, currentIndex, currentQuestion, isLocked, streak, timeLeft]
  );

  // Timer hitung mundur per detik saat layar soal aktif
  useEffect(() => {
    if (!session || !currentQuestion || isLocked || isTimerPaused) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [session, currentQuestion, isLocked, isTimerPaused]);

  // Jika waktu menyentuh 0 dan belum terkunci, catat sebagai waktu habis
  useEffect(() => {
    if (session && currentQuestion && timeLeft === 0 && !isLocked) {
      submitAnswer(null);
    }
  }, [session, currentQuestion, timeLeft, isLocked, submitAnswer]);

  // Lanjut ke soal berikutnya (atau kembalikan false jika kuis sudah selesai)
  const nextQuestion = useCallback((): boolean => {
    if (!session) return false;
    const nextIdx = currentIndex + 1;
    if (nextIdx >= session.chapter.questions.length) {
      return false;
    }

    const nextQ = session.chapter.questions[nextIdx];
    setCurrentIndex(nextIdx);
    setTimeLeft(nextQ.timeLimitSec);
    setIsLocked(false);
    setSelectedKey(null);
    setIsTimerPaused(false);
    return true;
  }, [currentIndex, session]);

  // Simulasi "Kembali ke soal (simulasi)" dari layar hasil
  const replayCurrentQuestion = useCallback(() => {
    if (!currentQuestion) return;
    // Kembalikan poin, streak, dan skor teman sebelum soal ini dijawab agar simulasi adil
    if (lastOutcome && lastOutcome.questionIndex === currentIndex) {
      const remainingOutcomes = outcomes.filter((o) => o.questionIndex !== currentIndex);
      const prevOutcome = remainingOutcomes.find((o) => o.questionIndex === currentIndex - 1);
      const restoredBestStreak = remainingOutcomes.reduce(
        (max, o) => Math.max(max, o.currentStreak),
        0
      );

      setTotalPoints((prev) => Math.max(0, prev - lastOutcome.earnedPoints));
      setStreak(prevOutcome?.currentStreak ?? 0);
      setBestStreak(restoredBestStreak);
      setOutcomes(remainingOutcomes);
      setLastOutcome(null);
      if (peersSnapshot) {
        setPeers(peersSnapshot);
      }
    }
    setTimeLeft(currentQuestion.timeLimitSec);
    setIsLocked(false);
    setSelectedKey(null);
    setIsTimerPaused(false);
  }, [currentIndex, currentQuestion, lastOutcome, outcomes, peersSnapshot]);

  // Gabungkan siswa saat ini dengan daftar peserta simulasi untuk papan peringkat
  const leaderboard = useMemo<StudentParticipant[]>(() => {
    const nickname = session?.nickname.trim() || 'Rara';
    const initials = nickname
      .split(' ')
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2) || 'RA';

    const answeredCount = outcomes.length;
    const correctCount = outcomes.filter((o) => o.isCorrect).length;
    const userAccuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    const userRow: StudentParticipant = {
      id: 'user-current',
      name: nickname,
      initials,
      className: 'XI IPA 2',
      points: totalPoints,
      streak,
      accuracy: userAccuracy,
      isUser: true,
      avatarColor: '#22D3EE',
    };

    return [...peers, userRow].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return a.isUser ? -1 : 1;
    });
  }, [outcomes, peers, session?.nickname, streak, totalPoints]);

  const userRank = useMemo(() => {
    const idx = leaderboard.findIndex((p) => p.isUser);
    return idx >= 0 ? idx + 1 : 1;
  }, [leaderboard]);

  const pauseTimer = useCallback((paused: boolean) => {
    setIsTimerPaused(paused);
  }, []);

  return {
    session,
    currentIndex,
    currentQuestion,
    timeLeft,
    isLocked,
    selectedKey,
    totalPoints,
    streak,
    bestStreak,
    outcomes,
    lastOutcome,
    leaderboard,
    userRank,
    startSession,
    submitAnswer,
    nextQuestion,
    replayCurrentQuestion,
    pauseTimer,
  };
}
