import { useCallback, useEffect, useState } from 'react';
import { Activity, Droplets, Footprints, HeartPulse, Moon, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import StatCard from '../components/StatCard';
import { useToast } from '../context/ToastContext';

const MOODS = ['Energized', 'Balanced', 'Tired', 'Stressed', 'Recovering'];

export default function WellnessPage() {
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [waterGlasses, setWaterGlasses] = useState(8);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [activeMinutes, setActiveMinutes] = useState(40);
  const [steps, setSteps] = useState(8500);
  const [heartRateBpm, setHeartRateBpm] = useState(70);
  const [mood, setMood] = useState('Energized');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadLogs = useCallback(async () => {
    try {
      const { data } = await api.get('/wellness');
      setLogs(data.logs);
    } catch {
      showToast('Failed to load wellness logs.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/wellness', {
        waterGlasses,
        sleepHours,
        activeMinutes,
        steps,
        heartRateBpm,
        mood,
        notes,
      });
      setNotes('');
      showToast('Daily wellness entry logged!');
      await loadLogs();
    } catch {
      showToast('Could not save wellness log.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/wellness/${id}`);
      showToast('Wellness entry removed.', 'info');
      setLogs((prev) => prev.filter((l) => l._id !== id));
    } catch {
      showToast('Could not remove wellness entry.', 'error');
    }
  };

  const latest = logs[0] || {
    waterGlasses: 0,
    sleepHours: 0,
    steps: 0,
    heartRateBpm: 72,
    activeMinutes: 0,
  };

  const stepGoalPct = Math.min(100, Math.round(((latest.steps || 0) / 10000) * 100));
  const waterGoalPct = Math.min(100, Math.round(((latest.waterGlasses || 0) / 8) * 100));

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Hydration"
          value={`${latest.waterGlasses} / 8`}
          subtitle={`${waterGoalPct}% of daily water goal`}
          icon={Droplets}
          accent="crimson"
        />
        <StatCard
          title="Sleep Duration"
          value={`${latest.sleepHours}h`}
          subtitle="Latest rest logged"
          icon={Moon}
          accent="burgundy"
        />
        <StatCard
          title="Daily Steps"
          value={(latest.steps || 0).toLocaleString()}
          subtitle={`${stepGoalPct}% of 10,000 goal`}
          icon={Footprints}
          accent="emerald"
        />
        <StatCard
          title="Resting Heart Rate"
          value={`${latest.heartRateBpm} bpm`}
          subtitle={`${latest.activeMinutes} active mins`}
          icon={HeartPulse}
          accent="crimson"
        />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Log Today's Wellness */}
        <form onSubmit={handleLogSubmit} className="xl:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/50 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Log Wellness Vitals</h2>
              <p className="text-xs text-neutral-400">Record hydration, sleep, activity &amp; mood</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                Water (Glasses)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={waterGlasses}
                onChange={(e) => setWaterGlasses(e.target.value)}
                className="mt-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                Sleep (Hours)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={24}
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="mt-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                Steps
              </label>
              <input
                type="number"
                min={0}
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                className="mt-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                Active Minutes
              </label>
              <input
                type="number"
                min={0}
                value={activeMinutes}
                onChange={(e) => setActiveMinutes(e.target.value)}
                className="mt-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                Heart Rate (BPM)
              </label>
              <input
                type="number"
                min={30}
                max={220}
                value={heartRateBpm}
                onChange={(e) => setHeartRateBpm(e.target.value)}
                className="mt-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                Energy / Mood
              </label>
              <select value={mood} onChange={(e) => setMood(e.target.value)} className="mt-input">
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Wellness Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How are you feeling today?"
              className="mt-input resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="crimson-btn w-full rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            {saving ? 'Recording...' : 'Save Wellness Entry'}
          </button>
        </form>

        {/* Wellness History */}
        <div className="xl:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Wellness Logs</h2>
            <p className="text-xs text-neutral-400">Your daily biometric and wellness history</p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="glass-card rounded-2xl h-24 animate-pulse" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-400">
              No wellness entries logged yet. Use the form to record today&apos;s vitals.
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((entry) => (
                <div
                  key={entry._id}
                  className="rounded-2xl border border-[#8B1221]/30 bg-[#0B080A]/65 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#E6495E]/50 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span className="rounded-full bg-[#8B1221]/30 border border-[#E6495E]/45 px-2.5 py-0.5 text-[11px] font-semibold text-rose-100">
                        {entry.mood}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300">
                      💧 {entry.waterGlasses} glasses · 🌙 {entry.sleepHours}h sleep · 👣{' '}
                      {(entry.steps || 0).toLocaleString()} steps · ❤️ {entry.heartRateBpm} bpm
                    </p>
                    {entry.notes && <p className="text-xs text-neutral-400">{entry.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry._id)}
                    className="self-end sm:self-center rounded-xl border border-[#E6495E]/40 bg-[#8B1221]/20 p-2 text-rose-200 hover:bg-[#8B1221]/45 transition-all"
                    aria-label="Delete wellness entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
