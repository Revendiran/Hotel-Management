import React, { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '@/api/supabaseClient';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  BedDouble, 
  Users, 
  AlertCircle, 
  Loader2, 
  RefreshCw, 
  CheckCircle2, 
  Image as ImageIcon,
  Power,
  Star,
  ChevronLeft,
  ChevronRight,
  Upload,
  Link as LinkIcon,
  FileImage
} from 'lucide-react';

const ROOM_TYPES = [
  'Executive Deluxe',
  'Grand Suite',
  'Transit Standard',
  'Family Suite',
  'Compact Single'
];

const PRESET_AMENITIES = [
  'Wi-Fi',
  'Split AC',
  'Geyser / Hot Water',
  'Smart TV',
  'King Bed',
  'Twin Beds',
  'Work Desk',
  'Tea/Coffee Maker',
  'Room Service',
  'Balcony View',
  'Daily Housekeeping',
  'Complimentary Breakfast'
];

const INITIAL_FORM = {
  name: '',
  type: 'Executive Deluxe',
  base_tariff: '',
  price_6hr: '',
  price_12hr: '',
  capacity: 2,
  amenities: ['Wi-Fi', 'Split AC', 'Geyser / Hot Water', 'Smart TV'],
  images: [],
  available: true,
  description: ''
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Modal State (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [actionError, setActionError] = useState('');
  const [successToast, setSuccessToast] = useState('');
  const [uploadMode, setUploadMode] = useState('local'); // 'local' | 'url'

  const fileInputRef = useRef(null);

  // Delete Confirmation State
  const [deletingRoom, setDeletingRoom] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRooms(data || []);
    } catch (err) {
      console.error('Error loading rooms:', err);
      showToast('Failed to load room inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const showToast = (message, type = 'success') => {
    if (type === 'error') {
      setActionError(message);
      setTimeout(() => setActionError(''), 4000);
    } else {
      setSuccessToast(message);
      setTimeout(() => setSuccessToast(''), 3500);
    }
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingRoomId(null);
    setForm(INITIAL_FORM);
    setNewImageUrl('');
    setActionError('');
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (room) => {
    setEditingRoomId(room.id);
    
    let roomImages = [];
    if (Array.isArray(room.images) && room.images.length > 0) {
      roomImages = room.images;
    } else if (room.image_url) {
      roomImages = [room.image_url];
    }

    setForm({
      name: room.name || '',
      type: room.type || 'Executive Deluxe',
      base_tariff: room.base_tariff || '',
      price_6hr: room.price_6hr || '',
      price_12hr: room.price_12hr || '',
      capacity: room.capacity || 2,
      amenities: Array.isArray(room.amenities) ? room.amenities : [],
      images: roomImages,
      available: room.available ?? true,
      description: room.description || ''
    });
    setNewImageUrl('');
    setActionError('');
    setIsModalOpen(true);
  };

  // 1. Local Device File Upload Handler
  const handleLocalFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImages(true);
    setActionError('');

    try {
      const uploadedUrls = [];

      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          throw new Error(`File "${file.name}" is not a supported image format.`);
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`File "${file.name}" exceeds the 5MB file size limit.`);
        }

        const fileExt = file.name.split('.').pop();
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9]/g, '_');
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}_${cleanName}.${fileExt}`;
        const filePath = `rooms/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('room-images')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('room-images')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
      showToast(`Uploaded ${uploadedUrls.length} image(s) successfully.`);
    } catch (err) {
      console.error('File upload error:', err);
      setActionError(err.message || 'Failed to upload photo(s).');
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // 2. Direct Web URL Add Handler
  const handleAddImageUrl = (e) => {
    e?.preventDefault();
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setActionError('Please enter a valid HTTP or HTTPS image URL.');
      return;
    }

    if (form.images.includes(trimmed)) {
      setActionError('This image URL has already been added.');
      return;
    }

    setForm((prev) => ({
      ...prev,
      images: [...prev.images, trimmed]
    }));
    setNewImageUrl('');
    setActionError('');
  };

  // Remove Image from list
  const handleRemoveImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  // Set Cover Image (reorders target to index 0)
  const handleSetCoverImage = (index) => {
    setForm((prev) => {
      const selected = prev.images[index];
      const rest = prev.images.filter((_, idx) => idx !== index);
      return {
        ...prev,
        images: [selected, ...rest]
      };
    });
  };

  const handleToggleAmenity = (amenity) => {
    setForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity]
      };
    });
  };

  // Save Room (Insert or Update)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setActionError('');

    if (!form.name.trim()) {
      setActionError('Please provide a room identifier or name.');
      return;
    }
    if (!form.base_tariff || Number(form.base_tariff) <= 0) {
      setActionError('Base tariff must be greater than zero.');
      return;
    }

    setSubmitting(true);
    try {
      const coverPhoto = form.images.length > 0 ? form.images[0] : null;

      const payload = {
        name: form.name.trim(),
        type: form.type,
        base_tariff: Number(form.base_tariff),
        price_6hr: form.price_6hr ? Number(form.price_6hr) : Math.round(Number(form.base_tariff) * 0.5),
        price_12hr: form.price_12hr ? Number(form.price_12hr) : Math.round(Number(form.base_tariff) * 0.75),
        capacity: Number(form.capacity) || 2,
        amenities: form.amenities,
        images: form.images,
        image_url: coverPhoto,
        available: form.available,
        description: form.description.trim() || null
      };

      if (editingRoomId) {
        const { error } = await supabase
          .from('rooms')
          .update(payload)
          .eq('id', editingRoomId);

        if (error) throw error;
        showToast(`Updated "${payload.name}" successfully.`);
      } else {
        const { error } = await supabase
          .from('rooms')
          .insert([payload]);

        if (error) throw error;
        showToast(`Created room "${payload.name}" with ${form.images.length} photos.`);
      }

      setIsModalOpen(false);
      fetchRooms();
    } catch (err) {
      console.error('Error saving room:', err);
      setActionError(err.message || 'Operation failed. Check permissions.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Availability
  const handleToggleAvailability = async (room) => {
    const updatedStatus = !room.available;
    try {
      const { error } = await supabase
        .from('rooms')
        .update({ available: updatedStatus })
        .eq('id', room.id);

      if (error) throw error;
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, available: updatedStatus } : r))
      );
      showToast(`${room.name} is now ${updatedStatus ? 'Available' : 'Under Maintenance / Blocked'}.`);
    } catch (err) {
      showToast(err.message || 'Failed to update availability', 'error');
    }
  };

  // Delete Room
  const handleConfirmDelete = async () => {
    if (!deletingRoom) return;
    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('rooms')
        .delete()
        .eq('id', deletingRoom.id);

      if (error) throw error;
      showToast(`Removed room "${deletingRoom.name}".`);
      setDeletingRoom(null);
      fetchRooms();
    } catch (err) {
      showToast(err.message || 'Failed to delete room. Bookings may be attached.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchesSearch =
        r.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.type?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'All' || r.type === filterType;
      const matchesStatus =
        filterStatus === 'All'
          ? true
          : filterStatus === 'Available'
          ? r.available === true
          : r.available === false;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [rooms, searchQuery, filterType, filterStatus]);

  const stats = useMemo(() => {
    const total = rooms.length;
    const available = rooms.filter((r) => r.available).length;
    const maintenance = total - available;
    const avgTariff = total
      ? Math.round(rooms.reduce((acc, r) => acc + (Number(r.base_tariff) || 0), 0) / total)
      : 0;
    return { total, available, maintenance, avgTariff };
  }, [rooms]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
            Room Inventory & Tariffs
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Add units, upload multi-photo galleries from local disk or URL, and configure tariffs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchRooms}
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-2xs"
            title="Reload Inventory"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus size={16} className="text-[#C5A059]" /> Add Room Unit
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in duration-200">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Inventory</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total} Rooms</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Ready for Guests</span>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.available} Available</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Under Maintenance</span>
          <div className="text-2xl font-bold text-amber-700 mt-1">{stats.maintenance} Blocked</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-[#C5A059] uppercase tracking-wider block">Average Tariff</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">₹{stats.avgTariff.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Search and Filters Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search room by name, suite, or room number..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#C5A059] bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 outline-none focus:border-[#C5A059]"
          >
            <option value="All">All Room Types</option>
            {ROOM_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 outline-none focus:border-[#C5A059]"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available Only</option>
            <option value="Maintenance">Maintenance Only</option>
          </select>
        </div>
      </div>

      {/* Room Grid */}
      {loading ? (
        <div className="p-16 text-center text-slate-400 font-medium text-sm flex items-center justify-center gap-2">
          <Loader2 size={20} className="animate-spin text-[#C5A059]" /> Loading room inventory…
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-sm">
          No rooms match your search or filters.{' '}
          <button
            onClick={handleOpenCreate}
            className="text-[#C5A059] font-bold underline ml-1 hover:text-slate-900"
          >
            Add a new room
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onEdit={handleOpenEdit}
              onDelete={setDeletingRoom}
              onToggleStatus={handleToggleAvailability}
            />
          ))}
        </div>
      )}

      {/* CREATE & EDIT MULTI-IMAGE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#C5A059] font-bold">
                  {editingRoomId ? 'Update Inventory' : 'Add New Entry'}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                  {editingRoomId ? `Edit ${form.name}` : 'Create New Room Unit'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {actionError && (
              <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-5 mt-6">
              {/* Name & Category */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Room Name / Number</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Executive Deluxe 104"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Category Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 font-medium bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  >
                    {ROOM_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pricing Tiers */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">24h Tariff (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.base_tariff}
                    onChange={(e) => setForm({ ...form, base_tariff: e.target.value })}
                    placeholder="1800"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">6h Transit (₹)</label>
                  <input
                    type="number"
                    value={form.price_6hr}
                    onChange={(e) => setForm({ ...form, price_6hr: e.target.value })}
                    placeholder="900"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">12h Transit (₹)</label>
                  <input
                    type="number"
                    value={form.price_12hr}
                    onChange={(e) => setForm({ ...form, price_12hr: e.target.value })}
                    placeholder="1300"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              {/* Capacity & Initial Availability */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Max Guest Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Operational Status</label>
                  <select
                    value={form.available ? 'true' : 'false'}
                    onChange={(e) => setForm({ ...form, available: e.target.value === 'true' })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 font-medium bg-slate-50/50 outline-none focus:border-[#C5A059]"
                  >
                    <option value="true">Available for Booking</option>
                    <option value="false">Under Maintenance / Blocked</option>
                  </select>
                </div>
              </div>

              {/* PHOTO GALLERY MANAGER (LOCAL UPLOAD + URL) */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <ImageIcon size={15} className="text-[#C5A059]" /> Room Photo Gallery ({form.images.length})
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">The first photo in the gallery is used as the primary cover image</p>
                  </div>

                  {/* Mode Switcher */}
                  <div className="flex gap-1 bg-slate-200/70 p-1 rounded-xl w-fit">
                    <button
                      type="button"
                      onClick={() => setUploadMode('local')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        uploadMode === 'local' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Upload size={12} /> Local Files
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadMode('url')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        uploadMode === 'url' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <LinkIcon size={12} /> Web URL
                    </button>
                  </div>
                </div>

                {/* Option A: Local File Upload Picker */}
                {uploadMode === 'local' ? (
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleLocalFileUpload}
                      multiple
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      className="hidden"
                      id="room-file-upload"
                      disabled={uploadingImages}
                    />
                    <label
                      htmlFor="room-file-upload"
                      className={`w-full py-6 px-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#C5A059] bg-white transition-all flex flex-col items-center justify-center cursor-pointer text-center group ${
                        uploadingImages ? 'opacity-60 pointer-events-none' : ''
                      }`}
                    >
                      {uploadingImages ? (
                        <div className="flex flex-col items-center gap-2 text-slate-600">
                          <Loader2 size={24} className="animate-spin text-[#C5A059]" />
                          <span className="text-xs font-bold">Uploading files to Supabase Storage…</span>
                        </div>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 group-hover:bg-[#C5A059]/15 group-hover:text-[#C5A059] flex items-center justify-center mb-2 transition-colors">
                            <Upload size={18} />
                          </div>
                          <span className="text-xs font-bold text-slate-800">
                            Click to select files from your computer
                          </span>
                          <span className="text-[11px] text-slate-400 mt-1">
                            PNG, JPG, WEBP up to 5MB each (Select multiple files at once)
                          </span>
                        </>
                      )}
                    </label>
                  </div>
                ) : (
                  /* Option B: Direct URL Input */
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddImageUrl();
                        }
                      }}
                      placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white outline-none focus:border-[#C5A059]"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors flex items-center gap-1.5 shrink-0"
                    >
                      <Plus size={14} /> Add URL
                    </button>
                  </div>
                )}

                {/* Attached Gallery Thumbnails Grid */}
                {form.images.length === 0 ? (
                  <div className="py-5 text-center text-xs text-slate-400 border border-slate-200 rounded-xl bg-white flex flex-col items-center justify-center gap-1">
                    <FileImage size={20} className="text-slate-300" />
                    <span>No photos attached yet.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {form.images.map((url, idx) => (
                      <div
                        key={idx}
                        className="group relative rounded-xl border border-slate-200 overflow-hidden bg-slate-900 h-28 flex flex-col justify-between"
                      >
                        <img
                          src={url}
                          alt={`Room photo ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Badges and Actions */}
                        <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between">
                          {idx === 0 ? (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[#C5A059] text-slate-950 shadow-sm">
                              Cover
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetCoverImage(idx)}
                              title="Set as Cover Photo"
                              className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white hover:bg-[#C5A059] hover:text-slate-950 transition-colors backdrop-blur-xs flex items-center gap-0.5"
                            >
                              <Star size={9} /> Make Cover
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="p-1 rounded-md bg-red-600/90 text-white hover:bg-red-700 transition-colors shadow-sm"
                            title="Remove Photo"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Comfortable air-conditioned king room with dedicated workstation and city views..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 outline-none focus:border-[#C5A059] resize-none"
                />
              </div>

              {/* Amenities Selection Checkboxes */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">Included Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 max-h-40 overflow-y-auto">
                  {PRESET_AMENITIES.map((item) => {
                    const isChecked = form.amenities.includes(item);
                    return (
                      <label
                        key={item}
                        className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                          isChecked ? 'bg-white border border-slate-300 text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleAmenity(item)}
                          className="rounded text-[#C5A059] focus:ring-0"
                        />
                        <span className="truncate">{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImages}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} className="text-[#C5A059]" />}
                  {editingRoomId ? 'Save Changes' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingRoom && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
              <Trash2 size={26} />
            </div>

            <h3 className="text-lg font-bold text-slate-900">Delete Room Entry?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-slate-900">"{deletingRoom.name}"</strong>? This will remove this unit and its photo gallery.
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingRoom(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
              >
                {isDeleting ? <Loader2 size={14} className="animate-spin" /> : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Subcomponent: Interactive Room Card with Mini Gallery Carousel
function RoomCard({ room, onEdit, onDelete, onToggleStatus }) {
  const imageList = useMemo(() => {
    if (Array.isArray(room.images) && room.images.length > 0) {
      return room.images;
    }
    if (room.image_url) {
      return [room.image_url];
    }
    return [];
  }, [room.images, room.image_url]);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const handleNextPhoto = (e) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev + 1) % imageList.length);
  };

  const handlePrevPhoto = (e) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev - 1 + imageList.length) % imageList.length);
  };

  return (
    <div
      className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden shadow-2xs flex flex-col justify-between ${
        room.available ? 'border-slate-200 hover:border-slate-300' : 'border-amber-200 bg-amber-50/20'
      }`}
    >
      <div>
        {/* Interactive Gallery Banner */}
        <div className="h-48 bg-slate-900 relative overflow-hidden group">
          {imageList.length > 0 ? (
            <>
              <img
                src={imageList[activePhotoIdx]}
                alt={`${room.name} photo ${activePhotoIdx + 1}`}
                className="w-full h-full object-cover transition-all duration-300"
              />

              {/* Carousel Arrows */}
              {imageList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight size={16} />
                  </button>

                  {/* Indicators */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-950/60 backdrop-blur-md px-2 py-0.5 rounded-full">
                    {imageList.map((_, i) => (
                      <span
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          activePhotoIdx === i ? 'bg-[#C5A059] w-3' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-1 bg-slate-900">
              <ImageIcon size={32} />
              <span className="text-[10px] font-mono">No Photos Uploaded</span>
            </div>
          )}

          {/* Type Badge & Photos Count */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-md border border-white/10">
              {room.type}
            </span>
            {imageList.length > 0 && (
              <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-slate-900/80 text-slate-200 backdrop-blur-md border border-white/10 flex items-center gap-1">
                <ImageIcon size={10} className="text-[#C5A059]" /> {imageList.length}
              </span>
            )}
          </div>

          {/* Operational Status Toggle */}
          <div className="absolute top-3 right-3">
            <button
              type="button"
              onClick={() => onToggleStatus(room)}
              title="Click to toggle availability"
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 backdrop-blur-md transition-transform active:scale-95 ${
                room.available
                  ? 'bg-emerald-500/90 text-white border border-emerald-400/30'
                  : 'bg-amber-500/90 text-white border border-amber-400/30'
              }`}
            >
              <Power size={11} /> {room.available ? 'Available' : 'Maintenance'}
            </button>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">{room.name}</h3>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                <span className="flex items-center gap-1 font-medium">
                  <Users size={13} className="text-[#C5A059]" /> Up to {room.capacity || 2} Guests
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-lg font-bold text-slate-900">
                ₹{Number(room.base_tariff).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-400 block font-medium">/ 24 Hours</span>
            </div>
          </div>

          {room.description && (
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {room.description}
            </p>
          )}

          {/* Hourly Rates Indicator */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Transit 6h: <strong>₹{room.price_6hr || '—'}</strong></span>
            <span>Transit 12h: <strong>₹{room.price_12hr || '—'}</strong></span>
          </div>

          {/* Amenities Tags */}
          {Array.isArray(room.amenities) && room.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {room.amenities.slice(0, 4).map((a, i) => (
                <span
                  key={i}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                >
                  {a}
                </span>
              ))}
              {room.amenities.length > 4 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 font-medium">
                  +{room.amenities.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onToggleStatus(room)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
            room.available
              ? 'border-amber-200 text-amber-800 hover:bg-amber-100/60 bg-amber-50'
              : 'border-emerald-200 text-emerald-800 hover:bg-emerald-100/60 bg-emerald-50'
          }`}
        >
          {room.available ? 'Block Room' : 'Set Available'}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(room)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition-colors"
            title="Edit Room & Photos"
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(room)}
            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Delete Room"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}