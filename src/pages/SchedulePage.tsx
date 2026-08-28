import { useEffect, useState } from 'react';
import { CalendarDays, Plus, Pencil, Trash2, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Subject, Schedule } from '@/types';
import { Modal } from '@/components/Modal';
import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfDay,
} from 'date-fns';

export function SchedulePage() {
  const { user } = useAuth();
  const { show } = useToast();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [form, setForm] = useState({
    subject_id: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    start_time: '09:00',
    end_time: '10:00',
    activity: '',
  });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchSchedules = async () => {
    if (!user) return;
    const [schedRes, subjRes] = await Promise.all([
      supabase.from('schedules').select('*, subject:subjects(*)').eq('user_id', user.id).order('date', { ascending: true }),
      supabase.from('subjects').select('*').eq('user_id', user.id).order('subject_name'),
    ]);
    setSchedules((schedRes.data as Schedule[]) || []);
    setSubjects((subjRes.data as Subject[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSchedules();
  }, [user]);

  const openAdd = (date?: string) => {
    setEditing(null);
    setForm({
      subject_id: '',
      date: date || format(new Date(), 'yyyy-MM-dd'),
      start_time: '09:00',
      end_time: '10:00',
      activity: '',
    });
    setModalOpen(true);
  };

  const openEdit = (s: Schedule) => {
    setEditing(s);
    setForm({
      subject_id: s.subject_id || '',
      date: s.date,
      start_time: s.start_time.slice(0, 5),
      end_time: s.end_time.slice(0, 5),
      activity: s.activity,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (form.start_time >= form.end_time) {
      show('End time must be after start time', 'warning');
      return;
    }
    setSaving(true);
    const payload = {
      subject_id: form.subject_id || null,
      date: form.date,
      start_time: form.start_time,
      end_time: form.end_time,
      activity: form.activity,
    };
    if (editing) {
      const { error } = await supabase.from('schedules').update(payload).eq('id', editing.id);
      if (error) show(error.message, 'error');
      else show('Schedule updated successfully', 'success');
    } else {
      const { error } = await supabase.from('schedules').insert(payload);
      if (error) show(error.message, 'error');
      else show('Schedule added successfully', 'success');
    }
    setSaving(false);
    setModalOpen(false);
    fetchSchedules();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('schedules').delete().eq('id', id);
    if (error) show(error.message, 'error');
    else show('Schedule deleted', 'success');
    setDeleteId(null);
    fetchSchedules();
  };

  const getSchedulesForDate = (date: Date) =>
    schedules
      .filter((s) => isSameDay(parseISO(s.date), date))
      .sort((a, b) => (a.start_time < b.start_time ? -1 : 1));

  // Week view
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Month view
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const navigate = (dir: number) => {
    if (viewMode === 'week') setCurrentDate(addDays(currentDate, dir * 7));
    else setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + dir, 1));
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
          <h1 className="text-2xl font-bold text-slate-900">Schedule</h1>
          <p className="mt-1 text-sm text-slate-500">Plan your study sessions</p>
        </div>
        <button onClick={() => openAdd()} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Session
        </button>
      </div>

      {/* Calendar controls */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-900 min-w-[180px] text-center">
              {viewMode === 'week'
                ? `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`
                : format(currentDate, 'MMMM yyyy')}
            </h2>
            <button onClick={() => navigate(1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentDate(new Date())}
              className="btn-secondary text-xs"
            >
              Today
            </button>
            <div className="flex gap-1 rounded-xl border border-slate-200 p-1">
              <button
                onClick={() => setViewMode('week')}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  viewMode === 'week' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  viewMode === 'month' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Month
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Week view */}
      {viewMode === 'week' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {weekDays.map((day) => {
            const daySchedules = getSchedulesForDate(day);
            const isToday = isSameDay(day, new Date());
            return (
              <div
                key={day.toISOString()}
                className={`card min-h-[160px] p-3 ${isToday ? 'ring-2 ring-emerald-500/30' : ''}`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className={`text-xs font-semibold uppercase ${isToday ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {format(day, 'EEE')}
                    </p>
                    <p className={`text-lg font-bold ${isToday ? 'text-emerald-700' : 'text-slate-900'}`}>
                      {format(day, 'd')}
                    </p>
                  </div>
                  <button
                    onClick={() => openAdd(format(day, 'yyyy-MM-dd'))}
                    className="rounded-lg p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {daySchedules.map((s) => (
                    <div
                      key={s.id}
                      className="group rounded-lg border border-slate-100 bg-slate-50/50 p-2 transition-all hover:border-emerald-200 hover:bg-emerald-50/30"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-900">{s.activity}</p>
                          <p className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-500">
                            <Clock className="h-2.5 w-2.5" />
                            {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                          </p>
                          {s.subject && (
                            <p className="truncate text-[10px] text-emerald-600 mt-0.5">{s.subject.subject_name}</p>
                          )}
                        </div>
                        <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={() => openEdit(s)}
                            className="rounded p-0.5 text-slate-400 hover:text-slate-600"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => setDeleteId(s.id)}
                            className="rounded p-0.5 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Month view */}
      {viewMode === 'month' && (
        <div className="card p-4">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="text-center text-xs font-semibold text-slate-400 py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: (monthStart.getDay() + 6) % 7 }, (_, i) => (
              <div key={`empty-${i}`} className="min-h-[80px] rounded-lg bg-slate-50/50" />
            ))}
            {monthDays.map((day) => {
              const daySchedules = getSchedulesForDate(day);
              const isToday = isSameDay(day, new Date());
              return (
                <div
                  key={day.toISOString()}
                  className={`min-h-[80px] rounded-lg border p-1.5 transition-all hover:shadow-sm ${
                    isToday ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-100'
                  }`}
                >
                  <p className={`text-xs font-semibold mb-1 ${isToday ? 'text-emerald-600' : 'text-slate-600'}`}>
                    {format(day, 'd')}
                  </p>
                  <div className="space-y-0.5">
                    {daySchedules.slice(0, 2).map((s) => (
                      <div key={s.id} className="truncate rounded bg-emerald-100/60 px-1 py-0.5 text-[10px] font-medium text-emerald-700">
                        {s.start_time.slice(0, 5)} {s.activity}
                      </div>
                    ))}
                    {daySchedules.length > 2 && (
                      <p className="text-[10px] text-slate-400 px-1">+{daySchedules.length - 2} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming sessions list */}
      <div className="card p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Upcoming Sessions</h2>
        {schedules.filter((s) => parseISO(s.date) >= startOfDay(new Date())).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CalendarDays className="h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm text-slate-500">No upcoming study sessions</p>
          </div>
        ) : (
          <div className="space-y-2">
            {schedules
              .filter((s) => parseISO(s.date) >= startOfDay(new Date()))
              .slice(0, 10)
              .map((s) => (
                <div key={s.id} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="flex flex-col items-center rounded-lg bg-emerald-50 px-3 py-2 min-w-[60px]">
                    <span className="text-xs font-medium text-emerald-600">{format(parseISO(s.date), 'EEE')}</span>
                    <span className="text-lg font-bold text-emerald-700">{format(parseISO(s.date), 'd')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{s.activity}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3 w-3" />
                        {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                      </span>
                      {s.subject && (
                        <>
                          <span className="text-xs text-slate-300">·</span>
                          <span className="text-xs text-slate-500">{s.subject.subject_name}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => openEdit(s)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => setDeleteId(s.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Session' : 'Add Study Session'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Activity</label>
            <input
              type="text"
              required
              value={form.activity}
              onChange={(e) => setForm({ ...form, activity: e.target.value })}
              placeholder="e.g. Review Calculus Chapter 3"
              className="input"
            />
          </div>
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
            <label className="label">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time</label>
              <input
                type="time"
                required
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">End Time</label>
              <input
                type="time"
                required
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Session'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Session" maxWidth="max-w-sm">
        <p className="text-sm text-slate-600">Are you sure you want to delete this study session?</p>
        <div className="flex gap-3 pt-4">
          <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => deleteId && handleDelete(deleteId)} className="btn-danger flex-1">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
