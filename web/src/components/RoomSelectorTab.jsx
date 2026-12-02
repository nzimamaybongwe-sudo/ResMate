import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Users } from 'lucide-react';
import { apiFetch } from '../api';

export default function RoomSelectorTab({ onReserved, showToast }) {
  const [rooms, setRooms] = useState([]);
  const [filterRes, setFilterRes] = useState('all');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [loading, setLoading] = useState(true);

  async function loadRooms() {
    setLoading(true);
    try {
      const data = await apiFetch('/campus/rooms');
      setRooms(data.rooms || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  async function handleReserve(roomId) {
    try {
      const res = await apiFetch(`/campus/rooms/${roomId}/reserve`, { method: 'POST' });
      showToast(res.message);
      loadRooms();
      onReserved();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const residences = Array.from(new Set(rooms.map((r) => r.residence_name)));
  const filtered = rooms.filter((r) => {
    if (filterRes !== 'all' && r.residence_name !== filterRes) return false;
    if (onlyAvailable && r.current_occupancy >= r.capacity) return false;
    return true;
  });

  if (loading) return <div className="text-sm text-slate-500">Loading available rooms...</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Interactive Room &amp; Bed Selector</h2>
          <p className="text-xs text-slate-500">Browse available residence rooms and reserve your bed directly.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterRes}
            onChange={(e) => setFilterRes(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
          >
            <option value="all">All Residences</option>
            {residences.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            Available beds only
          </label>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((room) => {
          const isFull = room.current_occupancy >= room.capacity;
          return (
            <div key={room.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {room.residence_name}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-lg mt-1">
                      Room {room.room_number}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Floor {room.floor} • {room.room_type} • {room.gender_restriction}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-700">
                    R{Number(room.monthly_cost || 0).toFixed(0)}/mo
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-3">{room.amenities}</p>

                <div className="mt-3 p-3 rounded-xl bg-slate-50 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Beds</span>
                    <span>{room.current_occupancy} / {room.capacity} occupied</span>
                  </div>
                  {room.occupants.map((o) => (
                    <p key={o.user_id} className="text-xs text-slate-600">• {o.name}</p>
                  ))}
                  {!isFull && (
                    <p className="text-xs font-semibold text-emerald-700">
                      • {room.capacity - room.current_occupancy} bed(s) open
                    </p>
                  )}
                </div>
              </div>

              <button
                disabled={isFull}
                onClick={() => handleReserve(room.id)}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                {isFull ? 'Room Full' : <><CheckCircle2 className="w-4 h-4" /> Reserve This Bed</>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
