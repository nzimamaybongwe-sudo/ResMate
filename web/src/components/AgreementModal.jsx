import { useEffect, useState } from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { apiFetch } from '../api';

export default function AgreementModal({ agreementId, onClose, onSaved, showToast }) {
  const [ag, setAg] = useState(null);

  useEffect(() => {
    apiFetch(`/matches/agreement/${agreementId}`)
      .then((res) => setAg(res.agreement))
      .catch((err) => showToast(err.message, 'error'));
  }, [agreementId]);

  async function save(sign) {
    try {
      const res = await apiFetch(`/matches/agreement/${agreementId}`, {
        method: 'PUT',
        body: JSON.stringify({
          quiet_hours: ag.quiet_hours,
          cleaning_schedule: ag.cleaning_schedule,
          guest_policy: ag.guest_policy,
          shared_expenses: ag.shared_expenses,
          sign,
        }),
      });
      showToast(res.message);
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (!ag) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-lg">Digital Roommate Agreement</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Between <strong>{ag.a_first_name} {ag.a_last_name}</strong> and{' '}
          <strong>{ag.b_first_name} {ag.b_last_name}</strong>
        </p>

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Quiet Hours</label>
            <input
              type="text"
              value={ag.quiet_hours || ''}
              onChange={(e) => setAg({ ...ag, quiet_hours: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Cleaning Rotation</label>
            <input
              type="text"
              value={ag.cleaning_schedule || ''}
              onChange={(e) => setAg({ ...ag, cleaning_schedule: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Guest Policy</label>
            <input
              type="text"
              value={ag.guest_policy || ''}
              onChange={(e) => setAg({ ...ag, guest_policy: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Shared Appliances / Notes</label>
            <textarea
              rows={2}
              value={ag.shared_expenses || ''}
              onChange={(e) => setAg({ ...ag, shared_expenses: e.target.value })}
              placeholder="e.g. Kettle, mini-fridge shared; groceries separate"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 text-xs flex justify-between">
          <span>{ag.a_first_name}: {ag.student_a_signed ? 'Signed ✓' : 'Pending'}</span>
          <span>{ag.b_first_name}: {ag.student_b_signed ? 'Signed ✓' : 'Pending'}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            type="button"
            onClick={() => save(false)}
            className="flex-1 py-2 rounded-xl border border-blue-600 text-blue-600 font-bold text-xs"
          >
            Save Clauses
          </button>
          <button
            type="button"
            onClick={() => save(true)}
            className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1"
          >
            <CheckCircle2 className="w-4 h-4" /> Sign Agreement
          </button>
        </div>
      </div>
    </div>
  );
}
