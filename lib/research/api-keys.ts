import crypto from 'crypto'
import prisma from '@/lib/db'

/**
 * Search API keys (Serper) managed from the admin panel.
 * Stored encrypted in the settings table under a "secret_" key, which the public
 * settings endpoint never returns. When one key runs out of credits the next is used.
 */

const SETTING_KEY = 'secret_serper_keys'

export interface StoredKey {
  id: string
  label: string
  enc: string
  last4: string
  addedAt: string
  used: number
  disabled?: boolean
  exhaustedAt?: string | null
  exhaustedReason?: string | null
}

function cipherKey(): Buffer {
  const s = process.env.NEXTAUTH_SECRET
  if (!s) throw new Error('NEXTAUTH_SECRET is not set; cannot protect API keys.')
  return crypto.createHash('sha256').update('research-keys:' + s).digest()
}

function encrypt(text: string): string {
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', cipherKey(), iv)
  const ct = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64')
}

function decrypt(enc: string): string | null {
  try {
    const raw = Buffer.from(enc, 'base64')
    const d = crypto.createDecipheriv('aes-256-gcm', cipherKey(), raw.subarray(0, 12))
    d.setAuthTag(raw.subarray(12, 28))
    return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8')
  } catch {
    return null // e.g. NEXTAUTH_SECRET was changed: the key must be added again
  }
}

async function load(): Promise<StoredKey[]> {
  const row = await prisma.setting.findUnique({ where: { key: SETTING_KEY } })
  if (!row) return []
  try {
    const parsed = JSON.parse(row.value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function save(keys: StoredKey[]) {
  const value = JSON.stringify(keys)
  await prisma.setting.upsert({
    where: { key: SETTING_KEY },
    update: { value },
    create: { key: SETTING_KEY, value, group: 'research', isPublic: false },
  })
}

export interface PublicKeyInfo {
  id: string
  label: string
  masked: string
  status: 'active' | 'exhausted' | 'disabled' | 'unreadable'
  reason?: string | null
  used: number
  addedAt: string
}

export async function listKeys(): Promise<{ keys: PublicKeyInfo[]; envKeySet: boolean }> {
  const keys = await load()
  return {
    envKeySet: !!process.env.SERPER_API_KEY,
    keys: keys.map((k) => ({
      id: k.id,
      label: k.label,
      masked: '••••••••' + k.last4,
      status: decrypt(k.enc) === null ? 'unreadable' : k.disabled ? 'disabled' : k.exhaustedAt ? 'exhausted' : 'active',
      reason: k.exhaustedReason,
      used: k.used,
      addedAt: k.addedAt,
    })),
  }
}

export async function addKey(label: string, plain: string): Promise<string> {
  const keys = await load()
  const id = crypto.randomUUID()
  keys.push({
    id,
    label: label.trim().slice(0, 60) || 'Serper key ' + (keys.length + 1),
    enc: encrypt(plain),
    last4: plain.slice(-4),
    addedAt: new Date().toISOString(),
    used: 0,
  })
  await save(keys)
  return id
}

export async function removeKey(id: string) {
  await save((await load()).filter((k) => k.id !== id))
}

export async function updateKey(id: string, patch: Partial<Pick<StoredKey, 'disabled' | 'exhaustedAt' | 'exhaustedReason'>>) {
  const keys = await load()
  const k = keys.find((x) => x.id === id)
  if (!k) return
  Object.assign(k, patch)
  await save(keys)
}

/** Keys to try, in order: panel keys that still work, then the server environment key. */
export async function getUsableKeys(): Promise<Array<{ id: string; key: string }>> {
  const out: Array<{ id: string; key: string }> = []
  for (const k of await load()) {
    if (k.disabled || k.exhaustedAt) continue
    const plain = decrypt(k.enc)
    if (plain) out.push({ id: k.id, key: plain })
  }
  if (process.env.SERPER_API_KEY) out.push({ id: 'env', key: process.env.SERPER_API_KEY })
  return out
}

export async function recordUse(id: string) {
  if (id === 'env') return
  const keys = await load()
  const k = keys.find((x) => x.id === id)
  if (!k) return
  k.used = (k.used || 0) + 1
  await save(keys)
}

export async function markExhausted(id: string, reason: string) {
  if (id === 'env') return
  await updateKey(id, { exhaustedAt: new Date().toISOString(), exhaustedReason: reason })
}
