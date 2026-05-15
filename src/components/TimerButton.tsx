'use client'

import { useState, useEffect, useCallback } from 'react'

interface TimerButtonProps {
  defaultMinutes?: number
  onComplete: (minutes: number) => void
}

export default function TimerButton({ defaultMinutes = 10, onComplete }: TimerButtonProps) {
  const [minutes, setMinutes] = useState(defaultMinutes)
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    if (!running) return
    const interval = setInterval(() => {
      if (seconds > 0) {
        setSeconds(s => s - 1)
      } else if (minutes > 0) {
        setMinutes(m => m - 1)
        setSeconds(59)
      } else {
        setRunning(false)
        setCompleted(true)
        onComplete(defaultMinutes)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [running, minutes, seconds, defaultMinutes, onComplete])

  const start = useCallback(() => {
    setMinutes(defaultMinutes)
    setSeconds(0)
    setRunning(true)
    setCompleted(false)
  }, [defaultMinutes])

  const totalSeconds = minutes * 60 + seconds
  const total = defaultMinutes * 60
  const progress = ((total - totalSeconds) / total) * 100

  if (completed) {
    return (
      <div className="flex flex-col items-center gap-3 animate-slide-up">
        <div className="text-5xl">🎉</div>
        <div className="text-lg font-bold" style={{ color: '#2ed573' }}>Well done!</div>
        <button
          onClick={start}
          className="rounded-xl px-8 py-3 text-base font-bold transition-all hover:scale-105"
          style={{ background: '#2ed573', color: '#0a0a14' }}
        >
          Another {defaultMinutes} min
        </button>
      </div>
    )
  }

  if (running) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-32 w-32">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="56" fill="none" stroke="#1a1a2e" strokeWidth="6" />
            <circle
              cx="64" cy="64" r="56"
              fill="none"
              stroke={progress > 50 ? '#2ed573' : progress > 25 ? '#ffa502' : '#ff4757'}
              strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 56}`}
              strokeDashoffset={`${2 * Math.PI * 56 * (1 - progress / 100)}`}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-black tabular-nums" style={{ color: '#e8e8f0' }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>
        </div>
        <button
          onClick={() => { setRunning(false); setMinutes(defaultMinutes); setSeconds(0) }}
          className="rounded-lg px-4 py-1.5 text-xs font-semibold transition-all"
          style={{ background: 'rgba(255, 71, 87, 0.15)', color: '#ff4757' }}
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={start}
      className="animate-pulse-glow flex w-full items-center justify-center gap-3 rounded-2xl px-8 py-5 text-lg font-bold transition-all hover:scale-[1.02]"
      style={{ background: 'linear-gradient(135deg, #ff4757, #ff6b81)', color: '#fff' }}
    >
      <span className="text-2xl">▶</span>
      Start {defaultMinutes} min
    </button>
  )
}
