import React, { useState } from 'react';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Car, X, Loader2, CheckCircle2, Send, AlertCircle } from 'lucide-react';

export default function TravelAssistanceModal({ onClose, defaultDestination = '' }) {
  const { user, profile } = useAuth();
  const [formData, setFormData] = useState({
    guest_name: profile?.full_name || user?.user_metadata?.full_name || '',
    guest_phone: profile?.phone || '',
    service_type: defaultDestination ? `Taxi to ${defaultDestination}` : 'Taxi / Cab Booking',
    travel_date: '',
    passengers: '1-2',
    notes: defaultDestination ? `Destination: ${defaultDestination}` : '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError('');

    if (!formData.guest_name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!formData.guest_phone.trim()) {
      setError('Please provide a contact phone number.');
      return;
    }

    setSubmitting(true);

    const formattedMessage = `[${formData.service_type}] Travel Date: ${formData.travel_date || 'Immediate'} | Passengers: ${formData.passengers} | Requirements: ${formData.notes || 'None specified'}`;

    try {
      const { error: insertError } = await supabase.from('inquiries').insert([
        {
          guest_name: formData.guest_name.trim(),
          guest_phone: formData.guest_phone.trim(),
          type: 'Taxi Request',
          message: formattedMessage,
          status: 'Open',
        },
      ]);

      if (insertError) throw insertError;
      setSubmitted(true);
    } catch (err) {
      console.error('TravelAssistanceModal insert error:', err);
      setError(err.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const directWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Sangamam Residency Concierge, my name is ${formData.guest_name || 'a guest'}. I would like assistance with ${formData.service_type} for ${formData.travel_date || 'today'}.`
    );
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl border border-sand/80 shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-150 relative">
        <div className="flex items-center justify-between pb-4 border-b border-sand/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-navy text-gold flex items-center justify-center">
              <Car size={20} />
            </div>
            <div>
              <h2 className="font-display font-bold text-navy text-lg leading-tight">Travel & Taxi Assistance</h2>
              <span className="text-[11px] text-navy/50 font-medium">Sangamam Concierge Desk</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-navy/40 hover:text-navy hover:bg-sand/30 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 size={30} />
            </div>
            <div>
              <h3 className="font-display font-bold text-navy text-xl">Request Submitted</h3>
              <p className="text-xs text-navy/60 mt-1 max-w-sm mx-auto leading-relaxed">
                Our front desk concierge has received your travel request and will call you at{' '}
                <strong className="text-navy">{formData.guest_phone}</strong> to confirm your vehicle.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={directWhatsApp}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send size={13} /> Chat on WhatsApp
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-navy text-white font-bold text-xs hover:bg-navy/90 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-5">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-navy/70 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.guest_name}
                  onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-navy/70 block mb-1">Contact Number</label>
                <input
                  type="tel"
                  required
                  value={formData.guest_phone}
                  onChange={(e) => setFormData({ ...formData, guest_phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-navy/70 block mb-1">Assistance Type</label>
                <select
                  value={formData.service_type}
                  onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand text-xs font-medium text-navy outline-none focus:border-gold bg-white"
                >
                  <option value="Taxi / Cab Booking">Taxi / Cab Booking</option>
                  <option value="Station / Airport Transfer">Station / Airport Transfer</option>
                  <option value="Bhavani Sangameshwarar Tour">Bhavani Sangameshwarar Tour</option>
                  <option value="Chennimalai Hill Tour">Chennimalai Hill Tour</option>
                  <option value="Textile Wholesale Market Tour">Textile Wholesale Market Tour</option>
                  <option value="Custom Itinerary">Custom Itinerary</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-navy/70 block mb-1">Travel Date & Time</label>
                <input
                  type="text"
                  placeholder="e.g. Tomorrow 9:00 AM"
                  value={formData.travel_date}
                  onChange={(e) => setFormData({ ...formData, travel_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-navy/70 block mb-1">Destination & Special Notes</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Pickup address, destination, vehicle preference (Sedan/SUV), or tour details..."
                className="w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold resize-none"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-sand/60">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-sand text-xs font-semibold text-navy/60 hover:bg-sand/30"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy/90 transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} className="text-gold" />}
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}