import { useState } from 'react';
import { User, Mail, GraduationCap, Calendar, Save, BookOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { show } = useToast();
  const [form, setForm] = useState({
    name: profile?.name || '',
    bio: profile?.bio || '',
    semester: profile?.semester || '',
    university: profile?.university || '',
    avatar_url: profile?.avatar_url || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        name: form.name,
        bio: form.bio,
        semester: form.semester,
        university: form.university,
        avatar_url: form.avatar_url,
      })
      .eq('id', user.id);
    if (error) {
      show(error.message, 'error');
    } else {
      show('Profile updated successfully', 'success');
      await refreshProfile();
    }
    setSaving(false);
  };

  const initials = (form.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your student information</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <div className="card p-6 text-center animate-slide-up">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-3xl font-bold text-white shadow-lg shadow-emerald-500/20">
            {initials}
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">{form.name || 'Student'}</h2>
          <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
          {form.semester && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <GraduationCap className="h-3.5 w-3.5" />
              {form.semester}
            </span>
          )}
          {form.university && (
            <p className="mt-3 text-sm text-slate-600">{form.university}</p>
          )}
          {profile?.created_at && (
            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              Joined {format(new Date(profile.created_at), 'MMM d, yyyy')}
            </div>
          )}
        </div>

        {/* Edit form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="card p-6 space-y-4 animate-slide-up">
            <h2 className="text-lg font-bold text-slate-900">Edit Profile</h2>

            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input pl-10 bg-slate-50 text-slate-400 cursor-not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">Email cannot be changed</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Semester</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    placeholder="e.g. Fall 2026"
                    className="input pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label">University</label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.university}
                    onChange={(e) => setForm({ ...form, university: e.target.value })}
                    placeholder="e.g. State University"
                    className="input pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..."
                rows={3}
                className="input resize-none"
              />
            </div>

            <div>
              <label className="label">Avatar URL</label>
              <input
                type="url"
                value={form.avatar_url}
                onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
                className="input"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
