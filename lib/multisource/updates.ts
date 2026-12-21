import { readJson, writeJson } from './cache'

/** What was last done for each phone by the bulk spec update, kept on disk (not in the database). */
export interface UpdRec { at: string; added: number; fields: number; sig: string }
const FILE = 'spec-updates.json'

export const loadUpdates = () => readJson<Record<string, UpdRec>>(FILE, {})
export function recordUpdate(key: string, rec: UpdRec) {
  const all = loadUpdates()
  all[key] = rec
  writeJson(FILE, all)
}
/** the data a phone can be built from right now: the sites that list it + pages you pasted */
export const signatureOf = (sourceIds: string[], manualLabels: string[]) =>
  [...sourceIds.map((s) => 's:' + s), ...manualLabels.map((l) => 'm:' + l)].sort().join(',')
export const sigParts = (sig: string) => (sig ? sig.split(',') : [])

/** Phones that were tried and had too few real specs. Remembered so the auto-import never wastes time on them again
 *  (until another website starts listing the phone, which changes the signature). */
const SKIP_FILE = 'auto-skipped.json'
export const loadSkipped = () => readJson<Record<string, string>>(SKIP_FILE, {})
export function recordSkipped(key: string, sig: string) {
  const all = loadSkipped()
  all[key] = sig
  writeJson(SKIP_FILE, all)
}
