import { HeartPulse } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#B81D31] via-[#8B1221] to-[#24060B] border border-white/15 shadow-crimson-sm">
        <HeartPulse className="h-5 w-5 text-white stroke-[2.3]" />
        <span className="absolute -inset-0.5 rounded-xl bg-[#8B1221]/35 blur-sm -z-10" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="text-xl font-extrabold tracking-tight text-white">
            Medi<span className="text-[#E6495E]">Task</span>
          </span>
          <p className="text-[10px] uppercase tracking-[0.22em] text-rose-200/75 font-semibold">
            Clinical Care OS
          </p>
        </div>
      )}
    </div>
  );
}
