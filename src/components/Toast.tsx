export default function Toast({ kind, text }: { kind: 'error' | 'success' | 'info'; text: string }) {
  const base = 'rounded-xl border px-3 py-2 text-sm'
  const cls =
    kind === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : kind === 'error'
        ? 'border-red-200 bg-red-50 text-red-800'
        : 'border-slate-200 bg-slate-50 text-slate-700'
  return <div className={`${base} ${cls}`}>{text}</div>
}
