'use client'

import { useState, useEffect } from 'react'
import StreakDisplay from '@/components/StreakDisplay'
import TimerButton from '@/components/TimerButton'

export default function Home() {
  const [data, setData] = useState<any>(null)

  useEffect(() => { fetchHomeData() }, [])

  async function fetchHomeData() {
    const res = await fetch('/api/home')
    const d = await res.json()
    setData(d)
  }

  async function handleSessionComplete(minutes: number) {
    await fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minutes }),
    })
    fetchHomeData()
  }

  if (!data) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-4xl animate-pulse" style={{ color: '#ff4757' }}>⚡</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>WELCOME BACK</div>
          <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Let's learn ⚡</h1>
        </div>
        <StreakDisplay streak={data.streak} />
      </div>

      <div className="flex items-center gap-3 rounded-2xl p-4" style={{ background: '#12121e' }}>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold" style={{ color: '#6b6b80' }}>LEVEL {data.level}</span>
            <span className="text-xs font-medium" style={{ color: '#a855f7' }}>{data.xp % 100}/100 XP</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1a1a2e' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${data.xp % 100}%`, background: 'linear-gradient(90deg, #a855f7, #2ed573)' }}
            />
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-black tabular-nums" style={{ color: '#2ed573' }}>{data.todayMinutes}</div>
          <div className="text-[10px] font-semibold" style={{ color: '#6b6b80' }}>MIN TODAY</div>
        </div>
      </div>

      <TimerButton defaultMinutes={10} onComplete={handleSessionComplete} />

      <div className="grid grid-cols-3 gap-3">
        <QuickCard href="/write" emoji="✍️" label="Writing" color="#ff4757" />
        <QuickCard href="/chunks" emoji="🧩" label="Chunks" color="#2ed573" />
        <QuickCard href="/progress" emoji="📊" label="Progress" color="#a855f7" />
      </div>

      {data.todayMinutes === 0 && (
        <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(255, 165, 2, 0.08)', border: '1px solid rgba(255, 165, 2, 0.2)' }}>
          <p className="text-sm font-medium" style={{ color: '#ffa502' }}>
            👊 Today is empty. One minute is a win.
          </p>
        </div>
      )}
    </div>
  )
}

function QuickCard({ href, emoji, label, color }: { href: string; emoji: string; label: string; color: string }) {
  return (
    <a
      href={href}
      className="flex flex-col items-center gap-2 rounded-2xl p-4 transition-all hover:scale-[1.03]"
      style={{ background: '#12121e' }}
    >
      <span className="text-2xl">{emoji}</span>
      <span className="text-xs font-bold" style={{ color }}>{label}</span>
    </a>
  )
}
