import { useEffect, useState } from 'react';
import { CheckSquare, Plus, Pencil, Trash2, Search, Calendar, Flag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Subject, Task, TaskPriority, TaskStatus, PRIORITY_LABELS, STATUS_LABELS } from '@/types';
import { Modal } from '@/components/Modal';
import { format, parseISO, isPast, isToday } from 'date-fns';

const priorityConfig: Record<TaskPriority, { badge: string; dot: string }> = {
  low: { badge: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  medium: { badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  high: { badge: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
};

const statusConfig: Record<TaskStatus, { badge: string; label: string }> = {
  pending: { badge: 'bg-slate-100 text-slate-600', label: 'Pending' },
  'in-progress': { badge: 'bg-blue-100 text-blue-700', label: 'In Progress' },
  completed: { badge: 'bg-emerald-100 text-emerald-700', label: 'Completed' },
};

type FilterStatus = 'all' | TaskStatus;

export function TasksPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject_id: '',
    deadline: '',
    priority: 'medium' as TaskPriority,
    status: 'pending' as TaskStatus,
  });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchTasks = async () => {
    if (!user) return;
    const [tasksRes, subjectsRes] = await Promise.all([
      supabase.from('tasks').select('*, subject:subjects(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('subjects').select('*').eq('user_id', user.id).order('subject_name'),
    ]);
    setTasks((tasksRes.data as Task[]) || []);
    setSubjects((subjectsRes.data as Subject[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', description: '', subject_id: '', deadline: '', priority: 'medium', status: 'pending' });
    setModalOpen(true);
  };

  const openEdit = (t: Task) => {
    setEditing(t);
    setForm({
      title: t.title,
      description: t.description,
      subject_id: t.subject_id || '',
      deadline: t.deadline || '',
      priority: t.priority,
      status: t.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description,
      subject_id: form.subject_id || null,
      deadline: form.deadline || null,
      priority: form.priority,
      status: form.status,
    };
    if (editing) {
      const { error } = await supabase.from('tasks').update(payload).eq('id', editing.id);
      if (error) show(error.message, 'error');
      else show('Task updated successfully', 'success');
    } else {
      const { error } = await supabase.from('tasks').insert(payload);
      if (error) show(error.message, 'error');
      else show('Task created successfully', 'success');
    }
    setSaving(false);
    setModalOpen(false);
    fetchTasks();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) show(error.message, 'error');
    else show('Task deleted', 'success');
    setDeleteId(null);
    fetchTasks();
  };

  const toggleStatus = async (t: Task) => {
    const newStatus: TaskStatus = t.status === 'completed' ? 'pending' : 'completed';
    const { error } = await supabase.from('tasks').update({ status: newStatus }).eq('id', t.id);
    if (error) show(error.message, 'error');
    else fetchTasks();
  };

  const filtered = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    all: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your study tasks and deadlines</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="input pl-10"
          />
        </div>
        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          {(['all', 'pending', 'in-progress', 'completed'] as FilterStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                filterStatus === s ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {s === 'all' ? 'All' : STATUS_LABELS[s as TaskStatus]}
              <span className="ml-1.5 text-xs opacity-60">{counts[s]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <CheckSquare className="h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            {search || filterStatus !== 'all' ? 'No tasks found' : 'No tasks yet'}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {search || filterStatus !== 'all' ? 'Try adjusting your filters' : 'Create your first task to get started'}
          </p>
          {!search && filterStatus === 'all' && (
            <button onClick={openAdd} className="btn-primary mt-6">
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((t, i) => {
            const pc = priorityConfig[t.priority];
            const sc = statusConfig[t.status];
            const overdue = t.deadline && t.status !== 'completed' && isPast(parseISO(t.deadline)) && !isToday(parseISO(t.deadline));
            return (
              <div
                key={t.id}
                className="card group flex items-center gap-3 p-4 transition-all duration-200 hover:shadow-md animate-slide-up"
                style={{ animationDelay: `${i * 30}ms` }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleStatus(t)}
                  className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                    t.status === 'completed'
                      ? 'border-emerald-600 bg-emerald-600'
                      : 'border-slate-300 hover:border-emerald-500'
                  }`}
                >
                  {t.status === 'completed' && <CheckSquare className="h-4 w-4 text-white" />}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${t.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {t.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {t.subject && (
                      <span className="text-xs text-slate-500">{t.subject.subject_name}</span>
                    )}
                    {t.deadline && (
                      <>
                        <span className="text-xs text-slate-300">·</span>
                        <span className={`flex items-center gap-1 text-xs ${overdue ? 'text-rose-600 font-medium' : 'text-slate-500'}`}>
                          <Calendar className="h-3 w-3" />
                          {format(parseISO(t.deadline), 'MMM d')}
                          {overdue && ' (overdue)'}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2">
                  <span className={`badge ${pc.badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${pc.dot}`} />
                    {PRIORITY_LABELS[t.priority]}
                  </span>
                  <span className={`badge ${sc.badge}`}>{sc.label}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => openEdit(t)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(t.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Task' : 'Add Task'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Task Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Complete Chapter 5 exercises"
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional details..."
              rows={2}
              className="input resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Subject</label>
              <select
                value={form.subject_id}
                onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
                className="input"
              >
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.subject_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                className="input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                className="input"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Task" maxWidth="max-w-sm">
        <p className="text-sm text-slate-600">Are you sure you want to delete this task?</p>
        <div className="flex gap-3 pt-4">
          <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => deleteId && handleDelete(deleteId)} className="btn-danger flex-1">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
