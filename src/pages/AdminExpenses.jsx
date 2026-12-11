import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Plus, Trash2, Receipt, TrendingDown, DollarSign } from 'lucide-react';

const CATEGORIES = ['Maintenance', 'Supplies', 'Laundry', 'Utilities', 'Staffing', 'Miscellaneous'];

export default function AdminExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', category: 'Supplies', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });

  const fetchExpenses = () => {
    setLoading(true);
    supabase.from('expenses').select('*').order('expense_date', { ascending: false })
      .then(({ data }) => setExpenses(data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchExpenses(); }, []);

  const totalExpense = useMemo(() => expenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0), [expenses]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('expenses').insert([{ ...form, amount: Number(form.amount) }]);
    setForm({ title: '', category: 'Supplies', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });
    fetchExpenses();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense record?')) return;
    await supabase.from('expenses').delete().eq('id', id);
    fetchExpenses();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Operational Expense Tracker</h1>
          <p className="text-navy/50 text-sm mt-1">Log and categorize daily hotel operational costs, housekeeping, and supplies.</p>
        </div>
        <div className="bg-white px-5 py-3 rounded-2xl border border-sand/70 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">₹</div>
          <div>
            <div className="text-[11px] text-navy/50 font-semibold uppercase">Total Outflow</div>
            <div className="text-xl font-bold text-navy">₹{totalExpense.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleAdd} className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-navy text-base flex items-center gap-2"><Plus size={16} className="text-gold" /> Log New Expense</h3>

          <div>
            <label className="text-xs font-medium text-navy/60">Expense Title</label>
            <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Commercial Linen Laundry"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-navy/60">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-navy/60">Amount (₹)</label>
              <input required type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="1500"
                className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-navy/60">Expense Date</label>
            <input type="date" required value={form.expense_date} onChange={e => setForm({ ...form, expense_date: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
          </div>

          <div>
            <label className="text-xs font-medium text-navy/60">Notes</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Optional vendor/receipt notes..."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold resize-none" />
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy/90 transition-colors">
            Log Expense
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-3xl border border-sand/70 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-sand text-sm font-bold text-navy">Expense History</div>
          {loading ? (
            <div className="p-8 text-center text-navy/40">Loading expense logs…</div>
          ) : expenses.length === 0 ? (
            <div className="p-8 text-center text-sm text-navy/40">No expenses recorded yet.</div>
          ) : (
            <div className="divide-y divide-sand/50 max-h-[500px] overflow-y-auto">
              {expenses.map(item => (
                <div key={item.id} className="p-4 flex items-center justify-between hover:bg-sand/10 transition-colors">
                  <div>
                    <div className="font-semibold text-navy text-sm">{item.title}</div>
                    <div className="text-xs text-navy/50">{item.category} · {item.expense_date} {item.notes && `· ${item.notes}`}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-navy text-sm">₹{Number(item.amount).toLocaleString('en-IN')}</span>
                    <button onClick={() => handleDelete(item.id)} className="text-navy/30 hover:text-red-600"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}