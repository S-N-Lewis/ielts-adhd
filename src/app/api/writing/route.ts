import { NextResponse } from 'next/server'
import { evaluateWriting, saveClientConfig } from '@/lib/ai'
import { addWritingPractice, getWritingPractices } from '@/lib/db'

export async function GET() {
  const practices = getWritingPractices()
  return NextResponse.json(practices)
}

export async function POST(req: Request) {
  const { taskType, prompt, essay, durationMinutes, aiConfig } = await req.json()
  if (aiConfig) saveClientConfig(aiConfig)
  const evaluation = await evaluateWriting(taskType, prompt, essay)
  const id = addWritingPractice(taskType, prompt, essay, evaluation.band, JSON.stringify(evaluation), durationMinutes || 0)
  return NextResponse.json({ id, ...evaluation })
}
