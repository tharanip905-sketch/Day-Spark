export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'crimson' }) {
  const accentRing =
    accent === 'emerald'
      ? 'from-emerald-500/25 to-[#24060B]/60 text-emerald-300 border-emerald-400/35'
      : accent === 'amber'
        ? 'from-amber-500/25 to-[#24060B]/60 text-amber-300 border-amber-400/35'
        : accent === 'burgundy'
          ? 'from-[#24060B] to-[#8B1221]/45 text-rose-200 border-[#8B1221]/60'
          : 'from-[#B81D31]/35 to-[#24060B]/80 text-white border-[#8B1221]/65';

  return (
    <div className="glass-card-hover rounded-2xl p-5 relative overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-300/80">
            {title}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-white">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs text-neutral-300/80">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentRing}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-[#8B1221]/25 blur-2xl" />
    </div>
  );
}
