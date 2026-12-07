import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ClipboardPlus, Edit3, Plus, Trash2, X } from 'lucide-react';
import api from '../api/client';
import StatCard from '../components/StatCard';
import { useToast } from '../context/ToastContext';

const CHECKUP_CATEGORIES = [
  'Annual Physical',
  'Blood Panel',
  'Dental',
  'Vision',
  'Cardiology',
  'Imaging',
  'Other',
];

export default function CheckupsPage() {
  const { showToast } = useToast();
  const [checkups, setCheckups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Annual Physical');
  const [provider, setProvider] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [status, setStatus] = useState('Upcoming');
  const [resultSummary, setResultSummary] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCheckups = useCallback(async () => {
    try {
      const { data } = await api.get('/checkups');
      setCheckups(data.checkups);
    } catch {
      showToast('Failed to load health checkups.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCheckups();
  }, [loadCheckups]);

  const openModal = (item = null) => {
    setEditing(item);
    if (item) {
      setTitle(item.title);
      setCategory(item.category);
      setProvider(item.provider || '');
      setScheduledDate(new Date(item.scheduledDate).toISOString().slice(0, 10));
      setStatus(item.status || 'Upcoming');
      setResultSummary(item.resultSummary || '');
    } else {
      setTitle('');
      setCategory('Annual Physical');
      setProvider('MediTask Diagnostics Lab');
      setScheduledDate(new Date().toISOString().slice(0, 10));
      setStatus('Upcoming');
      setResultSummary('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        category,
        provider,
        scheduledDate: new Date(`${scheduledDate}T12:00:00`).toISOString(),
        status,
        resultSummary,
      };
      if (editing) {
        await api.put(`/checkups/${editing._id}`, payload);
        showToast('Health checkup updated!');
      } else {
        await api.post('/checkups', payload);
        showToast('Health checkup scheduled!');
      }
      setModalOpen(false);
      await loadCheckups();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save health checkup.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/checkups/${id}`);
      showToast('Health checkup removed.', 'info');
      setCheckups((prev) => prev.filter((c) => c._id !== id));
    } catch {
      showToast('Could not remove checkup.', 'error');
    }
  };

  const upcomingCount = checkups.filter((c) => c.status === 'Upcoming').length;
  const completedCount = checkups.filter((c) => c.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Total Screenings"
          value={checkups.length}
          subtitle="Preventive & diagnostic tests"
          icon={ClipboardPlus}
          accent="crimson"
        />
        <StatCard
          title="Upcoming"
          value={upcomingCount}
          subtitle="Scheduled screenings"
          icon={Calendar}
          accent="burgundy"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          subtitle="Results logged"
          icon={CheckCircle2}
          accent="emerald"
        />
      </section>

      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Health Checkups &amp; Screenings</h2>
          <p className="text-xs text-neutral-400">
            Keep track of annual physicals, lab panels, dental, and vision exams
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="crimson-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Add Checkup
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card rounded-2xl h-32 animate-pulse" />
          ))}
        </div>
      ) : checkups.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-base font-bold text-white">No health checkups added</p>
          <p className="text-xs text-neutral-400 mt-1">
            Add routine checkups and screenings to stay ahead of preventive care.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {checkups.map((item) => (
            <div key={item._id} className="glass-card-hover rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-[#8B1221]/30 border border-[#E6495E]/45 px-2.5 py-0.5 text-[11px] font-semibold text-rose-100 mb-2">
                    {item.category}
                  </span>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">{item.provider}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                    item.status === 'Completed'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                      : item.status === 'Overdue'
                        ? 'bg-[#8B1221]/45 text-rose-100 border-[#E6495E]/70'
                        : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="text-xs text-neutral-300 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#E6495E]" />
                {new Date(item.scheduledDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>

              {item.resultSummary && (
                <p className="rounded-xl bg-[#0B080A]/65 border border-[#8B1221]/25 p-3 text-xs text-neutral-300">
                  {item.resultSummary}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openModal(item)}
                  className="crimson-outline-btn rounded-xl p-2"
                  aria-label={`Edit ${item.title}`}
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="rounded-xl border border-[#E6495E]/40 bg-[#8B1221]/20 p-2 text-rose-200 hover:bg-[#8B1221]/45 transition-all"
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-lg rounded-2xl p-6 border border-[#8B1221]/55 shadow-crimson-md">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">
                {editing ? 'Edit Health Checkup' : 'Add Health Checkup'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Checkup Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Comprehensive Blood Panel"
                  className="mt-input"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-input"
                  >
                    {CHECKUP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Scheduled Date *
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="mt-input [color-scheme:dark]"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Clinic / Provider
                  </label>
                  <input
                    type="text"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="mt-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Status
                  </label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-input">
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Results / Notes
                </label>
                <textarea
                  rows={2}
                  value={resultSummary}
                  onChange={(e) => setResultSummary(e.target.value)}
                  className="mt-input resize-none"
                  placeholder="Vitals summary, fasting prep, or lab notes..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="crimson-outline-btn rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="crimson-btn rounded-xl px-5 py-2 text-xs">
                  {saving ? 'Saving...' : 'Save Checkup'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
