'use client'

import { useState, useEffect } from 'react'
import BandBadge from '@/components/BandBadge'

export default function HistoryPage() {
  const [practices, setPractices] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/writing').then(r => r.json()).then(setPractices)
  }, [])

  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>WRITING</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>History 📝</h1>
      </div>

      {practices.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16">
          <span className="text-4xl">✍️</span>
          <p className="text-sm font-medium" style={{ color: '#6b6b80' }}>No writing practice yet</p>
          <a href="/write" className="rounded-xl px-6 py-2 text-sm font-bold" style={{ background: '#ff4757', color: '#fff' }}>
            Write your first
          </a>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {practices.map((p: any) => (
            <div key={p.id} className="rounded-2xl p-4" style={{ background: '#12121e' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0 mr-3">
                  <div className="text-sm font-medium truncate" style={{ color: '#e8e8f0' }}>{p.prompt}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: '#6b6b80' }}>
                    {new Date(p.created_at).toLocaleDateString()} · {p.duration_minutes}min
                  </div>
                </div>
                {p.band_score && <BandBadge band={p.band_score} />}
              </div>
              <details>
                <summary className="text-xs font-semibold cursor-pointer" style={{ color: '#a855f7' }}>
                  View essay
                </summary>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#b0b0c0' }}>
                  {p.essay.slice(0, 500)}{p.essay.length > 500 ? '...' : ''}
                </p>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
