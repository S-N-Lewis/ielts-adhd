import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST() {
  const dbPath = path.join(process.cwd(), 'data', 'ielts-adhd.db')
  try {
    if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath)
  } catch { }
  return NextResponse.json({ ok: true })
}
