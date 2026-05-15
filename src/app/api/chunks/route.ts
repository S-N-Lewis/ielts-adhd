import { NextResponse } from 'next/server'
import { addChunk, getChunks, deleteChunk } from '@/lib/db'

export async function GET() {
  const chunks = getChunks()
  return NextResponse.json(chunks)
}

export async function POST(req: Request) {
  const { phrase, meaning, source, example, tags } = await req.json()
  addChunk(phrase, meaning, source, example, tags)
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const { id } = await req.json()
  deleteChunk(id)
  return NextResponse.json({ ok: true })
}
