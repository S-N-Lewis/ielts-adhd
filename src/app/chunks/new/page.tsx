'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewChunkPage() {
  const router = useRouter()
  const [form, setForm] = useState({ phrase: '', meaning: '', source: '', example: '', tags: '' })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!form.phrase.trim()) return
    setSaving(true)
    await fetch('/api/chunks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    router.push('/chunks')
  }

  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>CHUNKS</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>New chunk 🧩</h1>
      </div>

      <div className="flex flex-col gap-3">
        <InputField label="Phrase *" value={form.phrase} onChange={(v) => setForm({ ...form, phrase: v })} placeholder="e.g. implement a policy" />
        <InputField label="Meaning" value={form.meaning} onChange={(v) => setForm({ ...form, meaning: v })} placeholder="实施一项政策" />
        <InputField label="Source" value={form.source} onChange={(v) => setForm({ ...form, source: v })} placeholder="BBC News / The Guardian / Podcast" />
        <InputField label="Example sentence" value={form.example} onChange={(v) => setForm({ ...form, example: v })} placeholder="The government decided to implement a new policy..." />
        <InputField label="Tags" value={form.tags} onChange={(v) => setForm({ ...form, tags: v })} placeholder="politics, formal, writing" />
      </div>

      <button
        onClick={handleSave}
        disabled={saving || !form.phrase.trim()}
        className="rounded-xl py-3 text-sm font-bold transition-all disabled:opacity-40"
        style={{ background: '#2ed573', color: '#0a0a14' }}
      >
        {saving ? 'Saving...' : 'Save chunk +5 XP ✨'}
      </button>
    </div>
  )
}

function InputField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div>
      <label className="text-xs font-semibold mb-1 block" style={{ color: '#6b6b80' }}>{label}</label>
      {label === 'Example sentence' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none"
          style={{ background: '#12121e', color: '#e8e8f0' }}
          rows={3}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none"
          style={{ background: '#12121e', color: '#e8e8f0' }}
        />
      )}
    </div>
  )
}
