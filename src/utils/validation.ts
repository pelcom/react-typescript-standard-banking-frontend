export function isValidMoneyAmount(raw: string): boolean {
  const s = raw.trim()
  if (!s) return false
  // 2 decimal places max
  if (!/^\d+(?:\.\d{1,2})?$/.test(s)) return false
  // must be > 0
  const n = Number(s)
  return Number.isFinite(n) && n > 0
}

export function normalizeMoney(raw: string): string {
  const s = raw.trim()
  if (s === '') return ''
  // keep as string; backend enforces <=2dp
  return s
}
