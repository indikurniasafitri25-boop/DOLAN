import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BottomNav } from './components/BottomNav';
import { NotificationModal } from './components/NotificationModal';
import {
  arenaRooms,
  chapters as initialChapters,
  classmates,
  initialNotifications,
  studentProfile as initialProfile,
} from './data';
import { useHaptics } from './hooks/useHaptics';
import { useQuizEngine } from './hooks/useQuizEngine';
import { HomeScreen } from './screens/HomeScreen';
import { JoinRoomScreen } from './screens/JoinRoomScreen';
import { LeaderboardTabScreen } from './screens/LeaderboardTabScreen';
import { PracticeScreen } from './screens/PracticeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { QuestionResultScreen } from './screens/QuestionResultScreen';
import { QuizQuestionScreen } from './screens/QuizQuestionScreen';
import { QuizSummaryScreen } from './screens/QuizSummaryScreen';
import { RunnerGameScreen } from './screens/RunnerGameScreen';
import { SplashScreen } from './screens/SplashScreen';
import { CHARACTER_MAP } from './game/characters';
import {
  applyRunResultToSave,
  loadRunnerSave,
  saveRunnerData,
} from './game/storage';
import {
  CharacterId,
  RunnerSaveData,
  RunnerSessionResult,
  WorldId,
} from './game/types';
import { WORLD_MAP } from './game/worlds';
import { OptionKey } from './theme/tokens';
import {
  ArenaRoom,
  Chapter,
  NotificationItem,
  ScreenName,
  StudentProfile,
} from './types/dolan';

const TAB_SCREENS: ScreenName[] = ['home', 'practice', 'leaderboardTab', 'profile'];

export function App() {
  const [screen, setScreen] = useState<ScreenName>('splash');
  const [isHomeLoading, setIsHomeLoading] = useState(true);
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [chaptersState, setChaptersState] = useState<Chapter[]>(initialChapters);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [prefilledRoomCode, setPrefilledRoomCode] = useState('482913');
  const [runnerSave, setRunnerSave] = useState<RunnerSaveData>(() => loadRunnerSave());
  const [runnerTarget, setRunnerTarget] = useState<{ worldId: WorldId; level: number }>({
    worldId: 'ancient-canyon',
    level: 1,
  });
  const [isWideDesktopRunner, setIsWideDesktopRunner] = useState(false);

  const { triggerHaptic } = useHaptics();
  const quiz = useQuizEngine();

  // Simulasi skeleton loading singkat saat pertama masuk Beranda
  useEffect(() => {
    if (screen === 'home' && isHomeLoading) {
      const id = window.setTimeout(() => setIsHomeLoading(false), 450);
      return () => window.clearTimeout(id);
    }
  }, [screen, isHomeLoading]);

  const handleSplashComplete = useCallback(() => {
    setScreen((prev) => (prev === 'splash' ? 'home' : prev));
  }, []);

  const handleOpenJoinRoom = useCallback(
    (code = '482913') => {
      triggerHaptic('tap');
      setPrefilledRoomCode(code);
      setScreen('joinRoom');
    },
    [triggerHaptic]
  );

  const handleJoinHeroRoom = useCallback(
    (room: ArenaRoom) => {
      handleOpenJoinRoom(room.code);
    },
    [handleOpenJoinRoom]
  );

  const handleJoinArenaSuccess = useCallback(
    (room: ArenaRoom, nickname: string) => {
      const targetChapter =
        chaptersState.find((c) => c.id === room.chapterId) ?? chaptersState[0];
      triggerHaptic('success');
      quiz.startSession({
        mode: 'arena',
        chapter: targetChapter,
        nickname,
        room,
      });
      setScreen('question');
    },
    [chaptersState, quiz, triggerHaptic]
  );

  const handleStartPractice = useCallback(
    (chapter: Chapter) => {
      triggerHaptic('tap');
      quiz.startSession({
        mode: 'practice',
        chapter,
        nickname: profile.name,
      });
      setScreen('question');
    },
    [profile.name, quiz, triggerHaptic]
  );

  const handleSelectOption = useCallback(
    (key: OptionKey) => {
      if (!quiz.currentQuestion || quiz.isLocked) return;
      const isRight = key === quiz.currentQuestion.correctKey;
      triggerHaptic(isRight ? 'success' : 'error');
      quiz.submitAnswer(key);
    },
    [quiz, triggerHaptic]
  );

  const handleAdvanceToResult = useCallback(() => {
    triggerHaptic('tap');
    setScreen('result');
  }, [triggerHaptic]);

  const handleNextQuestion = useCallback(() => {
    triggerHaptic('tap');
    const hasMore = quiz.nextQuestion();
    if (hasMore) {
      setScreen('question');
      return;
    }

    // Sesi selesai: perbarui poin mingguan, peringkat kelas, dan progres bab
    if (quiz.session) {
      setProfile((prev) => {
        const nextWeeklyPoints = prev.weeklyPoints + quiz.totalPoints;
        const higherCount = classmates.filter((c) => c.points > nextWeeklyPoints).length;
        return {
          ...prev,
          weeklyPoints: nextWeeklyPoints,
          classRank: higherCount + 1,
        };
      });
      setChaptersState((prev) =>
        prev.map((chap) =>
          chap.id === quiz.session?.chapter.id
            ? {
                ...chap,
                completedQuestions: chap.totalQuestions,
                statusLabel: `selesai ${chap.totalQuestions}/${chap.totalQuestions}`,
              }
            : chap
        )
      );
    }
    setScreen('summary');
  }, [quiz, triggerHaptic]);

  const handleReplayQuestion = useCallback(() => {
    triggerHaptic('tap');
    quiz.replayCurrentQuestion();
    setScreen('question');
  }, [quiz, triggerHaptic]);

  const handlePlayAgain = useCallback(() => {
    if (!quiz.session) {
      setScreen('home');
      return;
    }
    triggerHaptic('tap');
    quiz.startSession(quiz.session);
    setScreen('question');
  }, [quiz, triggerHaptic]);

  const handleGoHome = useCallback(() => {
    triggerHaptic('tap');
    setScreen('home');
  }, [triggerHaptic]);

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const handleStartRunner = useCallback(
    (worldId: WorldId, level: number) => {
      triggerHaptic('tap');
      setRunnerTarget({ worldId, level });
      setScreen('runner');
    },
    [triggerHaptic]
  );

  const handleUnlockOrSelectCharacter = useCallback(
    (characterId: CharacterId) => {
      triggerHaptic('tap');
      setRunnerSave((prev) => {
        if (prev.unlockedCharacters.includes(characterId)) {
          const next = { ...prev, selectedCharacter: characterId };
          saveRunnerData(next);
          return next;
        }
        const cost = CHARACTER_MAP[characterId].cost;
        if (prev.coins < cost) return prev;
        const next: RunnerSaveData = {
          ...prev,
          coins: prev.coins - cost,
          unlockedCharacters: [...prev.unlockedCharacters, characterId],
          selectedCharacter: characterId,
        };
        saveRunnerData(next);
        return next;
      });
    },
    [triggerHaptic]
  );

  const handleChangeRunnerAudio = useCallback((volume: number, muted: boolean) => {
    setRunnerSave((prev) => {
      const next = { ...prev, audioVolume: volume, audioMuted: muted };
      saveRunnerData(next);
      return next;
    });
  }, []);

  const handleRunnerFinished = useCallback((result: RunnerSessionResult) => {
    const worldName = WORLD_MAP[result.worldId].name;
    setRunnerSave((prev) => applyRunResultToSave(prev, result, worldName));

    // Hubungkan skor 3D Runner dengan sistem poin & peringkat kelas DOLAN
    const leaderboardPoints = Math.max(5, Math.round(result.scoreBreakdown.totalScore / 10));
    setProfile((prev) => {
      const nextWeeklyPoints = prev.weeklyPoints + leaderboardPoints;
      const higherCount = classmates.filter((c) => c.points > nextWeeklyPoints).length;
      return {
        ...prev,
        weeklyPoints: nextWeeklyPoints,
        classRank: higherCount + 1,
      };
    });
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const showBottomNav = TAB_SCREENS.includes(screen);
  const liveHeroRoom = arenaRooms[0];
  const useWideFrame = screen === 'runner' && isWideDesktopRunner;

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 flex flex-col items-center justify-center sm:p-4 gap-2.5">
      {screen === 'runner' && (
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300">
          <button
            type="button"
            onClick={() => setIsWideDesktopRunner((v) => !v)}
            className="min-h-[36px] px-3.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-300 transition-colors"
          >
            {isWideDesktopRunner ? 'Ubah ke Frame Mobile (390×844)' : 'Perluas Tampilan Laptop'}
          </button>
        </div>
      )}
      {/* Frame Mobile 390x844 responsif */}
      <main
        aria-label="Aplikasi DOLAN"
        className={`relative w-full h-[100dvh] ${
          useWideFrame ? 'sm:w-[760px] sm:h-[600px]' : 'sm:w-[390px] sm:h-[844px]'
        } sm:max-h-[92dvh] sm:rounded-[38px] sm:border-[6px] sm:border-slate-800 bg-[#F4F7FF] overflow-hidden shadow-[0_24px_80px_rgba(37,99,235,0.28)] flex flex-col transition-all duration-300`}
      >
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="h-full w-full"
            >
              {screen === 'splash' && (
                <SplashScreen onComplete={handleSplashComplete} />
              )}

              {screen === 'home' && (
                <HomeScreen
                  isLoading={isHomeLoading}
                  profile={profile}
                  liveRoom={liveHeroRoom}
                  chapters={chaptersState}
                  unreadCount={unreadCount}
                  onOpenNotifications={() => setIsNotifOpen(true)}
                  onJoinHeroRoom={handleJoinHeroRoom}
                  onOpenJoinRoom={() => handleOpenJoinRoom('')}
                  onStartPractice={handleStartPractice}
                  onViewAllPractice={() => setScreen('practice')}
                />
              )}

              {screen === 'practice' && (
                <PracticeScreen
                  saveData={runnerSave}
                  chapters={chaptersState}
                  onStartRunner={handleStartRunner}
                  onUnlockOrSelectCharacter={handleUnlockOrSelectCharacter}
                  onChangeAudio={handleChangeRunnerAudio}
                  onStartClassicPractice={handleStartPractice}
                />
              )}

              {screen === 'runner' && (
                <RunnerGameScreen
                  worldId={runnerTarget.worldId}
                  level={runnerTarget.level}
                  characterId={runnerSave.selectedCharacter}
                  highestLevelReached={runnerSave.highestLevelReached}
                  audioVolume={runnerSave.audioVolume}
                  audioMuted={runnerSave.audioMuted}
                  onChangeAudio={handleChangeRunnerAudio}
                  onSelectRunTarget={handleStartRunner}
                  onRunFinished={handleRunnerFinished}
                  onExitToMenu={() => setScreen('practice')}
                />
              )}

              {screen === 'leaderboardTab' && (
                <LeaderboardTabScreen
                  profile={profile}
                  classmates={classmates}
                />
              )}

              {screen === 'profile' && (
                <ProfileScreen
                  profile={profile}
                  onReplaySplash={() => {
                    setIsHomeLoading(true);
                    setScreen('splash');
                  }}
                />
              )}

              {screen === 'joinRoom' && (
                <JoinRoomScreen
                  defaultNickname={profile.name}
                  initialCode={prefilledRoomCode}
                  onBack={handleGoHome}
                  onJoinSuccess={handleJoinArenaSuccess}
                />
              )}

              {screen === 'question' &&
                quiz.session &&
                quiz.currentQuestion && (
                  <QuizQuestionScreen
                    mode={quiz.session.mode}
                    subjectTitle={quiz.session.chapter.title}
                    nickname={quiz.session.nickname}
                    questionIndex={quiz.currentIndex}
                    totalQuestions={quiz.session.chapter.questions.length}
                    question={quiz.currentQuestion}
                    timeLeft={quiz.timeLeft}
                    totalPoints={quiz.totalPoints}
                    streak={quiz.streak}
                    isLocked={quiz.isLocked}
                    selectedKey={quiz.selectedKey}
                    lastOutcome={quiz.lastOutcome}
                    onSelectOption={handleSelectOption}
                    onAdvanceToResult={handleAdvanceToResult}
                    onExitQuiz={handleGoHome}
                  />
                )}

              {screen === 'result' &&
                quiz.session &&
                quiz.currentQuestion &&
                quiz.lastOutcome && (
                  <QuestionResultScreen
                    mode={quiz.session.mode}
                    questionIndex={quiz.currentIndex}
                    totalQuestions={quiz.session.chapter.questions.length}
                    question={quiz.currentQuestion}
                    outcome={quiz.lastOutcome}
                    totalPoints={quiz.totalPoints}
                    userRank={quiz.userRank}
                    onNextQuestion={handleNextQuestion}
                    onReplayQuestion={handleReplayQuestion}
                  />
                )}

              {screen === 'summary' && quiz.session && (
                <QuizSummaryScreen
                  mode={quiz.session.mode}
                  title={
                    quiz.session.room?.title ??
                    `${quiz.session.chapter.subject} · ${quiz.session.chapter.title}`
                  }
                  leaderboard={quiz.leaderboard}
                  totalPoints={quiz.totalPoints}
                  correctCount={quiz.outcomes.filter((o) => o.isCorrect).length}
                  totalQuestions={quiz.session.chapter.questions.length}
                  bestStreak={quiz.bestStreak}
                  onPlayAgain={handlePlayAgain}
                  onGoHome={handleGoHome}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {showBottomNav && (
          <BottomNav
            activeScreen={screen}
            onNavigate={(next) => {
              triggerHaptic('tap');
              setScreen(next);
            }}
          />
        )}

        <NotificationModal
          isOpen={isNotifOpen}
          notifications={notifications}
          onClose={() => setIsNotifOpen(false)}
          onMarkAllRead={handleMarkAllRead}
        />
      </main>
    </div>
  );
}

export default App;
