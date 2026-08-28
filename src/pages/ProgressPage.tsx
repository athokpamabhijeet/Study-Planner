import { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Legend,
} from 'recharts';
import { TrendingUp, Award, Target, BookOpen } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Subject, Task, TaskStatus } from '@/types';

const STATUS_COLORS: Record<TaskStatus, string> = {
  pending: '#94a3b8',
  'in-progress': '#3b82f6',
  completed: '#10b981',
};

const SUBJECT_CHART_COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6',
  '#06b6d4', '#f97316', '#ec4899', '#14b8a6', '#6366f1',
];

export function ProgressPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [subjRes, taskRes] = await Promise.all([
        supabase.from('subjects').select('*').eq('user_id', user.id).order('subject_name'),
        supabase.from('tasks').select('*, subject:subjects(*)').eq('user_id', user.id),
      ]);
      setSubjects((subjRes.data as Subject[]) || []);
      setTasks((taskRes.data as Task[]) || []);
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

  const totalTasks = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const completionRate = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;

  const statusData = [
    { name: 'Completed', value: completed, fill: STATUS_COLORS.completed },
    { name: 'In Progress', value: inProgress, fill: STATUS_COLORS['in-progress'] },
    { name: 'Pending', value: pending, fill: STATUS_COLORS.pending },
  ].filter((d) => d.value > 0);

  // Subject-wise progress
  const subjectProgress = subjects.map((s, i) => {
    const subjectTasks = tasks.filter((t) => t.subject_id === s.id);
    const subjectCompleted = subjectTasks.filter((t) => t.status === 'completed').length;
    const subjectTotal = subjectTasks.length;
    const rate = subjectTotal > 0 ? Math.round((subjectCompleted / subjectTotal) * 100) : 0;
    return {
      name: s.subject_name.length > 15 ? s.subject_name.slice(0, 15) + '...' : s.subject_name,
      fullName: s.subject_name,
      total: subjectTotal,
      completed: subjectCompleted,
      rate,
      fill: SUBJECT_CHART_COLORS[i % SUBJECT_CHART_COLORS.length],
    };
  });

  const radialData = [{ name: 'Completion', value: completionRate, fill: '#10b981' }];

  const stats = [
    { label: 'Total Tasks', value: totalTasks, icon: Target, color: 'emerald' },
    { label: 'Completed', value: completed, icon: Award, color: 'teal' },
    { label: 'In Progress', value: inProgress, icon: TrendingUp, color: 'blue' },
    { label: 'Subjects', value: subjects.length, icon: BookOpen, color: 'amber' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Progress</h1>
        <p className="mt-1 text-sm text-slate-500">Track your academic progress and performance</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className="card p-5 animate-slide-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{s.label}</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${s.color}-50`}>
                <s.icon className={`h-6 w-6 text-${s.color}-600`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Overall completion radial */}
        <div className="card p-6 animate-slide-up">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Overall Completion</h2>
          {totalTasks === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No tasks yet to measure progress
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={260}>
                <RadialBarChart
                  innerRadius="60%"
                  outerRadius="100%"
                  data={radialData}
                  startAngle={90}
                  endAngle={90 - (completionRate * 360) / 100}
                >
                  <RadialBar dataKey="value" cornerRadius={12} fill="#10b981" background={{ fill: '#f1f5f9' }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-extrabold text-slate-900">{completionRate}%</span>
                <span className="text-sm text-slate-500">completed</span>
              </div>
            </div>
          )}
        </div>

        {/* Task status pie */}
        <div className="card p-6 animate-slide-up">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Task Status Breakdown</h2>
          {totalTasks === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No tasks to display
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  formatter={(value) => <span className="text-sm text-slate-600">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Subject-wise progress bar chart */}
      <div className="card p-6 animate-slide-up">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Subject-wise Progress</h2>
        {subjectProgress.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Add subjects and tasks to see progress by subject
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectProgress} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                }}
                formatter={(value) => [`${value}%`, 'Completion']}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
              />
              <Bar dataKey="rate" radius={[8, 8, 0, 0]}>
                {subjectProgress.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Subject detail cards */}
      {subjectProgress.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjectProgress.map((sp, i) => (
            <div
              key={i}
              className="card p-5 animate-slide-up"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-900 truncate">{sp.fullName}</h3>
                <span
                  className="text-lg font-bold"
                  style={{ color: sp.fill }}
                >
                  {sp.rate}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${sp.rate}%`, backgroundColor: sp.fill }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {sp.completed} of {sp.total} tasks completed
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
