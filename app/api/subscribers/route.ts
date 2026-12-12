import { requireAdmin } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { generateToken, isValidEmail } from '@/lib/utils'

export async function GET(req: Request) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const subscribers = await prisma.subscriber.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    return NextResponse.json({ subscribers })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, name } = body

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    }

    const token = generateToken(24)

    // Check if double optin is required from settings
    const doubleOptinSetting = await prisma.setting.findUnique({
      where: { key: 'double_optin_enabled' },
    })
    const isDoubleOptin = doubleOptinSetting?.value !== 'false'

    const subscriber = await prisma.subscriber.upsert({
      where: { email },
      update: {
        name: name || undefined,
      },
      create: {
        email,
        name: name || null,
        status: isDoubleOptin ? 'PENDING' : 'CONFIRMED',
        confirmationToken: isDoubleOptin ? token : null,
        confirmedAt: isDoubleOptin ? null : new Date(),
      },
    })

    return NextResponse.json(
      {
        success: true,
        status: subscriber.status,
        message:
          subscriber.status === 'PENDING'
            ? 'Verification email sent. Please confirm your subscription.'
            : 'Subscribed successfully.',
      },
      { status: 201 }
    )
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
