import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
} from 'lucide-react';
import api from '../api/client';
import PriorityBadge from '../components/PriorityBadge';
import TaskModal from '../components/TaskModal';
import { useToast } from '../context/ToastContext';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarPage() {
  const { showToast } = useToast();
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDayKey, setSelectedDayKey] = useState(dateKey(today));
  const [tasks, setTasks] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [checkups, setCheckups] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const loadCalendarEvents = useCallback(async () => {
    try {
      const [tasksRes, apptsRes, checkupsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/appointments'),
        api.get('/checkups'),
      ]);
      setTasks(tasksRes.data.tasks || []);
      setAppointments(apptsRes.data.appointments || []);
      setCheckups(checkupsRes.data.checkups || []);
    } catch {
      showToast('Failed to load calendar events.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadCalendarEvents();
  }, [loadCalendarEvents]);

  const eventsByDate = useMemo(() => {
    const map = {};
    const addEvent = (key, item) => {
      if (!map[key]) map[key] = [];
      map[key].push(item);
    };

    for (const task of tasks) {
      if (!task.dueDate) continue;
      addEvent(dateKey(new Date(task.dueDate)), {
        id: task._id,
        kind: 'task',
        title: task.title,
        subtitle: task.category,
        priority: task.priority,
        completed: task.completed,
        description: task.description,
      });
    }

    for (const appt of appointments) {
      if (!appt.appointmentDate) continue;
      addEvent(dateKey(new Date(appt.appointmentDate)), {
        id: appt._id,
        kind: 'appointment',
        title: `${appt.doctorName} (${appt.specialty})`,
        subtitle: `${appt.timeSlot} · ${appt.location}`,
        completed: appt.status === 'Completed',
      });
    }

    for (const chk of checkups) {
      if (!chk.scheduledDate) continue;
      addEvent(dateKey(new Date(chk.scheduledDate)), {
        id: chk._id,
        kind: 'checkup',
        title: chk.title,
        subtitle: `${chk.category} · ${chk.provider}`,
        completed: chk.status === 'Completed',
      });
    }

    return map;
  }, [tasks, appointments, checkups]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells = [];

    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      cells.push({ date: d, inCurrentMonth: false });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ date: new Date(year, month, day), inCurrentMonth: true });
    }

    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      cells.push({ date: new Date(year, month + 1, day), inCurrentMonth: false });
    }

    return cells;
  }, [currentMonth]);

  const selectedDayEvents = eventsByDate[selectedDayKey] || [];
  const todayKey = dateKey(today);

  const handleToggleTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/toggle`);
      await loadCalendarEvents();
    } catch {
      showToast('Unable to update task.', 'error');
    }
  };

  const handleCreateForDay = async (payload) => {
    await api.post('/tasks', payload);
    showToast('Care task scheduled on calendar!');
    await loadCalendarEvents();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {currentMonth.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <p className="text-xs text-neutral-400">
                Tasks, doctor appointments, and health checkup dates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setCurrentMonth(
                  new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                )
              }
              className="crimson-outline-btn rounded-xl p-2"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                setSelectedDayKey(todayKey);
              }}
              className="crimson-outline-btn rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrentMonth(
                  new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                )
              }
              className="crimson-outline-btn rounded-xl p-2"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2 text-center">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {calendarDays.map(({ date, inCurrentMonth }) => {
            const key = dateKey(date);
            const dayEvents = eventsByDate[key] || [];
            const isSelected = key === selectedDayKey;
            const isToday = key === todayKey;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDayKey(key)}
                className={`min-h-[76px] sm:min-h-[92px] rounded-xl p-2 text-left flex flex-col justify-between border transition-all ${
                  isSelected
                    ? 'border-[#E6495E] bg-[#8B1221]/30 shadow-crimson-sm'
                    : isToday
                      ? 'border-[#E6495E]/60 bg-[#24060B]/80'
                      : inCurrentMonth
                        ? 'border-[#8B1221]/25 bg-[#0B080A]/60 hover:border-[#E6495E]/50'
                        : 'border-white/5 bg-[#0B080A]/25 opacity-40'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-bold ${
                      isToday
                        ? 'flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#B81D31] to-[#8B1221] text-white'
                        : 'text-neutral-200'
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="rounded-full bg-[#8B1221]/45 px-1.5 py-0.5 text-[10px] font-bold text-rose-100">
                      {dayEvents.length}
                    </span>
                  )}
                </div>

                <div className="space-y-1 mt-1 w-full overflow-hidden">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <div
                      key={`${ev.kind}-${ev.id}`}
                      className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        ev.completed
                          ? 'bg-emerald-500/15 text-emerald-300 line-through'
                          : ev.kind === 'appointment'
                            ? 'bg-amber-500/20 text-amber-100'
                            : 'bg-[#8B1221]/45 text-rose-100'
                      }`}
                    >
                      {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <p className="text-[10px] text-neutral-400 pl-1">
                      +{dayEvents.length - 2} more
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="xl:col-span-4 glass-card rounded-3xl p-6 flex flex-col">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E6495E]">
              Selected Date
            </p>
            <h3 className="text-lg font-bold text-white mt-0.5">
              {new Date(`${selectedDayKey}T12:00:00`).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'long',
                day: 'numeric',
              })}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="crimson-btn rounded-xl px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            Add
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-3">
          {selectedDayEvents.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-neutral-200">No care events on this date</p>
              <p className="text-xs text-neutral-400 mt-1">
                Click &ldquo;Add&rdquo; to schedule a healthcare task for this day.
              </p>
            </div>
          ) : (
            selectedDayEvents.map((ev) => (
              <div
                key={`${ev.kind}-${ev.id}`}
                className="rounded-2xl border border-[#8B1221]/35 bg-[#0B080A]/70 p-4 space-y-2 hover:border-[#E6495E]/55 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  {ev.kind === 'task' ? (
                    <button
                      type="button"
                      onClick={() => handleToggleTask(ev.id)}
                      className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                    >
                      {ev.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-5 w-5 text-neutral-400 hover:text-[#E6495E] shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-sm font-semibold ${
                          ev.completed ? 'line-through text-neutral-400' : 'text-white'
                        }`}
                      >
                        {ev.title}
                      </span>
                    </button>
                  ) : (
                    <div className="flex-1 min-w-0">
                      <span className="inline-block rounded-full bg-[#8B1221]/35 border border-[#E6495E]/45 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-100 mb-1">
                        {ev.kind}
                      </span>
                      <p className="text-sm font-semibold text-white">{ev.title}</p>
                    </div>
                  )}
                  {ev.priority && <PriorityBadge priority={ev.priority} />}
                </div>
                {ev.subtitle && <p className="text-xs text-neutral-400">{ev.subtitle}</p>}
              </div>
            ))
          )}
        </div>
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreateForDay}
        defaultDate={selectedDayKey}
      />
    </div>
  );
}
