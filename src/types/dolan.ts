import { OptionKey } from '../theme/tokens';

export type ScreenName =
  | 'splash'
  | 'home'
  | 'practice'
  | 'runner'
  | 'leaderboardTab'
  | 'profile'
  | 'joinRoom'
  | 'question'
  | 'result'
  | 'summary';

export type QuizMode = 'arena' | 'practice';

export interface QuestionOption {
  key: OptionKey;
  label: string;
}

export interface Question {
  id: string;
  prompt: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  timeLimitSec: number;
  explanation: string;
}

export interface Chapter {
  id: string;
  subject: 'IPS' | 'Sejarah' | 'Geografi' | 'Sosiologi' | 'Ekonomi' | 'Matematika' | 'Biologi';
  chapterBadge: string;
  title: string;
  totalQuestions: number;
  completedQuestions: number;
  statusLabel: string;
  difficulty: 'Dasar' | 'Menengah' | 'Tantangan';
  questions: Question[];
}

export interface ArenaRoom {
  code: string; // 6 digits without space, e.g. '482913'
  title: string;
  chapterId: string;
  teacherName: string;
  joinedCount: number;
  isLive: boolean;
}

export interface StudentParticipant {
  id: string;
  name: string;
  initials: string;
  className: string;
  points: number;
  streak: number;
  accuracy: number;
  isUser?: boolean;
  avatarColor: string;
}

export interface StudentProfile {
  name: string;
  initials: string;
  className: string;
  school: string;
  weeklyPoints: number;
  weeklyGrowthPercent: number;
  classRank: number;
  classTotalStudents: number;
  accuracy: number;
  streakDays: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  unread: boolean;
}

export interface AnswerOutcome {
  questionIndex: number;
  selectedKey: OptionKey | null; // null if timed out
  isCorrect: boolean;
  isTimeout: boolean;
  basePoints: number;
  speedBonus: number;
  streakBonus: number;
  earnedPoints: number;
  timeSpentSec: number;
  currentStreak: number;
}
