import rawData from './mockData.json';
import {
  ArenaRoom,
  Chapter,
  NotificationItem,
  StudentParticipant,
  StudentProfile,
} from '../types/dolan';

export const studentProfile: StudentProfile = rawData.studentProfile as StudentProfile;
export const initialNotifications: NotificationItem[] = rawData.notifications as NotificationItem[];
export const arenaRooms: ArenaRoom[] = rawData.arenaRooms as ArenaRoom[];
export const classmates: StudentParticipant[] = rawData.classmates as StudentParticipant[];
export const chapters: Chapter[] = rawData.chapters as Chapter[];
