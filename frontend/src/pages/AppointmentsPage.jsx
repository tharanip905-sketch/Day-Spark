import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Edit3, MapPin, Plus, Stethoscope, Trash2, X } from 'lucide-react';
import api from '../api/client';
import StatCard from '../components/StatCard';
import { useToast } from '../context/ToastContext';

export default function AppointmentsPage() {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [doctorName, setDoctorName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [location, setLocation] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('10:30 AM');
  const [status, setStatus] = useState('Scheduled');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAppointments = useCallback(async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments);
    } catch {
      showToast('Failed to load doctor appointments.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const openModal = (appt = null) => {
    setEditing(appt);
    if (appt) {
      setDoctorName(appt.doctorName);
      setSpecialty(appt.specialty);
      setLocation(appt.location || '');
      setAppointmentDate(new Date(appt.appointmentDate).toISOString().slice(0, 10));
      setTimeSlot(appt.timeSlot || '10:30 AM');
      setStatus(appt.status || 'Scheduled');
      setNotes(appt.notes || '');
    } else {
      setDoctorName('');
      setSpecialty('');
      setLocation('MediTask Medical Center');
      setAppointmentDate(new Date().toISOString().slice(0, 10));
      setTimeSlot('10:30 AM');
      setStatus('Scheduled');
      setNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        doctorName,
        specialty,
        location,
        appointmentDate: new Date(`${appointmentDate}T12:00:00`).toISOString(),
        timeSlot,
        status,
        notes,
      };
      if (editing) {
        await api.put(`/appointments/${editing._id}`, payload);
        showToast('Appointment updated!');
      } else {
        await api.post('/appointments', payload);
        showToast('Doctor appointment scheduled!');
      }
      setModalOpen(false);
      await loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save appointment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      showToast('Appointment removed.', 'info');
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch {
      showToast('Could not delete appointment.', 'error');
    }
  };

  const scheduledCount = appointments.filter((a) => a.status === 'Scheduled').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Total Visits"
          value={appointments.length}
          subtitle="All scheduled & past visits"
          icon={Stethoscope}
          accent="crimson"
        />
        <StatCard
          title="Upcoming Visits"
          value={scheduledCount}
          subtitle="Confirmed appointments"
          icon={Calendar}
          accent="burgundy"
        />
        <StatCard
          title="Completed Visits"
          value={completedCount}
          subtitle="Consultations finished"
          icon={CheckCircle2}
          accent="emerald"
        />
      </section>

      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Doctor Appointments</h2>
          <p className="text-xs text-neutral-400">
            Manage specialist consultations, telehealth links, and clinic visit notes
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="crimson-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Schedule Visit
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card rounded-2xl h-28 animate-pulse" />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-base font-bold text-white">No appointments scheduled</p>
          <p className="text-xs text-neutral-400 mt-1">
            Click &ldquo;Schedule Visit&rdquo; to book your next doctor consultation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appt) => (
            <div
              key={appt._id}
              className="glass-card-hover rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-bold text-white">{appt.doctorName}</h3>
                  <span className="rounded-full bg-[#8B1221]/30 border border-[#E6495E]/45 px-2.5 py-0.5 text-xs font-semibold text-rose-100">
                    {appt.specialty}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                      appt.status === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                        : appt.status === 'Cancelled'
                          ? 'bg-neutral-700/40 text-neutral-300 border-neutral-500/40'
                          : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#E6495E]" />
                    {new Date(appt.appointmentDate).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}{' '}
                    at {appt.timeSlot}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#E6495E]" />
                    {appt.location}
                  </span>
                </div>

                {appt.notes && <p className="text-xs text-neutral-400">{appt.notes}</p>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openModal(appt)}
                  className="crimson-outline-btn rounded-xl p-2.5"
                  aria-label={`Edit ${appt.doctorName}`}
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(appt._id)}
                  className="rounded-xl border border-[#E6495E]/40 bg-[#8B1221]/20 p-2.5 text-rose-200 hover:bg-[#8B1221]/45 transition-all"
                  aria-label={`Delete ${appt.doctorName}`}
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
                {editing ? 'Edit Appointment' : 'Schedule Doctor Appointment'}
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
                    Doctor Name *
                  </label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Dr. Elena Carter"
                    className="mt-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Specialty *
                  </label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="Cardiology"
                    className="mt-input"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="mt-input [color-scheme:dark]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Time Slot
                  </label>
                  <input
                    type="text"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="mt-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Location / Clinic
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Status
                  </label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-input">
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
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
                  placeholder="Questions to ask or documents to bring..."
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
                  {saving ? 'Saving...' : 'Save Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
