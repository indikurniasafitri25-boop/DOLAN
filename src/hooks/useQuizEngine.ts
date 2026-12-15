import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ApiSoalItem,
  kirimJawabanApi,
  mulaiLatihanApi,
} from '../services/api';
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
  initialPeers?: StudentParticipant[];
}

export function useQuizEngine() {
  const [session, setSession] = useState<QuizSessionConfig | null>(null);
  const [percobaanId, setPercobaanId] = useState<number | null>(null);
  const [rawSoalList, setRawSoalList] = useState<ApiSoalItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isLocked, setIsLocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);
  const [lastOutcome, setLastOutcome] = useState<AnswerOutcome | null>(null);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [peers, setPeers] = useState<StudentParticipant[]>([]);

  const currentQuestion = session?.chapter.questions[currentIndex] ?? null;

  const startSession = useCallback(async (config: QuizSessionConfig) => {
    const apiData = await mulaiLatihanApi(config.chapter.id);
    const updatedChapter: Chapter = {
      ...config.chapter,
      questions: apiData.questions,
      totalQuestions: apiData.questions.length,
    };

    const firstTime = apiData.questions[0]?.timeLimitSec ?? 30;
    setPercobaanId(apiData.percobaanId);
    setRawSoalList(apiData.rawSoal);
    setSession({ ...config, chapter: updatedChapter });
    setCurrentIndex(0);
    setTimeLeft(firstTime);
    setIsLocked(false);
    setIsSubmitting(false);
    setSelectedKey(null);
    setTotalPoints(0);
    setStreak(0);
    setBestStreak(0);
    setOutcomes([]);
    setLastOutcome(null);
    setIsTimerPaused(false);
    setPeers(config.initialPeers ?? []);
  }, []);

  const submitAnswer = useCallback(
    async (choice: OptionKey | null) => {
      if (!currentQuestion || isLocked || isSubmitting || !session) return;

      setIsLocked(true);
      setIsSubmitting(true);
      setIsTimerPaused(true);
      setSelectedKey(choice);

      const isTimeout = choice === null;
      const timeSpentSec = Math.max(1, currentQuestion.timeLimitSec - timeLeft);
      const waktuMs = timeSpentSec * 1000;
      const rawSoal = rawSoalList[currentIndex];

      let isCorrect = false;
      let earnedPoints = 0;
      let correctKey: OptionKey = 'A';
      let explanation = '';

      try {
        if (percobaanId && rawSoal) {
          const chosenOpt = rawSoal.opsi.find((o) => o.huruf === choice);
          const payload =
            rawSoal.tipe === 'isian'
              ? { soalId: rawSoal.id, isian: choice || '-', waktuMs }
              : {
                  soalId: rawSoal.id,
                  opsiId: chosenOpt ? chosenOpt.id : rawSoal.opsi[0]?.id,
                  waktuMs,
                };

          const res = await kirimJawabanApi(percobaanId, payload);
          isCorrect = !isTimeout && res.benar;
          earnedPoints = isTimeout ? 0 : res.poin;
          correctKey = res.kunciHuruf || 'A';
          explanation = res.pembahasan || `Jawaban benar: ${res.kunciTeks}`;

          setSession((prev) => {
            if (!prev) return prev;
            const updatedQuestions = [...prev.chapter.questions];
            updatedQuestions[currentIndex] = {
              ...updatedQuestions[currentIndex],
              correctKey,
              explanation,
            };
            return {
              ...prev,
              chapter: { ...prev.chapter, questions: updatedQuestions },
            };
          });
        }
      } catch (err) {
        console.error('Gagal kirim jawaban ke API:', err);
      } finally {
        setIsSubmitting(false);
      }

      const nextStreak = isCorrect ? streak + 1 : 0;
      const basePoints = isCorrect ? 10 : 0;
      const speedBonus = isCorrect ? Math.max(0, earnedPoints - 10) : 0;

      const outcome: AnswerOutcome = {
        questionIndex: currentIndex,
        selectedKey: choice,
        isCorrect,
        isTimeout,
        basePoints,
        speedBonus,
        streakBonus: 0,
        earnedPoints,
        timeSpentSec,
        currentStreak: nextStreak,
      };

      setTotalPoints((prev) => prev + earnedPoints);
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      setLastOutcome(outcome);
      setOutcomes((prev) => {
        const filtered = prev.filter(
          (item) => item.questionIndex !== currentIndex
        );
        return [...filtered, outcome];
      });
    },
    [
      currentIndex,
      currentQuestion,
      isLocked,
      isSubmitting,
      percobaanId,
      rawSoalList,
      session,
      streak,
      timeLeft,
    ]
  );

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

  useEffect(() => {
    if (session && currentQuestion && timeLeft === 0 && !isLocked) {
      submitAnswer(null);
    }
  }, [session, currentQuestion, timeLeft, isLocked, submitAnswer]);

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

  const replayCurrentQuestion = useCallback(() => {
    if (!currentQuestion) return;
    setTimeLeft(currentQuestion.timeLimitSec);
    setIsLocked(false);
    setSelectedKey(null);
    setIsTimerPaused(false);
  }, [currentQuestion]);

  const leaderboard = useMemo<StudentParticipant[]>(() => {
    const nickname = session?.nickname.trim() || 'Siswa';
    const initials =
      nickname
        .split(' ')
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
        .slice(0, 2) || 'SW';

    const answeredCount = outcomes.length;
    const correctCount = outcomes.filter((o) => o.isCorrect).length;
    const userAccuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    const others = peers.filter((p) => !p.isUser);
    const userRow: StudentParticipant = {
      id: 'user-current',
      name: nickname,
      initials,
      className: 'Kelas Saya',
      points: totalPoints,
      streak,
      accuracy: userAccuracy,
      isUser: true,
      avatarColor: '#22D3EE',
    };

    return [...others, userRow].sort((a, b) => b.points - a.points);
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