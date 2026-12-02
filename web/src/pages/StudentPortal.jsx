import { useEffect, useState } from 'react';
import {
  Home,
  Users,
  Calendar,
  Megaphone,
  UserCircle,
  AlertTriangle,
  CheckCircle2,
  Send,
  Sliders,
  Plus,
  Trash2,
  Building2,
  Handshake,
  MessageSquare,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';
import { apiFetch } from '../api';
import RoomSelectorTab from '../components/RoomSelectorTab';
import ChatModal from '../components/ChatModal';
import AgreementModal from '../components/AgreementModal';
import CompanionTab from '../components/CompanionTab';

export default function StudentPortal({ user, onUserUpdate }) {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [profile, setProfile] = useState(null);
  const [preferences, setPreferences] = useState({});
  const [roomAssignment, setRoomAssignment] = useState(null);
  const [matches, setMatches] = useState([]);
  const [confirmed, setConfirmed] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [conflicts, setConflicts] = useState([]);

  const [breakdownCandidate, setBreakdownCandidate] = useState(null);
  const [chatCandidate, setChatCandidate] = useState(null);
  const [agreementModalId, setAgreementModalId] = useState(null);
  const [matchEngine, setMatchEngine] = useState('');
  const [newClass, setNewClass] = useState({
    subject_code: '',
    subject_name: '',
    day_of_week: 'Monday',
    start_time: '09:00',
    end_time: '10:30',
    venue: '',
    lecturer: '',
  });
  const [newConflict, setNewConflict] = useState({
    reported_user_id: '',
    category: 'Noise',
    description: '',
  });

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadAll() {
    setLoading(true);
    try {
      const [profRes, matchRes, reqRes, ttRes, annRes, evtRes, confRes] = await Promise.all([
        apiFetch('/profile'),
        apiFetch('/matches'),
        apiFetch('/matches/requests'),
        apiFetch('/campus/timetable'),
        apiFetch('/campus/announcements'),
        apiFetch('/campus/events'),
        apiFetch('/campus/conflicts'),
      ]);
      setProfile(profRes.profile);
      setPreferences(profRes.preferences || {});
      setRoomAssignment(profRes.roomAssignment);
      setMatches(matchRes.matches || []);
      setMatchEngine(matchRes.engine || '');
      setConfirmed(reqRes.confirmed || []);
      setTimetable(ttRes.timetable || []);
      setAnnouncements(annRes.announcements || []);
      setEvents(evtRes.events || []);
      setConflicts(confRes.conflicts || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleConnect(candidate) {
    try {
      await apiFetch('/matches/request', {
        method: 'POST',
        body: JSON.stringify({
          receiver_id: candidate.id,
          compatibility_score: candidate.score,
          message: `Hi ${candidate.name}, we matched at ${candidate.score}% on ResMate!`,
        }),
      });
      showToast(`Roommate request sent to ${candidate.name}`);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleRespondRequest(requestId, action) {
    try {
      await apiFetch(`/matches/request/${requestId}`, {
        method: 'PUT',
        body: JSON.stringify({ action }),
      });
      showToast(action === 'accept' ? 'Roommate match confirmed!' : 'Request declined.');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSignAgreement(agreementId) {
    try {
      await apiFetch(`/matches/agreement/${agreementId}/sign`, { method: 'PUT' });
      showToast('Roommate agreement signed!');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    try {
      await apiFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      onUserUpdate({ ...user, first_name: profile.first_name, last_name: profile.last_name });
      showToast('Profile saved!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSavePreferences(e) {
    e.preventDefault();
    try {
      await apiFetch('/profile/preferences', {
        method: 'PUT',
        body: JSON.stringify(preferences),
      });
      showToast('Preferences updated & matches recalculated!');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddClass(e) {
    e.preventDefault();
    try {
      await apiFetch('/campus/timetable', {
        method: 'POST',
        body: JSON.stringify(newClass),
      });
      setNewClass({
        subject_code: '',
        subject_name: '',
        day_of_week: 'Monday',
        start_time: '09:00',
        end_time: '10:30',
        venue: '',
        lecturer: '',
      });
      showToast('Class added to timetable!');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteClass(id) {
    try {
      await apiFetch(`/campus/timetable/${id}`, { method: 'DELETE' });
      showToast('Class removed.');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSubmitConflict(e) {
    e.preventDefault();
    try {
      await apiFetch('/campus/conflicts', {
        method: 'POST',
        body: JSON.stringify(newConflict),
      });
      setNewConflict({ reported_user_id: '', category: 'Noise', description: '' });
      showToast('Conflict report submitted to Residence Office.');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const incomingRequests = matches.filter((m) => m.requestStatus === 'incoming');

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'companion', label: 'Daily Companion', icon: Sparkles },
    { id: 'roommates', label: 'Roommates', icon: Users },
    { id: 'rooms', label: 'Rooms & Beds', icon: Building2 },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
    { id: 'campus', label: 'Campus Feed', icon: Megaphone },
    { id: 'profile', label: 'Profile & Survey', icon: UserCircle },
    { id: 'conflicts', label: 'Mediation', icon: AlertTriangle },
  ];

  if (loading && !profile) {
    return (
      <div className="max-w-6xl mx-auto p-8 text-center text-slate-500">
        Loading your ResMate workspace...
      </div>
    );
  }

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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                active ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.id === 'roommates' && incomingRequests.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-amber-400 text-slate-900 font-bold">
                  {incomingRequests.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {incomingRequests.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-amber-900 text-sm">
                  Incoming Roommate Request from {incomingRequests[0].name}
                </p>
                <p className="text-xs text-amber-800">
                  {incomingRequests[0].score}% Compatibility Match • {incomingRequests[0].course}
                </p>
              </div>
              <button
                onClick={() => setTab('roommates')}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
              >
                Review Request
              </button>
            </div>
          )}

          <div className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 text-white p-7 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-3">
                  Smart Match Engine Active
                </span>
                <h2 className="text-2xl font-extrabold">
                  Welcome back, {profile?.first_name || user.email}
                </h2>
                <p className="text-blue-100 text-sm mt-1">
                  {profile?.course_of_study || 'Complete your profile'} •{' '}
                  {roomAssignment
                    ? `${roomAssignment.residence_name} (Room ${roomAssignment.room_number})`
                    : 'No room assigned yet'}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setTab('roommates')}
                  className="px-4 py-2.5 rounded-xl bg-white text-blue-900 font-bold text-sm hover:bg-blue-50 transition"
                >
                  Explore Matches ({matches.length})
                </button>
                <button
                  onClick={() => setTab('profile')}
                  className="px-4 py-2.5 rounded-xl bg-blue-800/70 text-white font-semibold text-sm hover:bg-blue-800 transition"
                >
                  Edit Survey
                </button>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-blue-600 font-bold text-sm mb-1">
                <Building2 className="w-4 h-4" /> Residence Allocation
              </div>
              <p className="text-lg font-extrabold text-slate-900">
                {roomAssignment ? `${roomAssignment.residence_name}` : 'Pending Assignment'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {roomAssignment
                  ? `Room ${roomAssignment.room_number} • ${roomAssignment.room_type} (${roomAssignment.current_occupancy}/${roomAssignment.capacity})`
                  : 'Contact Residence Office for room placement'}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm mb-1">
                <Handshake className="w-4 h-4" /> Confirmed Roommates
              </div>
              <p className="text-lg font-extrabold text-slate-900">{confirmed.length} Confirmed</p>
              {confirmed[0] && (
                <button
                  onClick={() => setAgreementModalId(confirmed[0].id)}
                  className="mt-2 text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {confirmed[0].agreement_signed ? 'View Signed Agreement ✓' : 'Customize & Sign Agreement'}
                </button>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm mb-1">
                <Calendar className="w-4 h-4" /> Scheduled Classes
              </div>
              <p className="text-lg font-extrabold text-slate-900">{timetable.length} Courses</p>
              <button
                onClick={() => setTab('timetable')}
                className="mt-2 text-xs font-bold text-blue-600 hover:underline"
              >
                View Weekly Timetable →
              </button>
            </div>
          </div>

          {matches[0] && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900">Top Compatible Match</h3>
                <button
                  onClick={() => setTab('roommates')}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  View All Matches
                </button>
              </div>
              <MatchCard
                candidate={matches[0]}
                onConnect={handleConnect}
                onRespond={handleRespondRequest}
                onBreakdown={setBreakdownCandidate}
                onChat={setChatCandidate}
                onOpenAgreement={setAgreementModalId}
              />
            </div>
          )}
        </div>
      )}

      {/* ROOMMATES TAB */}
      {tab === 'roommates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Compatible Roommates</h2>
              <p className="text-xs text-slate-500">
                Ranked dynamically from your lifestyle &amp; study questionnaire.
                {matchEngine && <span className="ml-2 font-mono text-[10px] text-blue-600">({matchEngine})</span>}
              </p>
            </div>
            <button
              onClick={() => setTab('profile')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              Update Preferences
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {matches.map((candidate) => (
              <MatchCard
                key={candidate.id}
                candidate={candidate}
                onConnect={handleConnect}
                onRespond={handleRespondRequest}
                onBreakdown={setBreakdownCandidate}
                onChat={setChatCandidate}
                onOpenAgreement={setAgreementModalId}
              />
            ))}
          </div>
        </div>
      )}

      {/* ROOMS & BEDS TAB */}
      {tab === 'rooms' && (
        <RoomSelectorTab onReserved={loadAll} showToast={showToast} />
      )}

      {/* DAILY COMPANION TAB */}
      {tab === 'companion' && (
        <CompanionTab
          roomLabel={roomAssignment ? `${roomAssignment.residence_name} • ${roomAssignment.room_number}` : ''}
          showToast={showToast}
        />
      )}

      {/* TIMETABLE TAB */}
      {tab === 'timetable' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">Weekly Class Timetable</h2>
            {timetable.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
                No classes added yet.
              </div>
            ) : (
              timetable.map((cls) => (
                <div
                  key={cls.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        {cls.subject_code || 'COURSE'}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {cls.day_of_week} • {cls.start_time?.slice(0, 5)} - {cls.end_time?.slice(0, 5)}
                      </span>
                    </div>
                    <p className="font-bold text-slate-900 mt-1">{cls.subject_name}</p>
                    <p className="text-xs text-slate-500">
                      {cls.venue || 'TBA'} {cls.lecturer ? `• ${cls.lecturer}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteClass(cls.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition"
                    title="Remove class"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddClass}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit"
          >
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" /> Add Class
            </h3>
            <input
              type="text"
              placeholder="Course Code (e.g. CSC2001F)"
              value={newClass.subject_code}
              onChange={(e) => setNewClass({ ...newClass, subject_code: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <input
              type="text"
              required
              placeholder="Subject Name"
              value={newClass.subject_name}
              onChange={(e) => setNewClass({ ...newClass, subject_name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <select
              value={newClass.day_of_week}
              onChange={(e) => setNewClass({ ...newClass, day_of_week: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            >
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={newClass.start_time}
                onChange={(e) => setNewClass({ ...newClass, start_time: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
              <input
                type="time"
                value={newClass.end_time}
                onChange={(e) => setNewClass({ ...newClass, end_time: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Venue"
              value={newClass.venue}
              onChange={(e) => setNewClass({ ...newClass, venue: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <input
              type="text"
              placeholder="Lecturer"
              value={newClass.lecturer}
              onChange={(e) => setNewClass({ ...newClass, lecturer: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm"
            >
              Add to Timetable
            </button>
          </form>
        </div>
      )}

      {/* CAMPUS FEED TAB */}
      {tab === 'campus' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Campus Announcements</h2>
            {announcements.map((a) => (
              <div key={a.id} className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                    {a.category || 'General'}
                  </span>
                  {a.is_pinned ? (
                    <span className="text-[11px] font-bold text-amber-600">Pinned</span>
                  ) : null}
                </div>
                <h3 className="font-bold text-slate-900">{a.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{a.body}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Upcoming Events</h2>
            {events.map((ev) => (
              <div key={ev.id} className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-xs font-bold text-emerald-700">
                  {ev.event_date ? ev.event_date.slice(0, 10) : 'TBA'} •{' '}
                  {ev.start_time?.slice(0, 5)}
                </p>
                <h3 className="font-bold text-slate-900 mt-1">{ev.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{ev.description}</p>
                <p className="text-xs text-slate-400 mt-2">
                  {ev.venue} • {ev.organizer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROFILE & SURVEY TAB */}
      {tab === 'profile' && profile && (
        <div className="grid md:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">Student Profile</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">First Name</label>
                <input
                  type="text"
                  value={profile.first_name || ''}
                  onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Last Name</label>
                <input
                  type="text"
                  value={profile.last_name || ''}
                  onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Course of Study</label>
              <input
                type="text"
                value={profile.course_of_study || ''}
                onChange={(e) => setProfile({ ...profile, course_of_study: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">Student Number</label>
                <input
                  type="text"
                  value={profile.student_number || ''}
                  onChange={(e) => setProfile({ ...profile, student_number: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Year of Study</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={profile.year_of_study || 1}
                  onChange={(e) => setProfile({ ...profile, year_of_study: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Bio</label>
              <textarea
                rows={3}
                value={profile.bio || ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm"
            >
              Save Profile
            </button>
          </form>

          <form
            onSubmit={handleSavePreferences}
            className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">Lifestyle &amp; Matching Survey</h2>
            <div>
              <label className="text-xs font-bold text-slate-600">Sleep Schedule</label>
              <select
                value={preferences.sleep_time || '23:00 - 07:00'}
                onChange={(e) => setPreferences({ ...preferences, sleep_time: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              >
                <option value="22:00 - 06:00">22:00 - 06:00 (Early Bird)</option>
                <option value="23:00 - 07:00">23:00 - 07:00 (Moderate)</option>
                <option value="00:00 - 08:00">00:00 - 08:00 (Night Owl)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Study Style</label>
              <select
                value={preferences.study_habit || 'Quiet / Night Owl'}
                onChange={(e) => setPreferences({ ...preferences, study_habit: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              >
                <option value="Strict Silence">Strict Silence</option>
                <option value="Quiet / Night Owl">Quiet / Night Owl</option>
                <option value="Background Music">Background Music</option>
                <option value="Group Study">Group Study</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">
                Cleanliness Level ({preferences.cleanliness_level || 4} / 5)
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={preferences.cleanliness_level || 4}
                onChange={(e) =>
                  setPreferences({ ...preferences, cleanliness_level: Number(e.target.value) })
                }
                className="w-full mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">Social Preference</label>
                <select
                  value={preferences.social_preference || 'Ambivert'}
                  onChange={(e) =>
                    setPreferences({ ...preferences, social_preference: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Introvert">Introvert</option>
                  <option value="Ambivert">Ambivert</option>
                  <option value="Extrovert">Extrovert</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Smoking</label>
                <select
                  value={preferences.smoking_preference || 'Non-Smoker'}
                  onChange={(e) =>
                    setPreferences({ ...preferences, smoking_preference: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Non-Smoker">Non-Smoker</option>
                  <option value="Smoker">Smoker</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Hobbies (comma-separated)</label>
              <input
                type="text"
                value={preferences.hobbies || ''}
                onChange={(e) => setPreferences({ ...preferences, hobbies: e.target.value })}
                placeholder="Coding, Gym, Gaming, Coffee"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm"
            >
              Save &amp; Recalculate Matches
            </button>
          </form>
        </div>
      )}

      {/* CONFLICT MEDIATION TAB */}
      {tab === 'conflicts' && (
        <div className="grid md:grid-cols-2 gap-6">
          <form
            onSubmit={handleSubmitConflict}
            className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 h-fit"
          >
            <h2 className="text-lg font-extrabold text-slate-900">Report a Residence Issue</h2>
            <div>
              <label className="text-xs font-bold text-slate-600">Student Involved</label>
              <select
                required
                value={newConflict.reported_user_id}
                onChange={(e) =>
                  setNewConflict({ ...newConflict, reported_user_id: e.target.value })
                }
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              >
                <option value="">Select student...</option>
                {matches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.residence})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Category</label>
              <select
                value={newConflict.category}
                onChange={(e) => setNewConflict({ ...newConflict, category: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              >
                <option value="Noise">Noise / Quiet Hours</option>
                <option value="Cleanliness">Cleanliness / Shared Space</option>
                <option value="Visitors">Visitors Policy</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Description</label>
              <textarea
                required
                rows={4}
                value={newConflict.description}
                onChange={(e) => setNewConflict({ ...newConflict, description: e.target.value })}
                placeholder="Describe the issue for the Residence Officer..."
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm"
            >
              Submit Report
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">My Submitted Reports</h2>
            {conflicts.length === 0 ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                No conflict reports submitted.
              </div>
            ) : (
              conflicts.map((c) => (
                <div key={c.id} className="bg-white p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{c.category}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        c.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 mt-1">{c.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SCORE BREAKDOWN MODAL */}
      {breakdownCandidate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-slate-900">
                Compatibility Breakdown — {breakdownCandidate.name}
              </h3>
              <button
                onClick={() => setBreakdownCandidate(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {Object.entries(breakdownCandidate.breakdown).map(([label, val]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{label}</span>
                    <span className="text-blue-600">{val}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {chatCandidate && (
        <ChatModal
          candidate={chatCandidate}
          currentUserId={user.id}
          onClose={() => setChatCandidate(null)}
        />
      )}

      {agreementModalId && (
        <AgreementModal
          agreementId={agreementModalId}
          onClose={() => setAgreementModalId(null)}
          onSaved={loadAll}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function MatchCard({ candidate, onConnect, onRespond, onBreakdown, onChat, onOpenAgreement }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={
                candidate.photo ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
              }
              alt={candidate.name}
              className="w-12 h-12 rounded-full object-cover border border-slate-200"
            />
            <div>
              <h4 className="font-bold text-slate-900">{candidate.name}</h4>
              <p className="text-xs text-slate-500">
                {candidate.course} • Year {candidate.yearOfStudy}
              </p>
              <p className="text-xs font-semibold text-blue-600">{candidate.residence}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700 font-extrabold text-sm">
            {candidate.score}%
          </span>
        </div>

        <div className="mt-3 p-3 rounded-xl bg-slate-50 space-y-1.5">
          {candidate.reasons.map((r, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{r}</span>
            </div>
          ))}
          {candidate.conflicts.map((c, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs text-amber-700">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Notice: {c}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onChat(candidate)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 flex items-center gap-1"
          title="Message student"
        >
          <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
          <span>Chat</span>
        </button>
        {candidate.requestStatus === 'accepted' ? (
          <button
            onClick={() => candidate.agreementId && onOpenAgreement(candidate.agreementId)}
            className="flex-1 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs text-center"
          >
            Roommate Agreement ✓
          </button>
        ) : candidate.requestStatus === 'incoming' ? (
          <>
            <button
              onClick={() => onRespond(candidate.requestId, 'decline')}
              className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
            >
              Decline
            </button>
            <button
              onClick={() => onRespond(candidate.requestId, 'accept')}
              className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
            >
              Accept Match
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onBreakdown(candidate)}
              className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
            >
              Score Breakdown
            </button>
            <button
              disabled={candidate.requestStatus === 'sent'}
              onClick={() => onConnect(candidate)}
              className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{candidate.requestStatus === 'sent' ? 'Request Sent' : 'Connect'}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
