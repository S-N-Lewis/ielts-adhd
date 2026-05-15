import type { WritingEvaluation, AIProvider } from './types'

let clientConfig: any = null

export function saveClientConfig(config: any) {
  clientConfig = config
}

export const MODEL_PRESETS: { label: string; model: string; provider: AIProvider; baseUrl: string; desc: string }[] = [
  { label: 'Nemotron 120B ⭐', model: 'nvidia/nemotron-3-super-120b-a12b:free', provider: 'custom', baseUrl: 'https://openrouter.ai/api/v1/chat/completions', desc: 'Best free model for evaluation' },
  { label: 'DeepSeek V4 Flash', model: 'deepseek/deepseek-v4-flash:free', provider: 'custom', baseUrl: 'https://openrouter.ai/api/v1/chat/completions', desc: '1M context, fast' },
  { label: 'Llama 3.3 70B', model: 'meta-llama/llama-3.3-70b-instruct:free', provider: 'custom', baseUrl: 'https://openrouter.ai/api/v1/chat/completions', desc: 'Meta, reliable quality' },
  { label: 'MiniMax M2.5', model: 'minimax/minimax-m2.5:free', provider: 'custom', baseUrl: 'https://openrouter.ai/api/v1/chat/completions', desc: 'Good all-rounder' },
  { label: 'Qwen3 Coder', model: 'qwen/qwen3-coder:free', provider: 'custom', baseUrl: 'https://openrouter.ai/api/v1/chat/completions', desc: 'Strong for structured output' },
  { label: 'Claude Sonnet', model: 'claude-sonnet-4-20250514', provider: 'claude', baseUrl: 'https://api.anthropic.com/v1/messages', desc: 'Best quality, needs API key' },
  { label: 'GPT-4o Mini', model: 'gpt-4o-mini', provider: 'openai', baseUrl: 'https://api.openai.com/v1/chat/completions', desc: 'OpenAI, cheap & capable' },
  { label: 'Ollama Local', model: 'llama3', provider: 'custom', baseUrl: 'http://localhost:11434/api/chat', desc: 'Local, free, offline' },
]

export function getAIConfig() {
  if (clientConfig) return clientConfig
  if (typeof window === 'undefined') {
    return {
      provider: (process.env.AI_PROVIDER || 'mock') as AIProvider,
      apiKey: process.env.AI_API_KEY || '',
      model: process.env.AI_MODEL || '',
      baseUrl: process.env.AI_BASE_URL || '',
    }
  }
  const stored = localStorage.getItem('ai-config')
  if (stored) return JSON.parse(stored)
  return { provider: 'mock', apiKey: '', model: '', baseUrl: '' }
}

function mockEvaluate(_taskType: string, essay: string): WritingEvaluation {
  const length = essay.length
  const hasStructure = /first(ly)?|second(ly)?|third(ly)?|finally|in conclusion/i.test(essay)
  const hasExamples = /for example|for instance|such as|like/i.test(essay)
  const hasComplex = /although|however|therefore|nevertheless|consequently/i.test(essay)

  let band = 5.0
  if (length > 150) band += 0.5
  if (hasStructure) band += 0.5
  if (hasExamples) band += 0.5
  if (hasComplex) band += 0.5
  band = Math.min(band, 7.5)

  return {
    band: Math.round(band * 2) / 2,
    breakdown: {
      tr: Math.round((band - 0.5 + Math.random()) * 2) / 2,
      cc: Math.round((band - 0.3 + Math.random()) * 2) / 2,
      lr: Math.round((band - 0.8 + Math.random()) * 2) / 2,
      gra: Math.round((band - 0.6 + Math.random()) * 2) / 2,
    },
    feedback: `Great effort! Your essay has ${essay.split(' ').length} words. ${hasStructure ? 'Good use of structure. ' : 'Try using clearer paragraph structure. '}${hasExamples ? 'Nice examples. ' : 'Add specific examples to support your points. '}${hasComplex ? 'Good sentence variety. ' : 'Try using more complex sentence structures. '}`,
    improvements: [
      'Add a clear thesis statement in your introduction',
      'Use more linking words to connect ideas',
      'Include specific examples for each main point',
      'Vary your sentence structures',
    ],
  }
}

function extractJSON(text: string): any {
  const brace = text.indexOf('{')
  if (brace === -1) throw new Error(`No JSON found in: ${text.slice(0, 200)}`)
  let depth = 0, start = brace
  for (let i = start; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}') { depth--; if (depth === 0) return JSON.parse(text.slice(start, i + 1)) }
  }
  const partial = text.slice(start)
  try { return JSON.parse(partial) } catch {}
  const closed = partial + '}'.repeat(depth)
  try { return JSON.parse(closed) } catch {}
  const cleaned = closed.replace(/:\s*"[^"]*\n/g, ': "truncated",').replace(/:\s*\[[^\]]*$/g, ': []')
  try { return JSON.parse(cleaned + (cleaned.endsWith('}') ? '' : '}')) } catch {}
  throw new Error(`Cannot parse JSON: ${partial.slice(0, 200)}`)
}

async function callAPI(baseUrl: string, apiKey: string, model: string, systemPrompt: string, userPrompt: string) {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: `${systemPrompt}\n\nIMPORTANT: Output ONLY the JSON object. Never include reasoning, thinking, or any text outside the JSON.` },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.1,
      max_tokens: 4096,
      stream: false,
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API ${res.status}: ${text.slice(0, 200)}`)
  }
  const data = await res.json()
  const raw = data.choices?.[0]?.message?.content || data.message?.content || ''
  if (!raw) throw new Error(`Empty response: ${JSON.stringify(data).slice(0, 200)}`)
  const sanitized = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
  return extractJSON(sanitized)
}

export async function evaluateWriting(
  taskType: string,
  prompt: string,
  essay: string
): Promise<WritingEvaluation> {
  const config = getAIConfig()

  if (config.provider === 'mock' || !config.apiKey) {
    return mockEvaluate(taskType, essay)
  }

  const systemPrompt = `You are an IELTS examiner. Output JSON only.

Return this exact JSON structure with no other text:
{
  "band": 5.5,
  "breakdown": { "tr": 5.5, "cc": 5.5, "lr": 5.5, "gra": 5.5 },
  "feedback": "2-3 sentences",
  "improvements": ["tip1", "tip2", "tip3"]
}
band: 0-9 in 0.5 increments. breakdown: tr=task response, cc=coherence, lr=vocabulary, gra=grammar.
feedback: concise. improvements: 3-5 specific tips.
NO reasoning. NO explanation. ONLY JSON. Start with {.`

  const userPrompt = `Task type: ${taskType}
Prompt: ${prompt}
Essay:
${essay}

Evaluate this essay and return the JSON.`

  try {
    if (config.provider === 'openai') {
      return await callAPI(
        config.baseUrl || 'https://api.openai.com/v1/chat/completions',
        config.apiKey,
        config.model || 'gpt-4o-mini',
        systemPrompt,
        userPrompt
      )
    }

    if (config.provider === 'claude') {
      const res = await fetch(config.baseUrl || 'https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: config.model || 'claude-3-5-haiku-latest',
          max_tokens: 1000,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Claude ${res.status}: ${text.slice(0, 200)}`)
      }
      const data = await res.json()
      return JSON.parse(data.content[0].text)
    }

    if (config.provider === 'custom') {
      return await callAPI(
        config.baseUrl || 'http://localhost:11434/api/chat',
        config.apiKey,
        config.model || 'llama3',
        systemPrompt,
        userPrompt
      )
    }
  } catch (e: any) {
    console.error('AI evaluation failed:', e)
    return {
      band: 0,
      breakdown: { tr: 0, cc: 0, lr: 0, gra: 0 },
      feedback: `⚠️ AI评分失败: ${e.message}。已降级到离线评分模式。`,
      improvements: ['请检查 Settings 页面的 AI 配置是否正确', '确认 API Key 有效', '确认网络连接正常'],
    }
  }

  return mockEvaluate(taskType, essay)
}
