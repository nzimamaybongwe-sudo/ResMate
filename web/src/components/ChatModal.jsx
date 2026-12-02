import { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { apiFetch } from '../api';

export default function ChatModal({ candidate, currentUserId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');

  async function loadMessages() {
    const data = await apiFetch(`/messages/${candidate.id}`);
    setMessages(data.messages || []);
  }

  useEffect(() => {
    loadMessages();
    const timer = setInterval(loadMessages, 3000);
    return () => clearInterval(timer);
  }, [candidate.id]);

  async function handleSend(e) {
    e.preventDefault();
    if (!body.trim()) return;
    await apiFetch(`/messages/${candidate.id}`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
    setBody('');
    loadMessages();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[520px]">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Chat with {candidate.name}</h3>
            <p className="text-[11px] text-slate-500">{candidate.course} • {candidate.score}% Match</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs">
          {messages.length === 0 ? (
            <p className="text-center text-slate-400 mt-10">Say hello and ask about study or room habits!</p>
          ) : (
            messages.map((m) => {
              const isMe = m.sender_id === currentUserId;
              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-2xl max-w-[80%] ${
                    isMe ? 'bg-blue-600 text-white ml-auto' : 'bg-slate-100 text-slate-900 mr-auto'
                  }`}
                >
                  <p>{m.body}</p>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-100 flex gap-2">
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
