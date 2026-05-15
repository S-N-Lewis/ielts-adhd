import { NextResponse } from 'next/server'
import { getUser, getTodayActivity, getStreak } from '@/lib/db'

export async function GET() {
  const user = getUser()
  if (!user) return NextResponse.json({ error: 'no user' }, { status: 500 })

  const today = getTodayActivity()

  return NextResponse.json({
    level: user.level,
    xp: user.xp,
    streak: getStreak(),
    todayMinutes: today.totalMinutes,
  })
}
