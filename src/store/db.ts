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
  date: string;       // e.g. "Lunes, 12 de Abril"
  dayName: string;    // e.g. "Día raro", "Glow up"
  energy: number;     // 1 to 5
  anxiety: number;    // 1 to 5
  selfEsteem: number; // 1 to 5
  motivation: number; // 1 to 5
  sociability: number;// 1 to 5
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

class WellnessDB extends Dexie {
  journalEntries!: EntityTable<JournalEntry, 'id'>;
  moodEntries!: EntityTable<MoodEntry, 'id'>;
  tasks!: EntityTable<TaskEntry, 'id'>;
  deadlines!: EntityTable<DeadlineEntry, 'id'>;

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
  }
}

export const db = new WellnessDB();
