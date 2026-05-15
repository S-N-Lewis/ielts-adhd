export interface User {
  id: number
  level: number
  xp: number
  streak: number
  lastActiveDate: string | null
}

export interface DailyActivity {
  id: number
  date: string
  totalMinutes: number
  xpEarned: number
}

export interface Chunk {
  id: number
  phrase: string
  meaning: string
  source: string
  example: string
  tags: string
  createdAt: string
}

export interface WritingPractice {
  id: number
  taskType: 'task1' | 'task2' | 'free'
  prompt: string
  essay: string
  bandScore: number | null
  feedback: string | null
  durationMinutes: number
  createdAt: string
}

export interface WritingEvaluation {
  band: number
  breakdown: {
    tr: number
    cc: number
    lr: number
    gra: number
  }
  feedback: string
  improvements: string[]
}

export type AIProvider = 'claude' | 'openai' | 'custom'
