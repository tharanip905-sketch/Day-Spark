const PRIORITY_STYLES = {
  High: 'bg-[#8B1221]/35 text-rose-100 border-[#E6495E]/60 shadow-[0_0_14px_rgba(139,18,33,0.4)]',
  Medium: 'bg-amber-500/15 text-amber-200 border-amber-400/40',
  Low: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
};

export default function PriorityBadge({ priority = 'Medium' }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          priority === 'High'
            ? 'bg-[#FF4D64]'
            : priority === 'Medium'
              ? 'bg-amber-400'
              : 'bg-emerald-400'
        }`}
      />
      {priority}
    </span>
  );
}
