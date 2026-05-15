'use client'

import { useState, useEffect, useCallback } from 'react'
import { listeningSections } from '@/lib/listening-data'

export default function ListenPage() {
  const [sectionId, setSectionId] = useState(listeningSections[0].id)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [result, setResult] = useState<any>(null)
  const [speaking, setSpeaking] = useState(false)
  const [showScript, setShowScript] = useState(false)

  const section = listeningSections.find(s => s.id === sectionId)!

  function speak() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(section.script)
      utterance.lang = 'en-US'
      utterance.rate = 0.85
      utterance.onstart = () => setSpeaking(true)
      utterance.onend = () => setSpeaking(false)
      window.speechSynthesis.speak(utterance)
    }
  }

  function stopSpeaking() {
    if (typeof window !== 'undefined') window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  async function handleSubmit() {
    const res = await fetch('/api/listen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sectionId, answers }),
    })
    setResult(await res.json())
  }

  function handleReset() {
    setAnswers({})
    setResult(null)
    setShowScript(false)
  }

  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>LISTENING</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Practice 🎧</h1>
      </div>

      <select
        value={sectionId}
        onChange={(e) => { setSectionId(e.target.value); setResult(null); setAnswers({}); setShowScript(false) }}
        className="w-full rounded-xl px-4 py-3 text-sm outline-none"
        style={{ background: '#12121e', color: '#e8e8f0' }}
      >
        {listeningSections.map(s => (
          <option key={s.id} value={s.id}>{s.title}</option>
        ))}
      </select>

      <div className="rounded-2xl p-4" style={{ background: 'rgba(255, 165, 2, 0.08)', border: '1px solid rgba(255, 165, 2, 0.2)' }}>
        <div className="text-xs font-semibold mb-1" style={{ color: '#ffa502' }}>CONTEXT</div>
        <p className="text-sm" style={{ color: '#e8e8f0' }}>{section.context}</p>
      </div>

      <div className="flex gap-3">
        {!speaking ? (
          <button
            onClick={speak}
            className="flex-1 rounded-xl py-3 text-sm font-bold hover:scale-[1.02] transition-all"
            style={{ background: '#a855f7', color: '#fff' }}
          >
            ▶️ Play Audio
          </button>
        ) : (
          <button
            onClick={stopSpeaking}
            className="flex-1 rounded-xl py-3 text-sm font-bold animate-pulse"
            style={{ background: '#ff4757', color: '#fff' }}
          >
            ⏹️ Playing...
          </button>
        )}
        <button
          onClick={() => setShowScript(!showScript)}
          className="rounded-xl px-4 py-3 text-xs font-bold"
          style={{ background: '#1a1a2e', color: '#6b6b80' }}
        >
          {showScript ? 'Hide transcript' : 'View transcript'}
        </button>
      </div>

      {showScript && (
        <div className="rounded-2xl p-4" style={{ background: '#12121e' }}>
          <div className="text-xs font-semibold mb-1" style={{ color: '#6b6b80' }}>TRANSCRIPT</div>
          <p className="text-sm leading-relaxed" style={{ color: '#b0b0c0' }}>{section.script}</p>
        </div>
      )}

      {!result ? (
        <>
          <div className="flex flex-col gap-3">
            {section.questions.map((q, i) => (
              <div key={q.id} className="rounded-2xl p-4" style={{ background: '#12121e' }}>
                <div className="text-xs font-semibold mb-2" style={{ color: '#6b6b80' }}>
                  Question {i + 1}
                </div>
                <p className="text-sm mb-2" style={{ color: '#e8e8f0' }}>{q.question}</p>
                {q.type === 'mcq' && q.options ? (
                  <div className="flex flex-col gap-1.5">
                    {q.options.map(o => (
                      <label
                        key={o}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm cursor-pointer transition-all"
                        style={{ background: answers[q.id] === o ? 'rgba(168, 85, 247, 0.2)' : '#1a1a2e' }}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          value={o}
                          checked={answers[q.id] === o}
                          onChange={() => setAnswers({ ...answers, [q.id]: o })}
                          className="sr-only"
                        />
                        {o}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    placeholder="Type your answer..."
                    className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ background: '#1a1a2e', color: '#e8e8f0' }}
                  />
                )}
              </div>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            className="rounded-xl py-3 text-sm font-bold"
            style={{ background: '#ff4757', color: '#fff' }}
          >
            Submit answers ✅
          </button>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl p-4 text-center" style={{ background: '#12121e' }}>
            <div className="text-3xl font-black tabular-nums" style={{ color: result.band >= 7 ? '#2ed573' : result.band >= 6 ? '#ffa502' : '#ff4757' }}>
              Band {result.band}
            </div>
            <div className="text-sm mt-1" style={{ color: '#b0b0c0' }}>
              {result.correct} / {result.total} correct ({result.rawScore}/40)
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {result.results.map((r: any) => {
              const q = section.questions.find(q => q.id === r.id)
              return (
                <div key={r.id} className="rounded-2xl p-4" style={{ background: r.isCorrect ? 'rgba(46, 213, 115, 0.08)' : 'rgba(255, 71, 87, 0.08)' }}>
                  <div className="flex items-start gap-2">
                    <span className="text-lg">{r.isCorrect ? '✅' : '❌'}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium" style={{ color: '#e8e8f0' }}>{q?.question}</div>
                      {!r.isCorrect && (
                        <div className="text-xs mt-1">
                          <span style={{ color: '#ff4757' }}>You: {r.userAnswer}</span>
                          <span style={{ color: '#6b6b80' }}> · </span>
                          <span style={{ color: '#2ed573' }}>Answer: {r.correctAnswer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <button
            onClick={handleReset}
            className="rounded-xl py-3 text-sm font-bold"
            style={{ background: '#a855f7', color: '#fff' }}
          >
            Try again 🔄
          </button>
        </div>
      )}
    </div>
  )
}
