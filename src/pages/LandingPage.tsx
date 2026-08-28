import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  CheckSquare,
  CalendarDays,
  TrendingUp,
  ArrowRight,
  Clock,
  Target,
  Award,
} from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b border-slate-200/60 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">Study Planner</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/4 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-200/30 blur-3xl" />
          <div className="absolute right-1/4 top-40 h-96 w-96 translate-x-1/2 rounded-full bg-blue-200/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700 animate-fade-in">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
            Your academic life, organized
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl animate-slide-up">
            Plan smarter.
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              Study better.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 animate-slide-up">
            Study Planner brings your subjects, tasks, deadlines, and schedules into one
            clean dashboard. Track your progress and stay ahead of your semester — all in one place.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4 animate-slide-up">
            <Link to="/register" className="btn-primary px-7 py-3 text-base">
              Create your account
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/login" className="btn-secondary px-7 py-3 text-base">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BookOpen, title: 'Subjects', desc: 'Organize every course with descriptions, semester info, and color tags.', color: 'emerald' },
            { icon: CheckSquare, title: 'Tasks', desc: 'Create study tasks with deadlines, priorities, and status tracking.', color: 'blue' },
            { icon: CalendarDays, title: 'Schedule', desc: 'Plan your study sessions day by day with a clear time table.', color: 'amber' },
            { icon: TrendingUp, title: 'Progress', desc: 'Visualize your completion rates and subject-wise progress.', color: 'rose' },
          ].map((f, i) => (
            <div
              key={f.title}
              className="card p-6 transition-all duration-300 hover:shadow-md hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-${f.color}-50`}>
                <f.icon className={`h-6 w-6 text-${f.color}-600`} />
              </div>
              <h3 className="mb-2 text-lg font-bold text-slate-900">{f.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats banner */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-12 text-center">
          <h2 className="text-3xl font-bold text-white">Everything you need to ace your semester</h2>
          <p className="mt-3 text-slate-400">From your first lecture to your final exam, Study Planner keeps you on track.</p>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              { icon: Target, label: 'Goal Tracking', desc: 'Set deadlines and watch your completion rate climb.' },
              { icon: Clock, label: 'Time Management', desc: 'Schedule study sessions and never miss a deadline.' },
              { icon: Award, label: 'Progress Insights', desc: 'See exactly where you stand across all subjects.' },
            ].map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10">
                  <s.icon className="h-7 w-7 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">{s.label}</h3>
                <p className="text-sm text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
          <Link to="/register" className="btn-primary mt-10 px-8 py-3 text-base">
            Start planning today
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">Study Planner</span>
          </div>
          <p className="text-sm text-slate-500">Built for students, by students.</p>
        </div>
      </footer>
    </div>
  );
}
