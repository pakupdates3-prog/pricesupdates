import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN']

type AdminCheck =
  | { ok: true; userId: string; role: string }
  | { ok: false; response: NextResponse }

/** Use at the top of API handlers that only administrators may call. */
export async function requireAdmin(): Promise<AdminCheck> {
  const session = await getServerSession(authOptions)
  const user = session?.user as { id?: string; role?: string } | undefined

  if (!user?.id) {
    return { ok: false, response: NextResponse.json({ error: 'Authentication required' }, { status: 401 }) }
  }
  if (!user.role || !ADMIN_ROLES.includes(user.role)) {
    return { ok: false, response: NextResponse.json({ error: 'Administrator access required' }, { status: 403 }) }
  }
  return { ok: true, userId: user.id, role: user.role }
}
