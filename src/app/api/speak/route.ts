import { NextResponse } from 'next/server'
import { evaluateWriting, saveClientConfig } from '@/lib/ai'

export async function POST(req: Request) {
  const { part, prompt, transcript, aiConfig } = await req.json()
  if (aiConfig) saveClientConfig(aiConfig)

  const evaluation = await evaluateWriting(
    'speaking',
    `IELTS Speaking Part ${part} prompt: ${prompt}`,
    transcript
  )

  const speakFeedback = {
    fluency: Math.round((evaluation.breakdown.tr + evaluation.breakdown.cc) / 2 * 10) / 10,
    vocabulary: evaluation.breakdown.lr,
    grammar: evaluation.breakdown.gra,
    band: evaluation.band,
    feedback: evaluation.feedback,
    improvements: evaluation.improvements,
  }

  return NextResponse.json(speakFeedback)
}

export async function GET() {
  return NextResponse.json({ ok: true })
}
