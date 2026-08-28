import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  Clock,
  CalendarDays,
  TrendingUp,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Subject, Task, Schedule, PRIORITY_LABELS, STATUS_LABELS } from '@/types';
import { format, isToday, parseISO, differenceInDays } from 'date-fns';

interface DashboardData {
  subjects: Subject[];
  tasks: Task[];
  schedules: Schedule[];
}

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData>({ subjects: [], tasks: [], schedules: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [subjectsRes, tasksRes, schedulesRes] = await Promise.all([
        supabase.from('subjects').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('tasks').select('*, subject:subjects(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('schedules').select('*, subject:subjects(*)').eq('user_id', user.id).order('date', { ascending: true }),
      ]);

      setData({
        subjects: (subjectsRes.data as Subject[]) || [],
        tasks: (tasksRes.data as Task[]) || [],
        schedules: (schedulesRes.data as Schedule[]) || [],
      });
      setLoading(false);
    })();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600" />
      </div>
    );
  }

  const totalSubjects = data.subjects.length;
  const totalTasks = data.tasks.length;
  const completedTasks = data.tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = data.tasks.filter((t) => t.status !== 'completed').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const todaySchedules = data.schedules.filter((s) => isToday(parseISO(s.date)));
  const upcomingDeadlines = data.tasks
    .filter((t) => t.status !== 'completed' && t.deadline)
    .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1))
    .slice(0, 5);

  const stats = [
    { label: 'Subjects', value: totalSubjects, icon: BookOpen, color: 'emerald', link: '/subjects' },
    { label: 'Total Tasks', value: totalTasks, icon: CheckSquare, color: 'blue', link: '/tasks' },
    { label: 'Completed', value: completedTasks, icon: TrendingUp, color: 'teal', link: '/progress' },
    { label: 'Pending', value: pendingTasks, icon: Clock, color: 'amber', link: '/tasks' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Link
            key={s.label}
            to={s.link}
            className="card group p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 animate-slide-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{s.label}</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${s.color}-50 transition-colors group-hover:bg-${s.color}-100`}>
                <s.icon className={`h-6 w-6 text-${s.color}-600`} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Completion progress */}
      <div className="card p-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Overall Completion</h2>
            <p className="mt-1 text-sm text-slate-500">Your task completion rate across all subjects</p>
          </div>
          <div className="text-right">
            <span className="text-4xl font-extrabold text-emerald-600">{completionRate}%</span>
          </div>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{completedTasks} completed</span>
          <span>{pendingTasks} remaining</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <div className="card p-6 animate-slide-up">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Today's Schedule</h2>
            </div>
            <Link to="/schedule" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
              View all
            </Link>
          </div>
          {todaySchedules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CalendarDays className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">No study sessions scheduled for today</p>
              <Link to="/schedule" className="btn-secondary mt-4 text-xs">
                Add a session
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {todaySchedules.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="flex flex-col items-center rounded-lg bg-emerald-50 px-3 py-2">
                    <span className="text-xs font-semibold text-emerald-700">{s.start_time.slice(0, 5)}</span>
                    <span className="text-[10px] text-emerald-500">{s.end_time.slice(0, 5)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{s.activity}</p>
                    {s.subject && (
                      <p className="truncate text-xs text-slate-500">{s.subject.subject_name}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="card p-6 animate-slide-up">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <h2 className="text-lg font-bold text-slate-900">Upcoming Deadlines</h2>
            </div>
            <Link to="/tasks" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
              View all
            </Link>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckSquare className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">No upcoming deadlines. You're all caught up!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingDeadlines.map((t) => {
                const days = t.deadline ? differenceInDays(parseISO(t.deadline), new Date()) : 0;
                const overdue = days < 0;
                return (
                  <div key={t.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className={`flex h-10 w-10 flex-shrink-0 flex-col items-center justify-center rounded-lg ${
                      overdue ? 'bg-rose-50' : days <= 2 ? 'bg-amber-50' : 'bg-slate-50'
                    }`}>
                      <span className={`text-sm font-bold ${
                        overdue ? 'text-rose-600' : days <= 2 ? 'text-amber-600' : 'text-slate-600'
                      }`}>
                        {overdue ? '!' : days}
                      </span>
                      <span className="text-[9px] text-slate-400">{overdue ? 'late' : 'days'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{t.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {t.subject && (
                          <span className="text-xs text-slate-500">{t.subject.subject_name}</span>
                        )}
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-500">{PRIORITY_LABELS[t.priority]}</span>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {t.deadline && format(parseISO(t.deadline), 'MMM d')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/subjects" className="card group flex items-center gap-4 p-5 transition-all hover:shadow-md hover:-translate-y-0.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 group-hover:bg-emerald-100 transition-colors">
            <BookOpen className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-900">Add Subject</p>
            <p className="text-xs text-slate-500">Organize a new course</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </Link>
        <Link to="/tasks" className="card group flex items-center gap-4 p-5 transition-all hover:shadow-md hover:-translate-y-0.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 group-hover:bg-blue-100 transition-colors">
            <CheckSquare className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-900">Add Task</p>
            <p className="text-xs text-slate-500">Create a study task</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
        </Link>
        <Link to="/schedule" className="card group flex items-center gap-4 p-5 transition-all hover:shadow-md hover:-translate-y-0.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 group-hover:bg-amber-100 transition-colors">
            <CalendarDays className="h-5 w-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-900">Add Schedule</p>
            <p className="text-xs text-slate-500">Plan a study session</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
        </Link>
      </div>
    </div>
  );
}
