import React, { useState, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Wrench, Plus, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

export default function AdminMaintenance() {
  const [logs, setLogs] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ room_name: '', issue_description: '', priority: 'Medium', cost: 0 });

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      supabase.from('maintenance_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('rooms').select('*'),
    ]).then(([lRes, rRes]) => {
      setLogs(lRes.data || []);
      setRooms(rRes.data || []);
      if (rRes.data?.length > 0 && !form.room_name) setForm(f => ({ ...f, room_name: rRes.data[0].name }));
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('maintenance_logs').insert([form]);
    setForm({ room_name: rooms[0]?.name || '', issue_description: '', priority: 'Medium', cost: 0 });
    fetchData();
  };

  const markResolved = async (id) => {
    await supabase.from('maintenance_logs').update({ status: 'Resolved', resolved_date: new Date().toISOString().split('T')[0] }).eq('id', id);
    fetchData();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Room Maintenance Logs</h1>
        <p className="text-navy/50 text-sm mt-1">Track room plumbing, electrical, and appliance issues and adjust room availability.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleAdd} className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-navy text-base flex items-center gap-2"><Wrench size={16} className="text-gold" /> Log Issue</h3>

          <div>
            <label className="text-xs font-medium text-navy/60">Room</label>
            <select value={form.room_name} onChange={e => setForm({ ...form, room_name: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold">
              {rooms.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-navy/60">Priority</label>
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-navy/60">Issue Description</label>
            <textarea required value={form.issue_description} onChange={e => setForm({ ...form, issue_description: e.target.value })} rows={3} placeholder="AC cooling low, geyser repair..."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold resize-none" />
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy/90 transition-colors">
            Record Maintenance
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-navy text-base">Active & Recent Repairs ({logs.length})</h3>
          {loading ? (
            <div className="p-8 text-center text-navy/40">Loading maintenance logs…</div>
          ) : logs.length === 0 ? (
            <div className="p-8 bg-white rounded-3xl border border-sand text-center text-sm text-navy/40">All rooms are in good condition.</div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="bg-white rounded-2xl border border-sand/70 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${log.priority === 'Urgent' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{log.priority}</span>
                    <span className="text-xs text-navy/40">Logged: {log.logged_date}</span>
                  </div>
                  <h4 className="font-display font-bold text-navy text-base mt-2">{log.room_name}</h4>
                  <p className="text-xs text-navy/70 mt-1">{log.issue_description}</p>
                </div>
                <div>
                  {log.status === 'Resolved' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-xl"><CheckCircle2 size={14} /> Resolved</span>
                  ) : (
                    <button onClick={() => markResolved(log.id)} className="px-3 py-1.5 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors">Mark Resolved</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}