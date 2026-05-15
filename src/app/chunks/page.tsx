'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function ChunksPage() {
  const [chunks, setChunks] = useState<any[]>([])
  const [tagFilter, setTagFilter] = useState('')

  useEffect(() => { loadChunks() }, [])

  async function loadChunks() {
    const res = await fetch('/api/chunks')
    setChunks(await res.json())
  }

  async function handleDelete(id: number) {
    await fetch('/api/chunks', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    loadChunks()
  }

  const filtered = tagFilter ? chunks.filter(c => c.tags.toLowerCase().includes(tagFilter.toLowerCase())) : chunks

  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>CHUNKS</div>
          <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>Word chunks 🧩</h1>
        </div>
        <Link
          href="/chunks/new"
          className="rounded-xl px-4 py-2 text-sm font-bold"
          style={{ background: '#2ed573', color: '#0a0a14' }}
        >
          + Add
        </Link>
      </div>

      <div className="rounded-xl px-4 py-2" style={{ background: '#12121e' }}>
        <input
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          placeholder="Filter by tag..."
          className="w-full bg-transparent text-sm outline-none"
          style={{ color: '#e8e8f0' }}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16">
          <span className="text-4xl">🧩</span>
          <p className="text-sm font-medium" style={{ color: '#6b6b80' }}>No chunks yet</p>
          <p className="text-xs" style={{ color: '#6b6b80' }}>Collect word chunks from your daily input</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((c) => (
            <div key={c.id} className="rounded-2xl p-4 transition-all hover:scale-[1.01]" style={{ background: '#12121e' }}>
              <div className="flex items-start justify-between mb-1">
                <div className="font-bold text-sm" style={{ color: '#2ed573' }}>{c.phrase}</div>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-xs opacity-50 hover:opacity-100"
                  style={{ color: '#ff4757' }}
                >
                  ✕
                </button>
              </div>
              {c.meaning && <div className="text-sm mb-1" style={{ color: '#b0b0c0' }}>{c.meaning}</div>}
              {c.example && (
                <div className="text-xs italic" style={{ color: '#6b6b80' }}>
                  "{c.example}"
                </div>
              )}
              <div className="flex items-center gap-2 mt-2">
                {c.source && <span className="text-[10px]" style={{ color: '#a855f7' }}>📖 {c.source}</span>}
                {c.tags && c.tags.split(',').map((t: string) => (
                  <span
                    key={t}
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-medium"
                    style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7' }}
                  >
                    {t.trim()}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
