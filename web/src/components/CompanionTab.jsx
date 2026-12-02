import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Square,
  Trash2,
  Wrench,
  PhoneCall,
  Plus,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { apiFetch } from '../api';

export default function CompanionTab({ roomLabel, showToast }) {
  const [tasks, setTasks] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [taskForm, setTaskForm] = useState({
    title: '',
    course_code: '',
    due_date: '',
    priority: 'Medium',
  });
  const [ticketForm, setTicketForm] = useState({
    room_number: roomLabel || '',
    category: 'Wi-Fi / Network',
    urgency: 'Normal',
    description: '',
  });

  async function loadCompanionData() {
    try {
      const [tRes, mRes] = await Promise.all([
        apiFetch('/campus/tasks'),
        apiFetch('/campus/maintenance'),
      ]);
      setTasks(tRes.tasks || []);
      setTickets(mRes.requests || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    loadCompanionData();
  }, []);

  async function handleAddTask(e) {
    e.preventDefault();
    try {
      await apiFetch('/campus/tasks', {
        method: 'POST',
        body: JSON.stringify(taskForm),
      });
      setTaskForm({ title: '', course_code: '', due_date: '', priority: 'Medium' });
      showToast('Task added to your planner!');
      loadCompanionData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleToggleTask(id) {
    await apiFetch(`/campus/tasks/${id}/toggle`, { method: 'PUT' });
    loadCompanionData();
  }

  async function handleDeleteTask(id) {
    await apiFetch(`/campus/tasks/${id}`, { method: 'DELETE' });
    loadCompanionData();
  }

  async function handleAddTicket(e) {
    e.preventDefault();
    try {
      await apiFetch('/campus/maintenance', {
        method: 'POST',
        body: JSON.stringify({
          ...ticketForm,
          room_number: ticketForm.room_number || roomLabel || 'Unspecified',
        }),
      });
      setTicketForm({
        room_number: roomLabel || '',
        category: 'Wi-Fi / Network',
        urgency: 'Normal',
        description: '',
      });
      showToast('Maintenance ticket submitted to Residence Office!');
      loadCompanionData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const quickDirectory = [
    { name: '24/7 Campus Security', info: 'Ext. 2222 • 011 555 2222', note: 'Escorts & emergencies' },
    { name: 'Residence Warden On-Duty', info: 'Office B02 • 011 555 3100', note: 'Lockouts & res support' },
    { name: 'Student Health & Wellness', info: 'Sports Centre L1 • 08:00–17:00', note: 'Clinic & counselling' },
    { name: 'IT & Wi-Fi Helpdesk', info: 'helpdesk@demo.ac.za', note: 'Eduroam & Ethernet ports' },
    { name: 'Central Dining Hall', info: '07:00–20:00 Daily', note: 'Breakfast, lunch & dinner' },
    { name: 'Main Library Quiet Zone', info: 'Open 24/7 (Test Weeks)', note: 'Study pods & printing' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* 1. Assignment & Deadline Planner */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-blue-600" /> Assignment &amp; Deadline Planner
            </h2>
            <span className="text-xs font-bold text-slate-500">
              {tasks.filter((t) => !t.is_done).length} pending
            </span>
          </div>

          <form onSubmit={handleAddTask} className="grid sm:grid-cols-12 gap-2">
            <input
              type="text"
              required
              placeholder="New task or deadline..."
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="sm:col-span-5 px-3 py-2 border border-slate-200 rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Course"
              value={taskForm.course_code}
              onChange={(e) => setTaskForm({ ...taskForm, course_code: e.target.value })}
              className="sm:col-span-2 px-2.5 py-2 border border-slate-200 rounded-xl text-xs"
            />
            <input
              type="date"
              value={taskForm.due_date}
              onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
              className="sm:col-span-3 px-2 py-2 border border-slate-200 rounded-xl text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {tasks.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No tasks yet.</p>
            ) : (
              tasks.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                >
                  <button
                    onClick={() => handleToggleTask(t.id)}
                    className="flex items-center gap-2.5 text-left flex-1"
                  >
                    {t.is_done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <p
                        className={`text-xs font-bold ${
                          t.is_done ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {t.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {t.course_code || 'General'}
                        {t.due_date ? ` • Due ${t.due_date.slice(0, 10)}` : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    onClick={() => handleDeleteTask(t.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 2. Room Maintenance / Fix-It Tracker */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-600" /> Room Maintenance &amp; Fix-It
          </h2>

          <form onSubmit={handleAddTicket} className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Room (e.g. B204)"
                value={ticketForm.room_number}
                onChange={(e) => setTicketForm({ ...ticketForm, room_number: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
              <select
                value={ticketForm.category}
                onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                className="px-2.5 py-2 border border-slate-200 rounded-xl text-xs"
              >
                <option value="Wi-Fi / Network">Wi-Fi / Network</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Lock / Key">Lock / Key</option>
                <option value="Furniture">Furniture</option>
              </select>
              <select
                value={ticketForm.urgency}
                onChange={(e) => setTicketForm({ ...ticketForm, urgency: e.target.value })}
                className="px-2.5 py-2 border border-slate-200 rounded-xl text-xs"
              >
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High (Urgent)</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Describe what needs fixing..."
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
              >
                Report Issue
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {tickets.map((tk) => (
              <div key={tk.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    {tk.category} • {tk.room_number}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      tk.status === 'resolved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : tk.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {tk.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{tk.description}</p>
                {tk.admin_notes && (
                  <p className="text-[11px] text-blue-700 mt-1">Staff note: {tk.admin_notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Campus Quick-Help & Emergency Directory */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-red-600" /> Campus Quick-Help &amp; Essential Hours
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickDirectory.map((item) => (
            <div key={item.name} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
                {item.name}
              </div>
              <p className="text-xs font-semibold text-blue-700 mt-1">{item.info}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
