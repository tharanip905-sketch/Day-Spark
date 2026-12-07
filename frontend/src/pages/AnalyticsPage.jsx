import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Clock, Flame, TrendingUp } from 'lucide-react';
import api from '../api/client';
import StatCard from '../components/StatCard';
import { useToast } from '../context/ToastContext';

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    try {
      const [statsRes, medsRes] = await Promise.all([
        api.get('/tasks/stats'),
        api.get('/medications'),
      ]);
      setStats(statsRes.data);
      setMeds(medsRes.data.medications || []);
    } catch {
      showToast('Failed to load analytics data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-2xl h-32 animate-pulse" />
          ))}
        </div>
        <div className="glass-card rounded-3xl h-80 animate-pulse" />
      </div>
    );
  }

  const weekly = stats?.weeklyStats || [];
  const maxDayTotal = Math.max(
    1,
    ...weekly.map((d) => Math.max(d.completed, d.pending, d.completed + d.pending))
  );

  const totalTasks = stats?.totalTasks || 0;
  const completedTasks = stats?.completedTasks || 0;
  const pendingTasks = stats?.pendingTasks || 0;
  const completionRate = stats?.completionRate || 0;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  const weeklyCompletedSum = weekly.reduce((acc, d) => acc + d.completed, 0);
  const medsTaken = meds.filter((m) => m.takenToday).length;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Care Adherence"
          value={`${completionRate}%`}
          subtitle={`${completedTasks} of ${totalTasks} tasks`}
          icon={TrendingUp}
          accent="crimson"
        />
        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          subtitle="Total care actions done"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          subtitle={`${stats?.overdueTasks || 0} overdue`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="7-Day Velocity"
          value={weeklyCompletedSum}
          subtitle={`${medsTaken}/${meds.length} meds taken today`}
          icon={Flame}
          accent="burgundy"
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 glass-card rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Weekly Healthcare Productivity</h2>
                <p className="text-xs text-neutral-400">
                  Completed vs. scheduled pending care tasks over the past 7 days
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-neutral-200">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E6495E] shadow-crimson-sm" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5 text-neutral-300">
                <span className="h-2.5 w-2.5 rounded-full bg-[#24060B] border border-[#8B1221]" />
                Pending
              </span>
            </div>
          </div>

          <div className="h-64 flex items-end justify-between gap-3 sm:gap-5 pt-6 pb-2 border-b border-white/10">
            {weekly.map((item) => {
              const completedHeight = Math.round((item.completed / maxDayTotal) * 100);
              const pendingHeight = Math.round((item.pending / maxDayTotal) * 100);

              return (
                <div
                  key={item.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2 h-48">
                    <div className="relative flex flex-col items-center justify-end h-full w-4 sm:w-6">
                      <span className="mb-1 text-[10px] font-bold text-[#E6495E] opacity-85 group-hover:opacity-100">
                        {item.completed}
                      </span>
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-[#8B1221] to-[#FF4D64] shadow-crimson-sm transition-all duration-500"
                        style={{
                          height: `${Math.max(item.completed > 0 ? 12 : 4, completedHeight)}%`,
                        }}
                        title={`${item.day}: ${item.completed} completed`}
                      />
                    </div>

                    <div className="relative flex flex-col items-center justify-end h-full w-4 sm:w-6">
                      <span className="mb-1 text-[10px] font-semibold text-neutral-400">
                        {item.pending}
                      </span>
                      <div
                        className="w-full rounded-t-lg bg-[#24060B] border border-[#8B1221]/65 transition-all duration-500"
                        style={{
                          height: `${Math.max(item.pending > 0 ? 12 : 4, pendingHeight)}%`,
                        }}
                        title={`${item.day}: ${item.pending} pending`}
                      />
                    </div>
                  </div>
                  <span className="mt-3 text-xs font-semibold text-neutral-300">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Completed vs Pending</h2>
            <p className="text-xs text-neutral-400 mt-0.5">Overall care task execution ratio</p>
          </div>

          <div className="my-6 flex items-center justify-center relative">
            <svg className="h-44 w-44 -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={radius}
                stroke="rgba(139, 18, 33, 0.25)"
                strokeWidth="14"
                fill="none"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                stroke="url(#crimsonGradient)"
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="crimsonGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8B1221" />
                  <stop offset="100%" stopColor="#FF4D64" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-white">{completionRate}%</span>
              <span className="text-[11px] uppercase tracking-wider text-[#E6495E]">Done</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#8B1221]/35 bg-[#0B080A]/70 p-3 text-center">
              <p className="text-xs text-neutral-400">Completed</p>
              <p className="text-xl font-bold text-[#E6495E] mt-0.5">{completedTasks}</p>
            </div>
            <div className="rounded-xl border border-[#8B1221]/35 bg-[#0B080A]/70 p-3 text-center">
              <p className="text-xs text-neutral-400">Pending</p>
              <p className="text-xl font-bold text-white mt-0.5">{pendingTasks}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card rounded-3xl p-6">
        <h2 className="text-lg font-bold text-white mb-1">Priority Breakdown</h2>
        <p className="text-xs text-neutral-400 mb-5">
          Completed and pending volume across clinical priority levels
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(['High', 'Medium', 'Low']).map((level) => {
            const p = stats?.priorityBreakdown?.[level] || { total: 0, completed: 0, pending: 0 };
            const pct = p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0;

            return (
              <div
                key={level}
                className="rounded-2xl border border-[#8B1221]/35 bg-[#0B080A]/65 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{level} Priority</span>
                  <span className="text-xs font-semibold text-[#E6495E]">{pct}% done</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#0B080A] border border-[#8B1221]/40 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      level === 'High'
                        ? 'bg-gradient-to-r from-[#8B1221] to-[#FF4D64]'
                        : level === 'Medium'
                          ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                          : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-neutral-400">
                  <span>{p.completed} completed</span>
                  <span>{p.pending} pending</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
