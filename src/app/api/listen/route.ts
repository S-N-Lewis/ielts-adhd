import { NextResponse } from 'next/server'
import { listeningSections } from '@/lib/listening-data'

export async function POST(req: Request) {
  const { sectionId, answers } = await req.json()
  const section = listeningSections.find(s => s.id === sectionId)
  if (!section) return NextResponse.json({ error: 'not found' }, { status: 404 })

  let correct = 0
  const results = section.questions.map((q) => {
    const userAnswer = (answers[q.id] || '').trim().toLowerCase()
    const correctAnswer = q.answer.trim().toLowerCase()
    const isCorrect = userAnswer === correctAnswer
    if (isCorrect) correct++
    return { id: q.id, correctAnswer: q.answer, isCorrect, userAnswer: answers[q.id] || '' }
  })

  const total = section.questions.length
  const rawScore = correct * (40 / total)
  const band = rawScore >= 36 ? 8 : rawScore >= 30 ? 7 : rawScore >= 23 ? 6 : rawScore >= 15 ? 5 : 4

  return NextResponse.json({ correct, total, rawScore: Math.round(rawScore), band, results })
}

export async function GET() {
  const sections = listeningSections.map(({ id, title, context, questions }) => ({
    id, title, context, questionCount: questions.length,
  }))
  return NextResponse.json(sections)
}
