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
import { SplashScreen } from './screens/SplashScreen';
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

    // Sesi selesai: perbarui poin mingguan dan progres bab
    if (quiz.session) {
      setProfile((prev) => ({
        ...prev,
        weeklyPoints: prev.weeklyPoints + quiz.totalPoints,
      }));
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

  const unreadCount = notifications.filter((n) => n.unread).length;
  const showBottomNav = TAB_SCREENS.includes(screen);
  const liveHeroRoom = arenaRooms[0];

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 flex items-center justify-center sm:p-4">
      {/* Frame Mobile 390x844 responsif */}
      <main
        aria-label="Aplikasi DOLAN"
        className="relative w-full h-[100dvh] sm:w-[390px] sm:h-[844px] sm:max-h-[94dvh] sm:rounded-[38px] sm:border-[6px] sm:border-slate-800 bg-[#F4F7FF] overflow-hidden shadow-[0_24px_80px_rgba(37,99,235,0.28)] flex flex-col"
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
                  chapters={chaptersState}
                  onStartPractice={handleStartPractice}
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
