import { useEffect, useState } from 'react';
import { GraduationCap, LogOut } from 'lucide-react';
import { apiFetch, getToken, setToken } from './api';
import AuthPage from './pages/AuthPage';
import StudentPortal from './pages/StudentPortal';
import AdminPortal from './pages/AdminPortal';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setBooting(false);
      return;
    }
    apiFetch('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, []);

  function handleLogout() {
    setToken(null);
    setUser(null);
  }

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
        Restoring session...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={setUser} />;
  }

  const isAdmin = ['residence_officer', 'admin', 'system_admin'].includes(user.role);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600 text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900">ResMate</span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    isAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {isAdmin ? 'Residence Officer' : 'Student Portal'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {user.university_name || 'Demo University'} • {user.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {isAdmin ? <AdminPortal /> : <StudentPortal user={user} onUserUpdate={setUser} />}
      </main>
    </div>
  );
}
