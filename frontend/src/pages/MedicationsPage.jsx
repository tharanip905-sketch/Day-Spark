import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Circle, Clock, Edit3, Pill, Plus, Trash2, X } from 'lucide-react';
import api from '../api/client';
import StatCard from '../components/StatCard';
import { useToast } from '../context/ToastContext';

const FREQUENCIES = ['Once Daily', 'Twice Daily', 'Three Times Daily', 'Weekly', 'As Needed'];

export default function MedicationsPage() {
  const { showToast } = useToast();
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Once Daily');
  const [scheduleTime, setScheduleTime] = useState('08:00 AM');
  const [prescribedBy, setPrescribedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMedications = useCallback(async () => {
    try {
      const { data } = await api.get('/medications');
      setMedications(data.medications);
    } catch {
      showToast('Failed to load medications.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMedications();
  }, [loadMedications]);

  const openModal = (med = null) => {
    setEditing(med);
    if (med) {
      setName(med.name);
      setDosage(med.dosage);
      setFrequency(med.frequency);
      setScheduleTime(med.scheduleTime);
      setPrescribedBy(med.prescribedBy || '');
      setNotes(med.notes || '');
    } else {
      setName('');
      setDosage('');
      setFrequency('Once Daily');
      setScheduleTime('08:00 AM');
      setPrescribedBy('');
      setNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name, dosage, frequency, scheduleTime, prescribedBy, notes };
      if (editing) {
        await api.put(`/medications/${editing._id}`, payload);
        showToast('Medication updated!');
      } else {
        await api.post('/medications', payload);
        showToast('Medication added!');
      }
      setModalOpen(false);
      await loadMedications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save medication.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTaken = async (id) => {
    try {
      await api.patch(`/medications/${id}/toggle`);
      await loadMedications();
    } catch {
      showToast('Could not update dose status.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/medications/${id}`);
      showToast('Medication removed.', 'info');
      setMedications((prev) => prev.filter((m) => m._id !== id));
    } catch {
      showToast('Could not remove medication.', 'error');
    }
  };

  const takenCount = medications.filter((m) => m.takenToday).length;
  const adherence = medications.length ? Math.round((takenCount / medications.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Active Prescriptions"
          value={medications.length}
          subtitle="Daily & scheduled doses"
          icon={Pill}
          accent="crimson"
        />
        <StatCard
          title="Taken Today"
          value={takenCount}
          subtitle={`${medications.length - takenCount} remaining today`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Daily Adherence"
          value={`${adherence}%`}
          subtitle="Today's dose completion"
          icon={Clock}
          accent="burgundy"
        />
      </section>

      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Medication Schedule</h2>
          <p className="text-xs text-neutral-400">
            Track daily prescriptions, dosages, and check off completed doses
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="crimson-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Add Medication
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card rounded-2xl h-36 animate-pulse" />
          ))}
        </div>
      ) : medications.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-base font-bold text-white">No medications tracked yet</p>
          <p className="text-xs text-neutral-400 mt-1">
            Add your prescriptions or daily supplements to track adherence.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {medications.map((med) => (
            <div key={med._id} className="glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleTaken(med._id)}
                    className="mt-0.5 shrink-0 hover:scale-110 transition-transform"
                    title={med.takenToday ? 'Mark as pending' : 'Mark dose taken'}
                  >
                    {med.takenToday ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                    ) : (
                      <Circle className="h-6 w-6 text-neutral-400 hover:text-[#E6495E]" />
                    )}
                  </button>
                  <div>
                    <h3 className="text-base font-bold text-white">{med.name}</h3>
                    <p className="text-xs text-rose-200/85 font-semibold mt-0.5">
                      {med.dosage} · {med.frequency} · {med.scheduleTime}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    med.takenToday
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                      : 'bg-[#8B1221]/30 text-rose-100 border-[#E6495E]/50'
                  }`}
                >
                  {med.takenToday ? 'Taken Today' : 'Due'}
                </span>
              </div>

              {(med.prescribedBy || med.notes) && (
                <div className="rounded-xl bg-[#0B080A]/65 border border-[#8B1221]/25 p-3 text-xs text-neutral-300 space-y-1">
                  {med.prescribedBy && (
                    <p>
                      <span className="text-neutral-400">Prescribed by:</span> {med.prescribedBy}
                    </p>
                  )}
                  {med.notes && <p className="text-neutral-300/90">{med.notes}</p>}
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleToggleTaken(med._id)}
                  className="crimson-outline-btn rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                >
                  {med.takenToday ? 'Undo Dose' : 'Mark Dose Taken'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openModal(med)}
                    className="crimson-outline-btn rounded-xl p-2"
                    aria-label={`Edit ${med.name}`}
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(med._id)}
                    className="rounded-xl border border-[#E6495E]/40 bg-[#8B1221]/20 p-2 text-rose-200 hover:bg-[#8B1221]/45 transition-all"
                    aria-label={`Delete ${med.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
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
                {editing ? 'Edit Medication' : 'Add Medication'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Medication Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Lisinopril"
                    className="mt-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Dosage *
                  </label>
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g., 10 mg"
                    className="mt-input"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Frequency
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="mt-input"
                  >
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Schedule Time
                  </label>
                  <input
                    type="text"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    placeholder="08:00 AM"
                    className="mt-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Prescribed By
                </label>
                <input
                  type="text"
                  value={prescribedBy}
                  onChange={(e) => setPrescribedBy(e.target.value)}
                  placeholder="Dr. Elena Carter"
                  className="mt-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-input resize-none"
                  placeholder="Take with food or water..."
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
                  {saving ? 'Saving...' : 'Save Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
