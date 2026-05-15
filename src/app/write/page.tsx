'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import BandBadge from '@/components/BandBadge'
import { writingPrompts } from '@/lib/writing-prompts'

export default function WritePage() {
  const [practices, setPractices] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/writing').then(r => r.json()).then(setPractices)
  }, [])

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>WRITING</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Pick a prompt ✍️</h1>
      </div>

      <div className="grid gap-3">
        {writingPrompts.map((p, i) => (
          <Link
            key={i}
            href={`/write/new?type=${p.type}&prompt=${encodeURIComponent(p.fullPrompt)}`}
            className="rounded-2xl p-4 transition-all hover:scale-[1.01]"
            style={{ background: '#12121e' }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0 mr-2">
                <div className="font-bold text-sm" style={{ color: '#e8e8f0' }}>{p.title}</div>
                <div className="text-xs mt-0.5" style={{ color: '#6b6b80' }}>{p.desc}</div>
                {p.source && <div className="text-[9px] mt-0.5" style={{ color: '#a855f7' }}>{p.source}</div>}
              </div>
              <span className="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: 'rgba(255, 71, 87, 0.15)', color: '#ff4757' }}>
                {p.type}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {practices.length > 0 && (
        <>
          <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>RECENT</div>
          <div className="flex flex-col gap-2">
            {practices.slice(0, 5).map((p: any) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl p-3" style={{ background: '#12121e' }}>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: '#e8e8f0' }}>{p.prompt}</div>
                  <div className="text-[10px]" style={{ color: '#6b6b80' }}>{new Date(p.created_at).toLocaleDateString()}</div>
                </div>
                {p.band_score && <BandBadge band={p.band_score} />}
              </div>
            ))}
          </div>
          <Link href="/write/history" className="text-center text-xs font-semibold" style={{ color: '#a855f7' }}>
            View all history →
          </Link>
        </>
      )}
    </div>
  )
}
