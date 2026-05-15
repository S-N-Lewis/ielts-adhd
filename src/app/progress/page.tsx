'use client'

import { useState, useEffect } from 'react'

export default function ProgressPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api/progress').then(r => r.json()).then(setData)
  }, [])

  if (!data) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-4xl animate-pulse" style={{ color: '#a855f7' }}>📊</div>
      </div>
    )
  }

  const achievements = []
  if (data.streak >= 1) achievements.push({ icon: '🔥', label: 'First day', desc: 'Started your journey' })
  if (data.streak >= 3) achievements.push({ icon: '🔥', label: '3-day streak', desc: 'Consistency unlocked' })
  if (data.streak >= 7) achievements.push({ icon: '🔥', label: 'Week warrior', desc: '7 days strong' })
  if (data.totalPractices >= 1) achievements.push({ icon: '✍️', label: 'First writing', desc: 'Wrote your first essay' })
  if (data.totalPractices >= 5) achievements.push({ icon: '✍️', label: 'Writing habit', desc: '5 essays written' })
  if (data.totalChunks >= 10) achievements.push({ icon: '🧩', label: 'Chunk collector', desc: '10 word chunks saved' })
  if (data.totalMinutes >= 300) achievements.push({ icon: '⏱️', label: '5 hours', desc: '300 minutes of learning' })
  if (data.level >= 5) achievements.push({ icon: '⬆️', label: 'Level 5', desc: 'Halfway to mastery' })

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>PROGRESS</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Your journey 📊</h1>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard emoji="🔥" value={data.streak} label="Day streak" color="#ffa502" />
        <StatCard emoji="⬆️" value={`Lv.${data.level}`} label={`${data.xp % 100}/100 XP`} color="#a855f7" />
        <StatCard emoji="⏱️" value={`${Math.floor(data.totalMinutes / 60)}h`} label={`${data.totalMinutes % 60}m total`} color="#2ed573" />
        <StatCard emoji="✍️" value={data.totalPractices} label="Essays written" color="#ff4757" />
      </div>

      {data.avgBand > 0 && (
        <div className="rounded-2xl p-4 text-center" style={{ background: '#12121e' }}>
          <div className="text-xs font-semibold mb-1" style={{ color: '#6b6b80' }}>AVERAGE BAND</div>
          <div className="text-4xl font-black" style={{ color: data.avgBand >= 7 ? '#2ed573' : data.avgBand >= 6 ? '#ffa502' : '#ff4757' }}>
            {data.avgBand.toFixed(1)}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold" style={{ color: '#6b6b80' }}>LAST 7 DAYS</span>
          <div className="flex-1 h-px" style={{ background: '#1a1a2e' }} />
        </div>
        <div className="flex gap-2">
          {data.recentDays && data.recentDays.map((d: any) => {
            const dayName = new Date(d.date).toLocaleDateString('en', { weekday: 'short' })
            const height = Math.min(d.total_minutes / 2, 60)
            return (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-lg transition-all" style={{
                  height: `${Math.max(height, 4)}px`,
                  background: d.total_minutes > 0
                    ? 'linear-gradient(to top, #a855f7, #2ed573)'
                    : '#1a1a2e',
                }} />
                <span className="text-[9px] font-medium" style={{ color: '#6b6b80' }}>{dayName}</span>
                <span className="text-[9px] font-bold tabular-nums" style={{ color: d.total_minutes > 0 ? '#e8e8f0' : '#6b6b80' }}>
                  {d.total_minutes}m
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold" style={{ color: '#6b6b80' }}>ACHIEVEMENTS</span>
          <div className="flex-1 h-px" style={{ background: '#1a1a2e' }} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {achievements.map((a, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl p-3" style={{ background: '#12121e' }}>
              <span className="text-xl">{a.icon}</span>
              <div>
                <div className="text-xs font-bold" style={{ color: '#e8e8f0' }}>{a.label}</div>
                <div className="text-[10px]" style={{ color: '#6b6b80' }}>{a.desc}</div>
              </div>
            </div>
          ))}
          {achievements.length === 0 && (
            <div className="col-span-2 text-center py-8">
              <p className="text-sm" style={{ color: '#6b6b80' }}>Start learning to unlock achievements! 🏆</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 py-4">
        <span className="text-xs" style={{ color: '#6b6b80' }}>{data.totalChunks }</span>
        <span className="text-xs" style={{ color: '#6b6b80' }}>word chunks collected 🧩</span>
      </div>
    </div>
  )
}

function StatCard({ emoji, value, label, color }: { emoji: string; value: string | number; label: string; color: string }) {
  return (
    <div className="rounded-2xl p-4 text-center transition-all hover:scale-[1.02]" style={{ background: '#12121e' }}>
      <span className="text-2xl">{emoji}</span>
      <div className="text-2xl font-black mt-1 tabular-nums" style={{ color }}>{value}</div>
      <div className="text-[10px] font-medium mt-0.5" style={{ color: '#6b6b80' }}>{label}</div>
    </div>
  )
}
