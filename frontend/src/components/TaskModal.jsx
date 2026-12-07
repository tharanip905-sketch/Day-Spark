import { useEffect, useState } from 'react';
import { Calendar, Flag, Tag, X } from 'lucide-react';

const CATEGORIES = [
  'Medication',
  'Appointment',
  'Checkup',
  'Wellness',
  'Lab Work',
  'Therapy',
  'Nutrition',
  'General',
];

function formatInputDate(dateVal) {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TaskModal({ isOpen, onClose, onSave, initialTask = null, defaultDate = '' }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Medication');
  const [dueDate, setDueDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setPriority(initialTask.priority || 'Medium');
      setCategory(initialTask.category || 'Medication');
      setDueDate(formatInputDate(initialTask.dueDate));
      setCompleted(Boolean(initialTask.completed));
    } else {
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setCategory('Medication');
      setDueDate(defaultDate || formatInputDate(new Date()));
      setCompleted(false);
    }
    setError('');
  }, [isOpen, initialTask, defaultDate]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Healthcare task title is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
        completed,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save healthcare task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-card w-full max-w-lg rounded-2xl p-6 border border-[#8B1221]/55 shadow-crimson-md max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              {initialTask ? 'Edit Healthcare Task' : 'New Healthcare Task'}
            </h2>
            <p className="text-xs text-neutral-400">
              {initialTask
                ? 'Update care instructions, priority, or deadline'
                : 'Add a medical reminder, lab task, or wellness action'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Close task dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-[#E6495E]/50 bg-[#8B1221]/25 px-3.5 py-2.5 text-xs text-rose-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Fasting blood work at MediTask Lab"
              className="mt-input"
              maxLength={140}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Care Notes &amp; Instructions
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Dosage instructions, fasting notes, or preparation steps..."
              rows={3}
              className="mt-input resize-none"
              maxLength={1000}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                <Flag className="h-3.5 w-3.5 text-[#E6495E]" />
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-input"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#E6495E]" />
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-input [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                <Tag className="h-3.5 w-3.5 text-[#E6495E]" />
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-input"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-3 pt-5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="h-4 w-4 rounded border-[#8B1221] bg-[#0B080A] accent-[#8B1221]"
              />
              <span className="text-sm text-neutral-200">Mark as completed</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="crimson-outline-btn rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="crimson-btn rounded-xl px-6 py-2.5 text-sm"
            >
              {saving ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
