'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { part1Topics, part2Cues, part3Topics } from '@/lib/speaking-data'

export default function SpeakPage() {
  const [part, setPart] = useState<1 | 2 | 3>(1)
  const [topicIndex, setTopicIndex] = useState(0)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [prepTime, setPrepTime] = useState(0)
  const [prepping, setPrepping] = useState(false)
  const recognitionRef = useRef<any>(null)

  const SpeechRecognition = typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null

  const getPrompt = useCallback(() => {
    if (part === 1) {
      const topic = part1Topics[topicIndex % part1Topics.length]
      return topic.questions[questionIndex % topic.questions.length]
    }
    if (part === 2) {
      const cue = part2Cues[topicIndex % part2Cues.length]
      return `Cue card: ${cue.cue}\nYou should say: ${cue.points.join(', ')}`
    }
    const topic = part3Topics[topicIndex % part3Topics.length]
    return `Topic: ${topic.topic}\nQuestion: ${topic.questions[questionIndex % topic.questions.length]}`
  }, [part, topicIndex, questionIndex])

  function startRecording() {
    if (!SpeechRecognition) {
      alert('Your browser does not support speech recognition. Try Chrome.')
      return
    }
    setListening(true)
    setTranscript('')
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true
    recognitionRef.current = recognition

    recognition.onresult = (event: any) => {
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        final += event.results[i][0].transcript
      }
      setTranscript(final)
    }
    recognition.onerror = () => setListening(false)
    recognition.start()
  }

  function stopRecording() {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setListening(false)
  }

  async function handleSubmit() {
    if (!transcript.trim()) return
    setLoading(true)
    stopRecording()
    try {
      const res = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ part, prompt: getPrompt(), transcript, aiConfig: getAiConfig() }),
      })
      setResult(await res.json())
    } catch { }
    setLoading(false)
  }

  function handleNext() {
    setResult(null)
    setTranscript('')
    if (part === 1 && questionIndex >= part1Topics[topicIndex % part1Topics.length].questions.length - 1) {
      setTopicIndex(i => i + 1)
      setQuestionIndex(0)
    } else {
      setQuestionIndex(i => i + 1)
    }
  }

  function startPrep() {
    setPrepping(true)
    setPrepTime(60)
    const timer = setInterval(() => {
      setPrepTime((t) => {
        if (t <= 1) { clearInterval(timer); setPrepping(false); return 0 }
        return t - 1
      })
    }, 1000)
  }

  const prompt = getPrompt()

  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>SPEAKING</div>
          <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Practice 🎤</h1>
        </div>
      </div>

      <div className="flex gap-2">
        {[1, 2, 3].map((p) => (
          <button
            key={p}
            onClick={() => { setPart(p as any); setResult(null); setTranscript(''); setQuestionIndex(0) }}
            className="flex-1 rounded-xl py-2 text-xs font-bold transition-all"
            style={{ background: part === p ? '#ff4757' : '#1a1a2e', color: part === p ? '#fff' : '#6b6b80' }}
          >
            Part {p}
          </button>
        ))}
      </div>

      <div className="rounded-2xl p-4" style={{ background: 'rgba(255, 165, 2, 0.08)', border: '1px solid rgba(255, 165, 2, 0.2)' }}>
        <div className="text-xs font-semibold mb-1" style={{ color: '#ffa502' }}>
          {part === 1 ? 'QUESTION' : part === 2 ? 'CUE CARD' : 'DISCUSSION TOPIC'}
        </div>
        <p className="text-sm whitespace-pre-wrap leading-relaxed" style={{ color: '#e8e8f0' }}>{prompt}</p>
      </div>

      {part === 2 && !result && (
        <button
          onClick={startPrep}
          disabled={prepping}
          className="rounded-xl py-2 text-xs font-bold transition-all"
          style={{ background: prepping ? '#1a1a2e' : '#a855f7', color: '#fff' }}
        >
          {prepping ? `⏱️ ${prepTime}s preparation...` : 'Start 1 min preparation'}
        </button>
      )}

      {!result ? (
        <>
          <div className="flex gap-3">
            {!listening ? (
              <button
                onClick={startRecording}
                className="flex-1 rounded-xl py-3 text-sm font-bold transition-all hover:scale-[1.02]"
                style={{ background: '#ff4757', color: '#fff' }}
              >
                🎤 Start Speaking
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex-1 rounded-xl py-3 text-sm font-bold animate-pulse"
                style={{ background: '#2ed573', color: '#0a0a14' }}
              >
                ⏹️ Stop Recording
              </button>
            )}
          </div>

          {transcript && (
            <>
              <div className="rounded-2xl p-4" style={{ background: '#12121e' }}>
                <div className="text-xs font-semibold mb-1" style={{ color: '#6b6b80' }}>YOUR SPEECH</div>
                <p className="text-sm leading-relaxed" style={{ color: '#b0b0c0' }}>{transcript}</p>
                <div className="text-[10px] mt-1" style={{ color: '#6b6b80' }}>
                  {transcript.split(/\s+/).filter(Boolean).length} words
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="rounded-xl py-3 text-sm font-bold transition-all disabled:opacity-40"
                style={{ background: loading ? '#6b6b80' : '#a855f7', color: '#fff' }}
              >
                {loading ? 'Evaluating...' : 'Get Feedback ✨'}
              </button>
            </>
          )}
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl p-4" style={{ background: '#12121e' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-3xl font-black tabular-nums" style={{ color: result.band >= 7 ? '#2ed573' : result.band >= 6 ? '#ffa502' : '#ff4757' }}>
                {result.band.toFixed(1)}
              </div>
              <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>BAND</div>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[{ l: 'Fluency', v: result.fluency }, { l: 'Vocabulary', v: result.vocabulary }, { l: 'Grammar', v: result.grammar }].map((item) => (
                <div key={item.l} className="text-center">
                  <div className="text-lg font-black tabular-nums" style={{ color: (item.v as number) >= 7 ? '#2ed573' : (item.v as number) >= 6 ? '#ffa502' : '#ff4757' }}>
                    {(item.v as number).toFixed(1)}
                  </div>
                  <div className="text-[9px] font-semibold" style={{ color: '#6b6b80' }}>{item.l}</div>
                </div>
              ))}
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#b0b0c0' }}>{result.feedback}</p>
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

          <button
            onClick={handleNext}
            className="rounded-xl py-3 text-sm font-bold"
            style={{ background: '#ff4757', color: '#fff' }}
          >
            Next question →
          </button>
        </div>
      )}
    </div>
  )
}

function getAiConfig() {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem('ai-config')
  return stored ? JSON.parse(stored) : null
}
