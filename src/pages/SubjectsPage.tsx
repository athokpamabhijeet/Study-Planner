import { useEffect, useState } from 'react';
import { BookOpen, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Subject, SUBJECT_COLORS } from '@/types';
import { Modal } from '@/components/Modal';

const colorClasses: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', dot: 'bg-violet-500' },
  cyan: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', dot: 'bg-cyan-500' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', dot: 'bg-pink-500' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: 'bg-indigo-500' },
};

export function SubjectsPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState({ subject_name: '', description: '', semester: '', color: 'emerald' });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchSubjects = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('subjects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setSubjects((data as Subject[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSubjects();
  }, [user]);

  const openAdd = () => {
    setEditing(null);
    setForm({ subject_name: '', description: '', semester: '', color: 'emerald' });
    setModalOpen(true);
  };

  const openEdit = (s: Subject) => {
    setEditing(s);
    setForm({ subject_name: s.subject_name, description: s.description, semester: s.semester, color: s.color });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    if (editing) {
      const { error } = await supabase
        .from('subjects')
        .update({ ...form })
        .eq('id', editing.id);
      if (error) show(error.message, 'error');
      else show('Subject updated successfully', 'success');
    } else {
      const { error } = await supabase.from('subjects').insert({ ...form });
      if (error) show(error.message, 'error');
      else show('Subject added successfully', 'success');
    }
    setSaving(false);
    setModalOpen(false);
    fetchSubjects();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (error) show(error.message, 'error');
    else show('Subject deleted', 'success');
    setDeleteId(null);
    fetchSubjects();
  };

  const filtered = subjects.filter((s) =>
    s.subject_name.toLowerCase().includes(search.toLowerCase()) ||
    s.semester.toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold text-slate-900">Subjects</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your courses and subjects</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Subject
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search subjects..."
          className="input pl-10"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <BookOpen className="h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            {search ? 'No subjects found' : 'No subjects yet'}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {search ? 'Try a different search term' : 'Add your first subject to get started'}
          </p>
          {!search && (
            <button onClick={openAdd} className="btn-primary mt-6">
              <Plus className="h-4 w-4" />
              Add Subject
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s, i) => {
            const cc = colorClasses[s.color] || colorClasses.emerald;
            return (
              <div
                key={s.id}
                className="card group p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 animate-slide-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${cc.bg} ${cc.border} border`}>
                    <BookOpen className={`h-5 w-5 ${cc.text}`} />
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => openEdit(s)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(s.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">{s.subject_name}</h3>
                {s.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{s.description}</p>
                )}
                <div className="mt-4 flex items-center gap-2">
                  {s.semester && (
                    <span className={`badge ${cc.bg} ${cc.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cc.dot}`} />
                      {s.semester}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Subject' : 'Add Subject'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Subject Name</label>
            <input
              type="text"
              required
              value={form.subject_name}
              onChange={(e) => setForm({ ...form, subject_name: e.target.value })}
              placeholder="e.g. Data Structures"
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description of the subject..."
              rows={3}
              className="input resize-none"
            />
          </div>
          <div>
            <label className="label">Semester</label>
            <input
              type="text"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              placeholder="e.g. Fall 2026"
              className="input"
            />
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`h-9 w-9 rounded-lg border-2 transition-all ${
                    form.color === c ? 'border-slate-900 scale-110' : 'border-transparent'
                  } ${colorClasses[c]?.bg || 'bg-slate-50'}`}
                >
                  <span className={`block h-4 w-4 mx-auto rounded-full ${colorClasses[c]?.dot || 'bg-slate-400'}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Subject'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Subject" maxWidth="max-w-sm">
        <p className="text-sm text-slate-600">
          Are you sure you want to delete this subject? Tasks linked to this subject will have their
          subject cleared but won't be deleted.
        </p>
        <div className="flex gap-3 pt-4">
          <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button onClick={() => deleteId && handleDelete(deleteId)} className="btn-danger flex-1">
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
