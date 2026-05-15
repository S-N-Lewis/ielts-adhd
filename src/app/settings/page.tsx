'use client'

import { useState, useEffect } from 'react'
import { MODEL_PRESETS } from '@/lib/ai'

export default function SettingsPage() {
  const [saving, setSaving] = useState(false)
  const [testResult, setTestResult] = useState('')
  const [config, setConfig] = useState({
    provider: 'mock',
    apiKey: '',
    model: '',
    baseUrl: '',
  })

  useEffect(() => {
    const stored = localStorage.getItem('ai-config')
    if (stored) setConfig(JSON.parse(stored))
  }, [])

  function applyPreset(preset: typeof MODEL_PRESETS[0]) {
    setConfig({
      provider: preset.provider,
      apiKey: config.apiKey,
      model: preset.model,
      baseUrl: preset.baseUrl,
    })
  }

  function handleSave() {
    setSaving(true)
    localStorage.setItem('ai-config', JSON.stringify(config))
    setTimeout(() => setSaving(false), 800)
  }

  async function handleTest() {
    setTestResult('Testing...')
    try {
      localStorage.setItem('ai-config', JSON.stringify(config))
      const res = await fetch('/api/writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'free',
          prompt: 'Test',
          essay: 'This is a test essay to verify the AI connection is working properly. First of all, I believe this is a good idea. For example, many studies have shown positive results. However, there are also some drawbacks. In conclusion, the benefits outweigh the disadvantages.',
          durationMinutes: 0,
        }),
      })
      const data = await res.json()
      if (data.band && data.band > 0) {
        setTestResult(`✅ Connected! Band ${data.band} — ${data.feedback?.slice(0, 60)}...`)
      } else if (data.band === 0) {
        setTestResult(`⚠️ ${data.feedback}`)
      } else {
        setTestResult(`❌ ${JSON.stringify(data).slice(0, 150)}`)
      }
    } catch (e: any) {
      setTestResult(`❌ ${e.message}`)
    }
  }

  const isActive = config.provider !== 'mock'

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <div className="text-xs font-semibold" style={{ color: '#6b6b80' }}>SETTINGS</div>
        <h1 className="text-2xl font-black" style={{ color: '#e8e8f0' }}>AI Configuration ⚙️</h1>
      </div>

      <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: '#12121e' }}>
        <span className={`inline-block w-3 h-3 rounded-full ${isActive ? 'bg-green-500 shadow-[0_0_8px_rgba(46,213,115,0.5)]' : 'bg-yellow-500'}`} />
        <span className="text-sm font-bold" style={{ color: '#e8e8f0' }}>
          {isActive ? `${config.provider.toUpperCase()} · ${config.model || 'no model'}` : 'Offline Mode (Mock AI)'}
        </span>
      </div>

      <div>
        <div className="text-xs font-semibold mb-2" style={{ color: '#6b6b80' }}>QUICK SWITCH — MODEL PRESETS</div>
        <div className="grid grid-cols-2 gap-2">
          {MODEL_PRESETS.map((p, i) => {
            const selected = config.model === p.model && config.baseUrl === p.baseUrl
            return (
              <button
                key={i}
                onClick={() => applyPreset(p)}
                className="rounded-xl p-3 text-left transition-all hover:scale-[1.02]"
                style={{
                  background: selected ? 'rgba(255, 71, 87, 0.15)' : '#12121e',
                  border: selected ? '1px solid rgba(255, 71, 87, 0.4)' : '1px solid transparent',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{ color: selected ? '#ff4757' : '#e8e8f0' }}>{p.label}</span>
                  {selected && <span className="text-xs" style={{ color: '#ff4757' }}>✓</span>}
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: '#6b6b80' }}>{p.desc}</div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="h-px" style={{ background: '#1a1a2e' }} />

      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs font-semibold mb-1 block" style={{ color: '#6b6b80' }}>AI Provider</label>
          <div className="flex gap-2">
            {['mock', 'openai', 'claude', 'custom'].map((p) => (
              <button
                key={p}
                onClick={() => setConfig({ ...config, provider: p as any })}
                className="flex-1 rounded-xl py-2 text-xs font-bold transition-all"
                style={{
                  background: config.provider === p ? '#ff4757' : '#1a1a2e',
                  color: config.provider === p ? '#fff' : '#6b6b80',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {isActive && (
          <>
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: '#6b6b80' }}>API Key</label>
              <input
                type="password"
                value={config.apiKey}
                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full rounded-xl px-4 py-3 text-sm outline-none"
                style={{ background: '#12121e', color: '#e8e8f0' }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: '#6b6b80' }}>Model</label>
              <input
                value={config.model}
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                placeholder={config.provider === 'openai' ? 'gpt-4o-mini' : config.provider === 'claude' ? 'claude-sonnet-4-20250514' : 'model-name:free'}
                className="w-full rounded-xl px-4 py-3 text-sm outline-none font-mono"
                style={{ background: '#12121e', color: '#e8e8f0' }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: '#6b6b80' }}>Base URL</label>
              <input
                value={config.baseUrl}
                onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
                placeholder="https://openrouter.ai/api/v1/chat/completions"
                className="w-full rounded-xl px-4 py-3 text-sm outline-none font-mono"
                style={{ background: '#12121e', color: '#e8e8f0' }}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="flex-1 rounded-xl py-3 text-sm font-bold transition-all"
          style={{ background: saving ? '#6b6b80' : '#a855f7', color: '#fff' }}
        >
          {saving ? 'Saved ✓' : 'Save config'}
        </button>
        <button
          onClick={handleTest}
          className="rounded-xl px-4 py-3 text-sm font-bold"
          style={{ background: '#1a1a2e', color: '#2ed573' }}
        >
          Test 🔌
        </button>
      </div>

      {testResult && (
        <div className="rounded-xl px-4 py-3 text-xs leading-relaxed" style={{ background: '#12121e', color: '#b0b0c0' }}>
          {testResult}
        </div>
      )}

      <div className="rounded-2xl p-4" style={{ background: 'rgba(255, 71, 87, 0.08)', border: '1px solid rgba(255, 71, 87, 0.2)' }}>
        <div className="text-xs font-semibold mb-2" style={{ color: '#ff4757' }}>DANGER ZONE</div>
        <button
          onClick={() => {
            if (confirm('Delete all data?')) {
              fetch('/api/reset', { method: 'POST' }).then(() => window.location.reload())
            }
          }}
          className="rounded-xl px-4 py-2 text-xs font-bold"
          style={{ background: 'rgba(255, 71, 87, 0.2)', color: '#ff4757' }}
        >
          Reset all data
        </button>
      </div>
    </div>
  )
}
