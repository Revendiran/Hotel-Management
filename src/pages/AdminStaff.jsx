import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { UserPlus, Loader2, Shield, Mail, Trash2, Send } from 'lucide-react';

const ROLES = [
  { value: 'admin', label: 'Admin — full dashboard access' },
  { value: 'manager', label: 'Manager — bookings & reports' },
  { value: 'staff', label: 'Front Desk — bookings only' },
];

export default function AdminStaff() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const [inviting, setInviting] = useState(false);
  const [msg, setMsg] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    base44.entities.User.list()
      .then(setUsers)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const invite = async (e) => {
    e.preventDefault();
    setInviting(true);
    setMsg(null);
    try {
      await base44.users.inviteUser(inviteEmail.trim(), inviteRole);
      setMsg({ type: 'ok', text: `Invitation sent to ${inviteEmail.trim()}.` });
      setInviteEmail('');
      load();
    } catch (err) {
      setMsg({ type: 'err', text: 'Could not send invitation. Check the email and try again.' });
    } finally {
      setInviting(false);
    }
  };

  const changeRole = async (id, role) => {
    setUpdating(id);
    try {
      const updated = await base44.entities.User.update(id, { role });
      setUsers(us => us.map(u => u.id === id ? updated : u));
    } catch (e) {
      alert('Could not update role.');
    } finally {
      setUpdating(null);
    }
  };

  const remove = async (id, name) => {
    if (!confirm(`Remove ${name} from staff? This cannot be undone.`)) return;
    try {
      await base44.entities.User.delete(id);
      setUsers(us => us.filter(u => u.id !== id));
    } catch (e) {
      alert('Could not remove user.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy">Staff Settings</h1>
      <p className="text-navy/50 text-sm mt-1">Invite team members and manage dashboard access levels.</p>

      {/* Invite */}
      <div className="mt-6 bg-white rounded-2xl border border-sand/60 p-6">
        <h3 className="font-semibold text-navy flex items-center gap-2"><UserPlus size={18} className="text-gold" /> Invite New Staff Member</h3>
        <form onSubmit={invite} className="mt-4 grid sm:grid-cols-[1fr_auto_auto] gap-3 items-end">
          <div>
            <label className="text-xs font-medium text-navy/60">Email Address</label>
            <input type="email" required value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="name@example.com"
              className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
          </div>
          <div>
            <label className="text-xs font-medium text-navy/60">Access Level</label>
            <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}
              className="mt-1 px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold bg-white">
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label.split(' — ')[0]}</option>)}
            </select>
          </div>
          <button disabled={inviting} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-navy text-white font-semibold text-sm disabled:opacity-60 hover:bg-navy/90 transition-colors">
            {inviting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />} Send Invite
          </button>
        </form>
        {msg && (
          <div className={`mt-3 text-sm rounded-lg px-4 py-2.5 ${msg.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
            {msg.text}
          </div>
        )}
      </div>

      {/* Staff list */}
      <div className="mt-6 bg-white rounded-2xl border border-sand/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-sand/60 flex items-center gap-2">
          <Shield size={17} className="text-navy" />
          <h3 className="font-semibold text-navy">Team Members</h3>
          <span className="text-xs text-navy/40 ml-1">({users.length})</span>
        </div>
        {loading ? (
          <div className="p-10 text-center text-navy/40 flex items-center justify-center gap-2"><Loader2 className="animate-spin" size={16} /> Loading…</div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-navy/40 text-sm">No staff members yet.</div>
        ) : (
          <div className="divide-y divide-sand/50">
            {users.map(u => (
              <div key={u.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-navy/10 flex items-center justify-center text-navy font-semibold text-sm shrink-0">
                    {(u.full_name || u.email || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-navy truncate">{u.full_name || 'Unnamed'}</div>
                    <div className="text-xs text-navy/50 flex items-center gap-1 truncate"><Mail size={11} /> {u.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select value={u.role || 'user'} disabled={updating === u.id}
                    onChange={e => changeRole(u.id, e.target.value)}
                    className="text-xs border border-sand rounded-md px-2 py-1.5 text-navy outline-none focus:border-gold disabled:opacity-50 bg-white">
                    {ROLES.map(r => <option key={r.value} value={r.value}>{r.label.split(' — ')[0]}</option>)}
                    <option value="user">User</option>
                  </select>
                  {updating === u.id && <Loader2 size={14} className="animate-spin text-navy/40" />}
                  <button onClick={() => remove(u.id, u.full_name || u.email)} className="p-1.5 rounded-md text-navy/40 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Role legend */}
      <div className="mt-5 grid sm:grid-cols-3 gap-3">
        {ROLES.map(r => (
          <div key={r.value} className="bg-white rounded-xl border border-sand/60 p-4">
            <div className="text-sm font-semibold text-navy">{r.label.split(' — ')[0]}</div>
            <div className="text-xs text-navy/55 mt-1">{r.label.split(' — ')[1]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
