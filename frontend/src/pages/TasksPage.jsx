import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Circle,
  Edit3,
  Filter,
  HeartPulse,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import api from '../api/client';
import PriorityBadge from '../components/PriorityBadge';
import TaskModal from '../components/TaskModal';
import { useToast } from '../context/ToastContext';

export default function TasksPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');
  const [order, setOrder] = useState('asc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingTask(null);
      setModalOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        search,
        status: statusFilter,
        priority: priorityFilter,
        sortBy,
        order,
      });
      const { data } = await api.get(`/tasks?${params.toString()}`);
      setTasks(data.tasks);
    } catch {
      showToast('Failed to load healthcare tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, sortBy, order, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await api.put(`/tasks/${editingTask._id}`, payload);
      showToast('Healthcare task updated!');
    } else {
      await api.post('/tasks', payload);
      showToast('New healthcare task created!');
    }
    await fetchTasks();
  };

  const handleToggle = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/toggle`);
      await fetchTasks();
    } catch {
      showToast('Failed to toggle task status.', 'error');
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      showToast('Healthcare task deleted.', 'info');
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch {
      showToast('Could not delete task.', 'error');
    }
  };

  const handleSeedDemo = async () => {
    try {
      const { data } = await api.post('/tasks/seed');
      showToast(data.message);
      await fetchTasks();
    } catch {
      showToast('Unable to add sample healthcare tasks.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E6495E]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search healthcare tasks, labs, medications, or therapy..."
              className="mt-input pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSeedDemo}
              className="crimson-outline-btn rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <HeartPulse className="h-3.5 w-3.5 text-[#E6495E]" />
              Add Sample Care Tasks
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="crimson-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Add Healthcare Task
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400 mr-1">
              <Filter className="h-3.5 w-3.5 text-[#E6495E]" />
              Status:
            </span>
            {['all', 'pending', 'completed'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                  statusFilter === status
                    ? 'bg-gradient-to-r from-[#B81D31] to-[#8B1221] text-white shadow-crimson-sm'
                    : 'bg-[#0B080A]/70 text-neutral-300 hover:bg-[#8B1221]/25'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl bg-[#0B080A] border border-[#8B1221]/55 px-3 py-2 text-xs text-white outline-none focus:border-[#E6495E]"
              aria-label="Filter by priority"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl bg-[#0B080A] border border-[#8B1221]/55 px-3 py-2 text-xs text-white outline-none focus:border-[#E6495E]"
              aria-label="Sort tasks by"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="createdAt">Sort: Created Date</option>
              <option value="title">Sort: Title</option>
            </select>

            <button
              type="button"
              onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="crimson-outline-btn rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              title="Toggle sort direction"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#E6495E]" />
              {order === 'asc' ? 'Asc' : 'Desc'}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-2xl h-20 animate-pulse" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center">
          <p className="text-lg font-bold text-white">No matching healthcare tasks found</p>
          <p className="text-sm text-neutral-400 mt-1">
            Add a new healthcare task or adjust your search and filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="mt-5 crimson-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const isOverdue =
              !task.completed &&
              task.dueDate &&
              new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

            return (
              <div
                key={task._id}
                className={`glass-card-hover rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  task.completed ? 'opacity-75' : ''
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggle(task._id)}
                    className="mt-0.5 shrink-0 hover:scale-110 transition-transform"
                    aria-label={task.completed ? 'Mark task pending' : 'Mark task completed'}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                    ) : (
                      <Circle className="h-6 w-6 text-neutral-400 hover:text-[#E6495E]" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-base font-semibold ${
                          task.completed ? 'line-through text-neutral-400' : 'text-white'
                        }`}
                      >
                        {task.title}
                      </h3>
                      <PriorityBadge priority={task.priority} />
                      <span className="rounded-full bg-[#8B1221]/25 border border-[#8B1221]/45 px-2.5 py-0.5 text-[11px] text-rose-100">
                        {task.category || 'Medication'}
                      </span>
                    </div>

                    {task.description && (
                      <p className="mt-1.5 text-sm text-neutral-300/85 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-neutral-400">
                      <span
                        className={`inline-flex items-center gap-1.5 ${
                          isOverdue ? 'text-[#FF4D64] font-semibold' : ''
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#E6495E]" />
                        {task.dueDate
                          ? `Due: ${new Date(task.dueDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}${isOverdue ? ' (Overdue)' : ''}`
                          : 'No deadline set'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(task);
                      setModalOpen(true);
                    }}
                    className="crimson-outline-btn rounded-xl p-2.5 text-neutral-200"
                    aria-label={`Edit ${task.title}`}
                    title="Edit task"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task._id)}
                    className="rounded-xl border border-[#E6495E]/40 bg-[#8B1221]/20 p-2.5 text-rose-200 hover:bg-[#8B1221]/45 transition-all"
                    aria-label={`Delete ${task.title}`}
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />
    </div>
  );
}
