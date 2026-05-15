import { NextResponse } from 'next/server'
import { checkIn } from '@/lib/db'

export async function POST(req: Request) {
  const { minutes } = await req.json()
  const result = checkIn(minutes || 10)
  return NextResponse.json(result)
}
