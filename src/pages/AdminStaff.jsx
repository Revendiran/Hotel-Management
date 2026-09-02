import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { 
  Users, 
  ShieldCheck, 
  UserPlus, 
  Search, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ShieldAlert, 
  UserCheck 
} from 'lucide-react';

const ROLES = [
  { value: 'admin', label: 'Administrator', badge: 'bg-amber-100 text-amber-900 border-amber-300' },
  { value: 'manager', label: 'Hotel Manager', badge: 'bg-blue-100 text-blue-900 border-blue-300' },
  { value: 'staff', label: 'Front Desk / Staff', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
];

export default function AdminStaff() {
  const { user: currentAuthUser, role: currentRole } = useAuth();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Promote / Add Staff State
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const [submittingRole, setSubmittingRole] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const fetchStaffMembers = async () => {
    setLoading(true);
    try {
      // Strictly fetch only staff, managers, and admins (Exclude guests)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('role', 'guest')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStaffList(data || []);
    } catch (err) {
      console.error('Error fetching staff list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffMembers();
  }, []);

  const handleRoleChange = async (targetUserId, newRole) => {
    if (targetUserId === currentAuthUser?.id && newRole !== 'admin') {
      if (!confirm('Warning: Demoting yourself will remove your access to this console. Continue?')) {
        return;
      }
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', targetUserId);

      if (error) throw error;
      setStatusMsg({ type: 'success', text: 'User role updated successfully.' });
      fetchStaffMembers();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to update role.' });
    }
  };

  const handlePromoteUser = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    setSubmittingRole(true);

    try {
      // 1. Locate registered user by email
      const { data: userProfile, error: findError } = await supabase
        .from('profiles')
        .select('id, full_name, role, email')
        .eq('email', inviteEmail.trim().toLowerCase())
        .maybeSingle();

      if (findError) throw findError;

      if (!userProfile) {
        throw new Error(`No account found for ${inviteEmail}. User must register on the site first.`);
      }

      // 2. Update role
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: inviteRole })
        .eq('id', userProfile.id);

      if (updateError) throw updateError;

      setStatusMsg({
        type: 'success',
        text: `Success: ${userProfile.full_name || inviteEmail} is now assigned as ${inviteRole.toUpperCase()}.`,
      });
      setInviteEmail('');
      fetchStaffMembers();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSubmittingRole(false);
    }
  };

  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      const matchesTab = activeTab === 'all' || s.role === activeTab;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        s.full_name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.role?.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [staffList, activeTab, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
          Staff & Role Management
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Manage operational clearance, front-desk accounts, and administrative privileges.
        </p>
      </div>

      {statusMsg.text && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2.5 border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {statusMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Grant Clearance Form */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base pb-3 border-b border-slate-100">
            <UserPlus size={18} className="text-[#C5A059]" />
            <h3>Assign Staff Clearance</h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Enter a registered user's email address to elevate their permissions to hotel staff or management.
          </p>

          <form onSubmit={handlePromoteUser} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">User Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@sangamam.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#C5A059] bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Assigned Role</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 font-medium bg-slate-50/50 outline-none focus:border-[#C5A059]"
              >
                <option value="staff">Staff (Front Desk & Operations)</option>
                <option value="manager">Manager (Billing & Rooms Supervisor)</option>
                <option value="admin">Administrator (Full System Control)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submittingRole}
              className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {submittingRole ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
              Grant Role Access
            </button>
          </form>
        </div>

        {/* Staff Roster Table */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Users size={18} className="text-[#C5A059]" /> Active Staff Roster ({staffList.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Guests are strictly excluded from this directory.</p>
            </div>

            {/* Role Filter Tabs */}
            <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
              {['all', 'admin', 'manager', 'staff'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-colors ${
                    activeTab === tab
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff by name or email..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059]"
            />
          </div>

          {/* Roster List */}
          {loading ? (
            <div className="p-10 text-center text-slate-400 text-sm font-medium">
              Loading staff roster…
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-slate-100">
              No staff members match the selected filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredStaff.map((staff) => {
                const isSelf = staff.id === currentAuthUser?.id;
                const roleBadge = ROLES.find((r) => r.value === staff.role)?.badge || 'bg-slate-100 text-slate-800';

                return (
                  <div key={staff.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-900 text-gold font-bold flex items-center justify-center text-sm shadow-2xs">
                        {(staff.full_name || staff.email || 'S')[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          {staff.full_name || 'Staff User'}
                          {isSelf && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{staff.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <select
                        value={staff.role}
                        onChange={(e) => handleRoleChange(staff.id, e.target.value)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer ${roleBadge}`}
                      >
                        <option value="staff">Staff</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Administrator</option>
                        <option value="guest">Demote to Guest</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}