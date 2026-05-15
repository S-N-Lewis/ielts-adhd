'use client'

import { useState, useEffect } from 'react'

export default function ReviewPage() {
  const [chunks, setChunks] = useState<any[]>([])
  const [index, setIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)

  useEffect(() => {
    fetch('/api/chunks').then(r => r.json()).then((data) => {
      const shuffled = data.sort(() => Math.random() - 0.5)
      setChunks(shuffled)
    })
  }, [])

  if (chunks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 animate-slide-up">
        <span className="text-4xl">🧩</span>
        <p className="text-sm font-medium" style={{ color: '#6b6b80' }}>No chunks to review</p>
        <p className="text-xs" style={{ color: '#6b6b80' }}>Add some chunks first!</p>
      </div>
    )
  }

  if (index >= chunks.length) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 animate-slide-up">
        <span className="text-5xl">🎉</span>
        <p className="text-lg font-black" style={{ color: '#2ed573' }}>All done!</p>
        <p className="text-sm" style={{ color: '#6b6b80' }}>Reviewed {chunks.length} chunks</p>
        <button
          onClick={() => { setIndex(0); setShowAnswer(false) }}
          className="rounded-xl px-6 py-2 text-sm font-bold"
          style={{ background: '#a855f7', color: '#fff' }}
        >
          Review again 🔄
        </button>
      </div>
    )
  }

  const chunk = chunks[index]

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>REVIEW</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Flashcards 🃏</h1>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-xs font-medium" style={{ color: '#6b6b80' }}>{index + 1} / {chunks.length}</div>
        <div className="h-1 flex-1 mx-4 rounded-full overflow-hidden" style={{ background: '#1a1a2e' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${((index + 1) / chunks.length) * 100}%`, background: '#a855f7' }}
          />
        </div>
      </div>

      <div
        className="rounded-2xl p-8 text-center cursor-pointer transition-all hover:scale-[1.02] min-h-[200px] flex flex-col items-center justify-center"
        style={{ background: '#12121e' }}
        onClick={() => setShowAnswer(!showAnswer)}
      >
        {showAnswer ? (
          <div className="flex flex-col gap-3 animate-slide-up">
            <div className="text-2xl font-black" style={{ color: '#2ed573' }}>{chunk.phrase}</div>
            {chunk.meaning && <div className="text-lg" style={{ color: '#b0b0c0' }}>{chunk.meaning}</div>}
            {chunk.example && (
              <div className="text-sm italic mt-2" style={{ color: '#6b6b80' }}>
                "{chunk.example}"
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span className="text-4xl">🧩</span>
            <p className="text-sm" style={{ color: '#6b6b80' }}>Tap to reveal</p>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => { setIndex(i => i + 1); setShowAnswer(false) }}
          className="flex-1 rounded-xl py-3 text-sm font-bold"
          style={{ background: '#ff4757', color: '#fff' }}
        >
          Still learning 🔄
        </button>
        <button
          onClick={() => { setIndex(i => i + 1); setShowAnswer(false) }}
          className="flex-1 rounded-xl py-3 text-sm font-bold"
          style={{ background: '#2ed573', color: '#0a0a14' }}
        >
          Got it ✅
        </button>
      </div>

      {chunk.source && (
        <div className="text-center text-xs" style={{ color: '#6b6b80' }}>
          📖 From: {chunk.source}
        </div>
      )}
    </div>
  )
}
