import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/api/supabaseClient';
import { 
  Phone, 
  Car, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Loader2, 
  Search, 
  RefreshCw, 
  Trash2, 
  Filter,
  Send,
  AlertCircle,
  User,
  Calendar
} from 'lucide-react';

export default function AdminSupport() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (text) => {
    setToastMsg(text);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInquiries(data || []);
    } catch (err) {
      console.error('Error loading inquiries:', err);
      setErrorMessage(err.message || 'Failed to load guest inquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();

    // Realtime channel listener for instantaneous front-desk dispatch
    const channel = supabase
      .channel('admin-inquiries-live-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inquiries' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setInquiries((prev) => [payload.new, ...prev]);
            showToast(`New inquiry received from ${payload.new.guest_name || 'a guest'}`);
          } else if (payload.eventType === 'UPDATE') {
            setInquiries((prev) =>
              prev.map((item) => (item.id === payload.new.id ? payload.new : item))
            );
          } else if (payload.eventType === 'DELETE') {
            setInquiries((prev) => prev.filter((item) => item.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchInquiries]);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const { error } = await supabase
        .from('inquiries')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showToast(`Inquiry status updated to ${status}.`);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteInquiry = async (id) => {
    if (!window.confirm('Are you sure you want to permanently remove this inquiry record?')) return;
    try {
      const { error } = await supabase.from('inquiries').delete().eq('id', id);
      if (error) throw error;
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      showToast('Inquiry record deleted.');
    } catch (err) {
      alert('Failed to delete inquiry: ' + err.message);
    }
  };

  const openWhatsAppDispatch = (item) => {
    const rawPhone = (item.guest_phone || '').replace(/[^0-9]/g, '');
    const cleanPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    
    const message = encodeURIComponent(
      `Vanakkam ${item.guest_name || 'Guest'}! 🙏\n\nThis is the Concierge Desk at Sangamam Residency, Erode. We received your request regarding: "${item.message || 'Travel & Taxi assistance'}".\n\nHow may we assist you with your booking / cab arrangements today?`
    );

    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const filtered = useMemo(() => {
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const isTravelType =
        (item.type || '').toLowerCase().includes('travel') ||
        (item.type || '').toLowerCase().includes('taxi');

      const matchesType =
        typeFilter === 'All'
          ? true
          : typeFilter === 'Travel'
          ? isTravelType
          : !isTravelType;

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.guest_name?.toLowerCase().includes(q) ||
        item.guest_phone?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q);

      return matchesStatus && matchesType && matchesSearch;
    });
  }, [inquiries, statusFilter, typeFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = inquiries.length;
    const openCount = inquiries.filter((i) => i.status === 'Open').length;
    const travelCount = inquiries.filter((i) => 
      (i.type || '').toLowerCase().includes('travel') || 
      (i.type || '').toLowerCase().includes('taxi')
    ).length;
    const resolvedCount = inquiries.filter((i) => i.status === 'Resolved').length;
    return { total, openCount, travelCount, resolvedCount };
  }, [inquiries]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
            Guest Inquiries & Concierge Hub
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Real-time taxi bookings, custom temple itineraries, and guest support requests.
          </p>
        </div>

        <button
          onClick={fetchInquiries}
          className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-2xs self-start sm:self-auto flex items-center gap-2 text-xs font-bold"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh Feed
        </button>
      </div>

      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Metric KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Requests</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Pending / Open</span>
          <div className="text-2xl font-bold text-amber-700 mt-1">{stats.openCount} Action Required</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">Taxi & Tours</span>
          <div className="text-2xl font-bold text-blue-700 mt-1">{stats.travelCount} Travel Requests</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Resolved</span>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.resolvedCount} Completed</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by guest name, phone, or message contents..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#C5A059] bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 outline-none focus:border-[#C5A059]"
          >
            <option value="All">All Categories</option>
            <option value="Travel">Taxi & Travel Only</option>
            <option value="General">General Inquiries</option>
          </select>

          {/* Status Tabs */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {['All', 'Open', 'In Progress', 'Resolved'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inquiries Cards */}
      <div className="grid gap-4">
        {loading ? (
          <div className="p-16 text-center text-slate-400 font-medium text-sm flex items-center justify-center gap-2">
            <Loader2 size={18} className="animate-spin text-[#C5A059]" /> Loading concierge inquiries…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-sm">
            No support requests match the selected filters.
          </div>
        ) : (
          filtered.map((item) => {
            const isTravel =
              (item.type || '').toLowerCase().includes('travel') ||
              (item.type || '').toLowerCase().includes('taxi');

            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl border transition-all p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
                  item.status === 'Open'
                    ? 'border-amber-200 bg-amber-50/10'
                    : item.status === 'In Progress'
                    ? 'border-blue-200 bg-blue-50/10'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                        isTravel
                          ? 'bg-[#C5A059]/15 text-[#8C6D23] border border-[#C5A059]/30'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {isTravel ? <Car size={11} /> : <MessageSquare size={11} />}
                      {item.type || 'General'}
                    </span>

                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(item.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-slate-900 font-bold text-base">{item.guest_name}</h3>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {item.message}
                    </p>
                  </div>

                  {/* Contact Links & Dispatch */}
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold">
                    <a
                      href={`tel:${item.guest_phone}`}
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      <Phone size={13} className="text-blue-600" /> Call {item.guest_phone}
                    </a>

                    <button
                      type="button"
                      onClick={() => openWhatsAppDispatch(item)}
                      className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-100/60 transition-colors"
                    >
                      <Send size={13} /> WhatsApp Dispatch
                    </button>
                  </div>
                </div>

                {/* Status Switcher & Actions */}
                <div className="flex items-center gap-3 self-end lg:self-center shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 w-full lg:w-auto justify-between lg:justify-end">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">Status:</span>
                    <select
                      value={item.status}
                      disabled={updatingId === item.id}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                      className={`text-xs font-bold px-3 py-2 rounded-xl border outline-none cursor-pointer transition-colors ${
                        item.status === 'Open'
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : item.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-900 border-blue-300'
                          : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      }`}
                    >
                      <option value="Open">Open (Pending)</option>
                      <option value="In Progress">In Progress / Assigned</option>
                      <option value="Resolved">Resolved / Completed</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteInquiry(item.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete Request"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}