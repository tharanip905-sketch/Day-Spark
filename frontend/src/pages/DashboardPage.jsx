import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  HeartPulse,
  ListTodo,
  Pill,
  Plus,
  Stethoscope,
  TrendingUp,
} from 'lucide-react';
import api from '../api/client';
import PriorityBadge from '../components/PriorityBadge';
import StatCard from '../components/StatCard';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [meds, setMeds] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const [statsRes, tasksRes, medsRes, apptsRes] = await Promise.all([
        api.get('/tasks/stats'),
        api.get('/tasks?sortBy=dueDate&order=asc'),
        api.get('/medications'),
        api.get('/appointments'),
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data.tasks.slice(0, 6));
      setMeds(medsRes.data.medications || []);
      setAppointments(apptsRes.data.appointments || []);
    } catch {
      showToast('Failed to load healthcare dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/toggle`);
      await loadDashboard();
    } catch {
      showToast('Unable to update task status.', 'error');
    }
  };

  const handleCreateTask = async (payload) => {
    await api.post('/tasks', payload);
    showToast('Healthcare task added!');
    await loadDashboard();
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card rounded-2xl h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  const totalTasks = stats?.totalTasks || 0;
  const completedTasks = stats?.completedTasks || 0;
  const pendingTasks = stats?.pendingTasks || 0;
  const todayTasks = stats?.todayTasks || 0;
  const completionRate = stats?.completionRate || 0;
  const todayList = stats?.todayTaskList || [];
  const medsTaken = meds.filter((m) => m.takenToday).length;
  const upcomingAppts = appointments.filter((a) => a.status === 'Scheduled').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border-[#8B1221]/55">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#8B1221]/30 blur-3xl" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6495E]/45 bg-[#8B1221]/25 px-3 py-1 text-xs font-semibold text-rose-100">
              <HeartPulse className="h-3.5 w-3.5 text-[#E6495E]" />
              MediTask Care Summary
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {getGreeting()},{' '}
              <span className="text-[#E6495E]">{user?.fullName?.split(' ')[0] || 'Patient'}</span>
            </h2>
            <p className="text-sm text-neutral-300 max-w-xl">
              You have <strong className="text-white">{todayTasks}</strong> healthcare task
              {todayTasks === 1 ? '' : 's'} due today,{' '}
              <strong className="text-rose-200">
                {medsTaken}/{meds.length}
              </strong>{' '}
              medications taken, and <strong className="text-white">{upcomingAppts}</strong>{' '}
              upcoming doctor visit{upcomingAppts === 1 ? '' : 's'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="crimson-btn rounded-xl px-5 py-3 text-sm inline-flex items-center gap-2"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Quick Care Task
            </button>
            <Link
              to="/tasks"
              className="crimson-outline-btn rounded-xl px-4 py-3 text-sm font-semibold inline-flex items-center gap-2"
            >
              All Healthcare Tasks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Care Tasks"
          value={totalTasks}
          subtitle="All healthcare actions"
          icon={ListTodo}
          accent="crimson"
        />
        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          subtitle={`${completionRate}% adherence rate`}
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
          title="Today's Care"
          value={todayTasks}
          subtitle={`${medsTaken}/${meds.length} doses taken`}
          icon={CalendarClock}
          accent="burgundy"
        />
      </section>

      {/* Quick Healthcare Modules Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/medications"
          className="glass-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Medications</p>
              <p className="text-xs text-neutral-400">
                {medsTaken} of {meds.length} taken today
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#E6495E]" />
        </Link>

        <Link
          to="/appointments"
          className="glass-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Appointments</p>
              <p className="text-xs text-neutral-400">{upcomingAppts} scheduled visits</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#E6495E]" />
        </Link>

        <Link
          to="/wellness"
          className="glass-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Wellness Tracker</p>
              <p className="text-xs text-neutral-400">Log hydration, sleep &amp; vitals</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#E6495E]" />
        </Link>
      </section>

      {/* Care Plan Progress Bar */}
      <section className="glass-card rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-[#E6495E]">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Care Plan Progress</h3>
              <p className="text-xs text-neutral-400">
                {completedTasks} of {totalTasks} healthcare tasks completed
              </p>
            </div>
          </div>
          <span className="text-2xl font-extrabold text-[#E6495E]">{completionRate}%</span>
        </div>

        <div className="h-4 w-full rounded-full bg-[#0B080A] border border-[#8B1221]/60 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#24060B] via-[#8B1221] to-[#FF4D64] shadow-crimson-sm transition-all duration-700 ease-out"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {(['High', 'Medium', 'Low']).map((level) => {
            const info = stats?.priorityBreakdown?.[level] || { total: 0, completed: 0 };
            return (
              <div
                key={level}
                className="rounded-xl bg-[#0B080A]/65 border border-[#8B1221]/25 px-3 py-2.5"
              >
                <p className="text-xs text-neutral-400">{level} Priority</p>
                <p className="mt-1 text-sm font-bold text-white">
                  {info.completed} / {info.total}{' '}
                  <span className="text-xs font-normal text-neutral-400">done</span>
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Today's Tasks & Upcoming Queue */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Today&apos;s Healthcare Tasks</h3>
              <p className="text-xs text-neutral-400">Care actions scheduled for today</p>
            </div>
            <Link
              to="/calendar"
              className="text-xs font-semibold text-[#E6495E] hover:text-rose-200 transition-colors"
            >
              Open Calendar →
            </Link>
          </div>

          {todayList.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <CalendarClock className="h-10 w-10 text-[#E6495E]/60 mb-2" />
              <p className="text-sm text-neutral-200 font-medium">No care tasks due today</p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-4 crimson-outline-btn rounded-xl px-4 py-2 text-xs font-semibold"
              >
                + Schedule for Today
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {todayList.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#8B1221]/30 bg-[#0B080A]/65 px-4 py-3 hover:border-[#E6495E]/55 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task._id)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="h-5 w-5 text-neutral-400 hover:text-[#E6495E] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-medium ${
                          task.completed ? 'line-through text-neutral-400' : 'text-white'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-neutral-400">{task.category}</p>
                    </div>
                  </button>
                  <PriorityBadge priority={task.priority} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Upcoming Care Queue</h3>
              <p className="text-xs text-neutral-400">Click any task circle to toggle status</p>
            </div>
            <Link
              to="/tasks"
              className="text-xs font-semibold text-[#E6495E] hover:text-rose-200 transition-colors"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {recentTasks.map((task) => (
              <div
                key={task._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#8B1221]/30 bg-[#0B080A]/65 px-4 py-3 hover:border-[#E6495E]/55 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => handleToggleTask(task._id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-neutral-400 hover:text-[#E6495E] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-medium ${
                        task.completed ? 'line-through text-neutral-400' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {task.dueDate
                        ? `Due ${new Date(task.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}`
                        : 'No due date'}
                    </p>
                  </div>
                </button>
                <PriorityBadge priority={task.priority} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <TaskModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSave={handleCreateTask} />
    </div>
  );
}
