export default function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="text-sm text-slate-600 flex items-center gap-2">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      <span>{label}</span>
    </div>
  );
}
