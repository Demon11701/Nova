import Dexie, { type EntityTable } from 'dexie';

export interface JournalEntry {
  id?: number;
  date: string;
  timestamp: number;
  title: string;
  preview: string;
  tags: string[];
}

export interface MoodEntry {
  id?: number;
  timestamp: number;
  date: string;
  dayName: string;
  energy: number;
  anxiety: number;
  selfEsteem: number;
  motivation: number;
  sociability: number;
}

export interface TaskEntry {
  id?: number;
  timestamp: number;
  title: string;
  description?: string;
  priority: 'Urgente' | 'Chill' | 'Para mañana';
  isCompleted: boolean;
}

export interface DeadlineEntry {
  id?: number;
  timestamp: number;
  title: string;
  dueDate: string;
}

export interface QuickMoodEntry {
  id?: number;
  timestamp: number;
  date: string;   // 'YYYY-MM-DD' for easy daily lookup
  moodId: string; // '1'-'5'
  emoji: string;
  label: string;
}

export interface CustomLetter {
  id?: number;
  timestamp: number;
  mood: string;
  emoji: string;
  title: string;
  content: string;
  bgColor: string;
}

export interface CustomRoutine {
  id?: number;
  period: 'am' | 'pm';
  label: string;
  desc: string;
  emoji: string;
}

export interface MemoryEntry {
  id?: number;
  timestamp: number;
  imageUrl: string;
  caption: string;
  date: string;
  sticker: string;
}

class WellnessDB extends Dexie {
  journalEntries!: EntityTable<JournalEntry, 'id'>;
  moodEntries!: EntityTable<MoodEntry, 'id'>;
  tasks!: EntityTable<TaskEntry, 'id'>;
  deadlines!: EntityTable<DeadlineEntry, 'id'>;
  quickMoodEntries!: EntityTable<QuickMoodEntry, 'id'>;
  customLetters!: EntityTable<CustomLetter, 'id'>;
  customRoutines!: EntityTable<CustomRoutine, 'id'>;
  memories!: EntityTable<MemoryEntry, 'id'>;

  constructor() {
    super('WellnessDB');
    this.version(1).stores({
      journalEntries: '++id, timestamp, date',
      moodEntries: '++id, timestamp, date'
    });
    this.version(2).stores({
      tasks: '++id, timestamp, priority, isCompleted',
      deadlines: '++id, timestamp, dueDate'
    });
    this.version(3).stores({
      quickMoodEntries: '++id, timestamp, date',
      customLetters: '++id, timestamp'
    });
    this.version(4).stores({
      customRoutines: '++id, period'
    });
    this.version(5).stores({
      memories: '++id, timestamp'
    });
  }
}

export const db = new WellnessDB();


