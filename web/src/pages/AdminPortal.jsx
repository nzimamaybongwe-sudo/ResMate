import { useEffect, useState } from 'react';
import { Users, Building2, AlertTriangle, Megaphone, Wrench, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../api';

export default function AdminPortal() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [toast, setToast] = useState(null);

  const [assignForm, setAssignForm] = useState({ user_id: '', room_id: '' });
  const [annForm, setAnnForm] = useState({ title: '', body: '', category: 'Accommodation', is_pinned: false });

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadAdminData() {
    try {
      const [ovRes, stRes, rmRes, cfRes, anRes, mtRes] = await Promise.all([
        apiFetch('/admin/overview'),
        apiFetch('/admin/students'),
        apiFetch('/admin/rooms'),
        apiFetch('/admin/conflicts'),
        apiFetch('/campus/announcements'),
        apiFetch('/admin/maintenance'),
      ]);
      setStats(ovRes.stats);
      setStudents(stRes.students || []);
      setRooms(rmRes.rooms || []);
      setConflicts(cfRes.conflicts || []);
      setAnnouncements(anRes.announcements || []);
      setMaintenance(mtRes.requests || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function handleAssignRoom(e) {
    e.preventDefault();
    try {
      await apiFetch('/admin/rooms/assign', {
        method: 'POST',
        body: JSON.stringify(assignForm),
      });
      setAssignForm({ user_id: '', room_id: '' });
      showToast('Student assigned to room!');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleUpdateConflict(id, status) {
    try {
      await apiFetch(`/admin/conflicts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      showToast(`Conflict marked as ${status}.`);
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleCreateAnnouncement(e) {
    e.preventDefault();
    try {
      await apiFetch('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(annForm),
      });
      setAnnForm({ title: '', body: '', category: 'Accommodation', is_pinned: false });
      showToast('Announcement published!');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteAnnouncement(id) {
    try {
      await apiFetch(`/admin/announcements/${id}`, { method: 'DELETE' });
      showToast('Announcement deleted.');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleUpdateMaintenance(id, status) {
    try {
      await apiFetch(`/admin/maintenance/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      showToast(`Ticket marked as ${status}.`);
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: 'students', label: 'Students & Rooms', icon: Users },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'conflicts', label: 'Conflict Mediation', icon: AlertTriangle },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6 bg-white p-2 rounded-2xl border border-slate-200">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                active ? 'bg-purple-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'overview' && stats && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Registered Students" value={stats.total_students} />
          <StatCard
            label="Bed Occupancy"
            value={`${stats.total_occupied} / ${stats.total_capacity}`}
          />
          <StatCard label="Confirmed Pairs" value={stats.confirmed_pairs} />
          <StatCard label="Open Conflicts" value={stats.open_conflicts} highlight />
        </div>
      )}

      {tab === 'students' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 font-bold text-slate-900">
              Student Roster &amp; Room Placements
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Residence &amp; Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">
                          {s.first_name} {s.last_name}
                        </p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {s.course_of_study || 'Undeclared'}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-blue-700">
                        {s.residence_name ? `${s.residence_name} • ${s.room_number}` : 'Unassigned'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={handleAssignRoom}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 h-fit"
          >
            <h3 className="font-bold text-slate-900">Assign Student to Room</h3>
            <div>
              <label className="text-xs font-bold text-slate-600">Student</label>
              <select
                required
                value={assignForm.user_id}
                onChange={(e) => setAssignForm({ ...assignForm, user_id: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              >
                <option value="">Select student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.first_name} {s.last_name} ({s.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Room</label>
              <select
                required
                value={assignForm.room_id}
                onChange={(e) => setAssignForm({ ...assignForm, room_id: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              >
                <option value="">Select room...</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id} disabled={r.current_occupancy >= r.capacity}>
                    {r.residence_name} — {r.room_number} ({r.current_occupancy}/{r.capacity})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-sm"
            >
              Assign Room
            </button>
          </form>
        </div>
      )}

      {tab === 'maintenance' && (
        <div className="space-y-3">
          {maintenance.map((m) => (
            <div
              key={m.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800">
                    {m.category} ({m.urgency})
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {m.first_name} {m.last_name} • {m.room_number}
                  </span>
                </div>
                <p className="text-sm text-slate-800 mt-1.5">{m.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {m.status !== 'resolved' ? (
                  <>
                    {m.status === 'open' && (
                      <button
                        onClick={() => handleUpdateMaintenance(m.id, 'in_progress')}
                        className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                      >
                        Start Work
                      </button>
                    )}
                    <button
                      onClick={() => handleUpdateMaintenance(m.id, 'resolved')}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Mark Resolved
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                    Resolved ✓
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'conflicts' && (
        <div className="space-y-3">
          {conflicts.map((c) => (
            <div
              key={c.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700">
                    {c.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {c.reporter_first_name} {c.reporter_last_name} → {c.reported_first_name}{' '}
                    {c.reported_last_name}
                  </span>
                </div>
                <p className="text-sm text-slate-800 mt-1.5">{c.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {c.status !== 'resolved' ? (
                  <button
                    onClick={() => handleUpdateConflict(c.id, 'resolved')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Mark Resolved
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                    Resolved ✓
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-3">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                    {a.category}
                  </span>
                  <h4 className="font-bold text-slate-900 mt-1">{a.title}</h4>
                  <p className="text-xs text-slate-600 mt-1">{a.body}</p>
                </div>
                <button
                  onClick={() => handleDeleteAnnouncement(a.id)}
                  className="p-2 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateAnnouncement}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit"
          >
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-purple-700" /> Publish Notice
            </h3>
            <input
              type="text"
              required
              placeholder="Title"
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <select
              value={annForm.category}
              onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            >
              <option value="Accommodation">Accommodation</option>
              <option value="Campus Life">Campus Life</option>
              <option value="Academic">Academic</option>
            </select>
            <textarea
              required
              rows={4}
              placeholder="Announcement body..."
              value={annForm.body}
              onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={annForm.is_pinned}
                onChange={(e) => setAnnForm({ ...annForm, is_pinned: e.target.checked })}
              />
              Pin announcement
            </label>
            <button
              type="submit"
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-sm"
            >
              Publish Announcement
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200">
      <p className="text-xs font-bold text-slate-500 uppercase">{label}</p>
      <p
        className={`text-2xl font-extrabold mt-1 ${
          highlight ? 'text-red-600' : 'text-slate-900'
        }`}
      >
        {value}
      </p>
    </div>
  );
}
