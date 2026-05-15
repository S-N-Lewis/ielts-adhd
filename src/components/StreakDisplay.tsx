'use client'

export default function StreakDisplay({ streak }: { streak: number }) {
  const bars = Array.from({ length: Math.min(streak, 30) }, (_, i) => (
    <div
      key={i}
      className="w-1.5 rounded-full animate-fire"
      style={{
        height: `${8 + Math.random() * 16}px`,
        background: i === streak - 1
          ? 'linear-gradient(to top, #ff4757, #ffa502)'
          : 'linear-gradient(to top, #ff6348, #ffa502)',
        opacity: 0.4 + (i / Math.max(streak, 1)) * 0.6,
        animationDelay: `${i * 0.05}s`,
      }}
    />
  ))

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-end gap-[2px] h-6">{bars.slice(-8)}</div>
      <div className="text-center">
        <div className="text-4xl font-black" style={{ color: streak > 0 ? '#ffa502' : '#6b6b80' }}>
          {streak}
        </div>
        <div className="text-xs font-medium" style={{ color: streak > 0 ? '#ffa502' : '#6b6b80' }}>
          {streak > 0 ? 'DAY STREAK 🔥' : 'START TODAY'}
        </div>
      </div>
    </div>
  )
}
