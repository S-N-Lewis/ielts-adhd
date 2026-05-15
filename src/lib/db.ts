import Database from 'better-sqlite3'
import path from 'path'

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'data', 'ielts-adhd.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    initSchema()
  }
  return db
}

function initSchema() {
  const d = db!
  d.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      streak INTEGER DEFAULT 0,
      last_active_date TEXT
    );

    CREATE TABLE IF NOT EXISTS daily_activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT UNIQUE,
      total_minutes INTEGER DEFAULT 0,
      xp_earned INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS chunks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phrase TEXT NOT NULL,
      meaning TEXT DEFAULT '',
      source TEXT DEFAULT '',
      example TEXT DEFAULT '',
      tags TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS writing_practices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_type TEXT NOT NULL DEFAULT 'free',
      prompt TEXT NOT NULL DEFAULT '',
      essay TEXT NOT NULL,
      band_score REAL,
      feedback TEXT,
      duration_minutes INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `)

  const count = d.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }
  if (count.c === 0) {
    d.prepare('INSERT INTO users DEFAULT VALUES').run()
  }
}

export function getUser() {
  const d = getDb()
  const user = d.prepare('SELECT * FROM users WHERE id = 1').get() as any
  if (!user) return null
  return {
    id: user.id,
    level: user.level,
    xp: user.xp,
    streak: user.streak,
    lastActiveDate: user.last_active_date,
  }
}

export function addXp(amount: number) {
  const d = getDb()
  const user = getUser()!
  const newXp = user.xp + amount
  const newLevel = Math.floor(newXp / 100) + 1
  d.prepare('UPDATE users SET xp = ?, level = ? WHERE id = 1').run(newXp, newLevel)
  return { xp: newXp, level: newLevel, leveledUp: newLevel > user.level }
}

export function checkIn(minutes: number) {
  const d = getDb()
  const today = new Date().toISOString().split('T')[0]
  const user = getUser()!

  const existing = d.prepare('SELECT * FROM daily_activities WHERE date = ?').get(today) as any
  if (existing) {
    d.prepare('UPDATE daily_activities SET total_minutes = total_minutes + ?, xp_earned = xp_earned + ? WHERE date = ?').run(minutes, minutes, today)
  } else {
    d.prepare('INSERT INTO daily_activities (date, total_minutes, xp_earned) VALUES (?, ?, ?)').run(today, minutes, minutes)
  }

  const xpResult = addXp(minutes)

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const wasActiveYesterday = d.prepare('SELECT * FROM daily_activities WHERE date = ?').get(yesterday)
  const newStreak = user.lastActiveDate !== today ? (wasActiveYesterday ? user.streak + 1 : 1) : user.streak
  d.prepare('UPDATE users SET streak = ?, last_active_date = ? WHERE id = 1').run(newStreak, today)

  return { streak: newStreak, ...xpResult }
}

export function getTodayActivity() {
  const d = getDb()
  const today = new Date().toISOString().split('T')[0]
  const activity = d.prepare('SELECT * FROM daily_activities WHERE date = ?').get(today) as any
  return activity ? { totalMinutes: activity.total_minutes, xpEarned: activity.xp_earned } : { totalMinutes: 0, xpEarned: 0 }
}

export function addChunk(phrase: string, meaning: string, source: string, example: string, tags: string) {
  const d = getDb()
  d.prepare('INSERT INTO chunks (phrase, meaning, source, example, tags) VALUES (?, ?, ?, ?, ?)').run(phrase, meaning, source, example, tags)
  addXp(5)
}

export function getChunks(tag?: string, limit = 50) {
  const d = getDb()
  if (tag) {
    return d.prepare('SELECT * FROM chunks WHERE tags LIKE ? ORDER BY created_at DESC LIMIT ?').all(`%${tag}%`, limit) as any[]
  }
  return d.prepare('SELECT * FROM chunks ORDER BY created_at DESC LIMIT ?').all(limit) as any[]
}

export function deleteChunk(id: number) {
  const d = getDb()
  d.prepare('DELETE FROM chunks WHERE id = ?').run(id)
}

export function addWritingPractice(taskType: string, prompt: string, essay: string, bandScore: number | null, feedback: string | null, durationMinutes: number) {
  const d = getDb()
  const r = d.prepare('INSERT INTO writing_practices (task_type, prompt, essay, band_score, feedback, duration_minutes) VALUES (?, ?, ?, ?, ?, ?)').run(taskType, prompt, essay, bandScore, feedback, durationMinutes)
  addXp(15)
  return r.lastInsertRowid
}

export function getWritingPractices(limit = 20) {
  const d = getDb()
  return d.prepare('SELECT * FROM writing_practices ORDER BY created_at DESC LIMIT ?').all(limit) as any[]
}

export function getProgress() {
  const d = getDb()
  const user = getUser()!
  const totalMinutes = d.prepare('SELECT COALESCE(SUM(total_minutes), 0) as t FROM daily_activities').get() as any
  const totalPractices = d.prepare('SELECT COUNT(*) as c FROM writing_practices').get() as any
  const totalChunks = d.prepare('SELECT COUNT(*) as c FROM chunks').get() as any
  const avgBand = d.prepare('SELECT COALESCE(AVG(band_score), 0) as a FROM writing_practices WHERE band_score IS NOT NULL').get() as any
  const recentDays = d.prepare('SELECT * FROM daily_activities ORDER BY date DESC LIMIT 7').all() as any[]

  return {
    ...user,
    totalMinutes: totalMinutes.t,
    totalPractices: totalPractices.c,
    totalChunks: totalChunks.c,
    avgBand: Math.round(avgBand.a * 10) / 10,
    recentDays,
  }
}

export function getStreak() {
  return getUser()!.streak
}
