'use client'

import { useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import BandBadge from '@/components/BandBadge'

export default function NewWritingPage() {
  return (
    <Suspense fallback={<div className="flex h-[60vh] items-center justify-center"><div className="text-4xl animate-pulse" style={{ color: '#ff4757' }}>✍️</div></div>}>
      <NewWritingContent />
    </Suspense>
  )
}

function NewWritingContent() {
  const params = useSearchParams()
  const prompt = params.get('prompt') || 'Write about anything'
  const taskType = params.get('type') || 'free'

  const [essay, setEssay] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [duration, setDuration] = useState(0)
  const [started] = useState(Date.now())

  const timer = useCallback(() => {
    setDuration(Math.floor((Date.now() - started) / 60000))
  }, [started])

  function getAiConfig() {
    if (typeof window === 'undefined') return null
    const stored = localStorage.getItem('ai-config')
    return stored ? JSON.parse(stored) : null
  }

  async function handleSubmit() {
    if (!essay.trim()) return
    setLoading(true)
    timer()
    try {
      const res = await fetch('/api/writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskType, prompt, essay, durationMinutes: duration, aiConfig: getAiConfig() }),
      })
      const data = await res.json()
      setResult(data)
    } catch { }
    setLoading(false)
  }

  const breakdownLabels: Record<string, string> = { tr: 'Task Response', cc: 'Coherence', lr: 'Vocabulary', gra: 'Grammar' }

  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div className="rounded-2xl p-4" style={{ background: 'rgba(255, 165, 2, 0.08)', border: '1px solid rgba(255, 165, 2, 0.2)' }}>
        <div className="text-xs font-semibold mb-1" style={{ color: '#ffa502' }}>PROMPT</div>
        <div className="text-sm font-medium" style={{ color: '#e8e8f0' }}>{prompt}</div>
      </div>

      {!result ? (
        <>
          <textarea
            value={essay}
            onChange={(e) => setEssay(e.target.value)}
            placeholder="Start writing..."
            className="min-h-[300px] w-full rounded-2xl p-4 text-sm leading-relaxed resize-none outline-none"
            style={{ background: '#12121e', color: '#e8e8f0' }}
          />
          <div className="flex gap-3">
            <div className="flex-1 rounded-xl px-3 py-2 text-xs" style={{ background: '#12121e', color: '#6b6b80' }}>
              {essay.split(/\s+/).filter(Boolean).length} words
            </div>
            <button
              onClick={handleSubmit}
              disabled={loading || !essay.trim()}
              className="rounded-xl px-6 py-2 text-sm font-bold transition-all disabled:opacity-40"
              style={{ background: loading ? '#6b6b80' : '#ff4757', color: '#fff' }}
            >
              {loading ? '评分中...' : 'Submit ✨'}
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-2xl p-4" style={{ background: '#12121e' }}>
            <BandBadge band={result.band} />
            <div className="flex gap-4">
              {Object.entries(result.breakdown).map(([key, val]) => (
                <div key={key} className="text-center">
                  <div className="text-lg font-black tabular-nums" style={{ color: (val as number) >= 7 ? '#2ed573' : (val as number) >= 6 ? '#ffa502' : '#ff4757' }}>
                    {(val as number).toFixed(1)}
                  </div>
                  <div className="text-[9px] font-semibold" style={{ color: '#6b6b80' }}>{breakdownLabels[key]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-4" style={{ background: '#12121e' }}>
            <div className="text-xs font-semibold mb-2" style={{ color: '#2ed573' }}>FEEDBACK</div>
            <p className="text-sm leading-relaxed" style={{ color: '#e8e8f0' }}>{result.feedback}</p>
          </div>

          <div className="rounded-2xl p-4" style={{ background: '#12121e' }}>
            <div className="text-xs font-semibold mb-2" style={{ color: '#a855f7' }}>IMPROVEMENTS</div>
            <ul className="flex flex-col gap-2">
              {result.improvements.map((imp: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-sm" style={{ color: '#e8e8f0' }}>
                  <span style={{ color: '#a855f7' }}>→</span> {imp}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setResult(null); setEssay('') }}
              className="flex-1 rounded-xl py-2.5 text-sm font-bold transition-all"
              style={{ background: '#ff4757', color: '#fff' }}
            >
              Write again 🔄
            </button>
            <a
              href="/write"
              className="flex-1 rounded-xl py-2.5 text-center text-sm font-bold transition-all"
              style={{ background: '#1a1a2e', color: '#6b6b80' }}
            >
              Back to prompts
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
