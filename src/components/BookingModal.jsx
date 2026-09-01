import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Check, Loader2, BedDouble, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLang } from '@/lib/LanguageContext';

const GST_RATE = 0.12;
const EXTRA_BED_FEE = 500;

export default function BookingModal({ room, query, onClose }) {
  const { t } = useLang();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);

  const baseTariff = room?.base_tariff || 2500;
  const mode = query?.mode || 'Nightly';
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const checkIn = query?.checkIn || todayStr;
  const checkOut = query?.checkOut || (mode === 'Nightly' ? tomorrowStr : todayStr);

  const nights = (mode === 'Nightly' && checkIn && checkOut)
    ? Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000))
    : 0;
  const hours = mode === '6-Hour Day-Use' ? 6 : mode === '12-Hour Day-Use' ? 12 : 0;

  const [form, setForm] = useState({
    guest_name: '', guest_phone: '', guest_email: '',
    num_guests: query?.guests || 2, extra_bed: false,
    company_name: '', gstin: '',
    payment_choice: 'Pay at Hotel',
  });

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const baseAmount = mode === 'Nightly' ? baseTariff * nights : baseTariff * (hours / 12);
  const extraBedAmt = form.extra_bed ? EXTRA_BED_FEE * (nights || 1) : 0;
  const gstAmt = Math.round((baseAmount + extraBedAmt) * GST_RATE);
  const total = Math.round(baseAmount + extraBedAmt + gstAmt);

  const phoneValid = /^[6-9]\d{9}$/.test(form.guest_phone.replace(/\s|-/g, ''));

  const submit = async () => {
    setSaving(true);
    try {
      const record = await base44.entities.Booking.create({
        guest_name: form.guest_name,
        guest_phone: '+91' + form.guest_phone.replace(/\s|-/g, ''),
        guest_email: form.guest_email,
        check_in: checkIn,
        check_out: checkOut,
        booking_mode: mode,
        room_type: room?.type || query?.roomType || 'Deluxe',
        room_id: room?.id,
        num_guests: form.num_guests,
        extra_bed: form.extra_bed,
        company_name: form.company_name,
        gstin: form.gstin,
        payment_choice: form.payment_choice,
        total_amount: total,
        status: 'Pending',
      });
      setDone(record);
    } catch (e) {
      alert('Could not save booking. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90svh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-sand/60 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="font-display text-lg font-bold text-navy">{t.booking.title}</h3>
            <div className="flex items-center gap-2 mt-1 text-xs text-navy/50">
              <BedDouble size={13} /> {room?.name} · {mode}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-sand/60 text-navy/60"><X size={20} /></button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="text-green-600" size={32} />
            </div>
            <h4 className="font-display text-xl font-bold text-navy">{t.booking.success}</h4>
            <p className="mt-2 text-navy/60 text-sm">{t.booking.successMsg}</p>
            <div className="mt-4 px-4 py-3 rounded-lg bg-sand/50 text-sm text-navy/80">
              Ref: <span className="font-mono font-semibold">{done.id?.slice(0, 8)}</span> · ₹{total.toLocaleString('en-IN')}
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-sand text-navy font-semibold text-sm hover:bg-sand/40 transition-colors">Close</button>
              <Link to={`/booking-confirmation?id=${done.id}`} className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navy/90 transition-colors">
                View Confirmation <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="p-6">
            {/* Steps indicator */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2].map(n => (
                <div key={n} className="flex items-center gap-2 flex-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= n ? 'bg-navy text-white' : 'bg-sand text-navy/40'}`}>{n}</div>
                  <span className={`text-xs font-medium ${step >= n ? 'text-navy' : 'text-navy/40'}`}>{n === 1 ? t.booking.step1 : t.booking.step2}</span>
                  {n === 1 && <div className={`flex-1 h-px ${step >= 2 ? 'bg-navy' : 'bg-sand'}`} />}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-navy/60">{t.booking.name}</label>
                  <input value={form.guest_name} onChange={e => update('guest_name', e.target.value)} className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
                </div>
                <div>
                  <label className="text-xs font-medium text-navy/60">{t.booking.phone}</label>
                  <div className="mt-1 flex">
                    <span className="px-3 flex items-center rounded-l-lg border border-r-0 border-sand bg-sand/40 text-navy/70 text-sm">+91</span>
                    <input value={form.guest_phone} onChange={e => update('guest_phone', e.target.value)} placeholder="9876543210" className="w-full px-3.5 py-2.5 rounded-r-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
                  </div>
                  {form.guest_phone && !phoneValid && <p className="mt-1 text-xs text-red-500">Enter a valid 10-digit Indian mobile number.</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-navy/60">{t.booking.email}</label>
                  <input value={form.guest_email} onChange={e => update('guest_email', e.target.value)} className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
                </div>
                <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                  <input type="checkbox" checked={form.extra_bed} onChange={e => update('extra_bed', e.target.checked)} className="w-4 h-4 accent-gold" />
                  <span className="text-sm text-navy/70">{t.booking.extraBed} (+₹{EXTRA_BED_FEE})</span>
                </label>

                <details className="pt-2">
                  <summary className="text-sm font-medium text-navy/70 cursor-pointer select-none">{t.booking.gst}</summary>
                  <div className="mt-2 space-y-2">
                    <input value={form.company_name} onChange={e => update('company_name', e.target.value)} placeholder={t.booking.company} className="w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
                    <input value={form.gstin} onChange={e => update('gstin', e.target.value)} placeholder={t.booking.gstin} className="w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
                  </div>
                </details>

                <button disabled={!form.guest_name || !phoneValid} onClick={() => setStep(2)} className="w-full mt-2 px-5 py-3 rounded-xl bg-navy text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-navy/90 transition-colors">
                  Continue
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                {/* Summary */}
                <div className="rounded-xl bg-sand/40 p-4 space-y-2 text-sm">
                  <div className="font-semibold text-navy mb-1">{t.booking.summary}</div>
                  <Row label={`${t.booking.room}: ${room?.name}`} value="" />
                  <Row label={mode === 'Nightly' ? `${nights} ${t.booking.nights}` : `${hours} ${t.booking.hours}`} value={`₹${Math.round(baseAmount).toLocaleString('en-IN')}`} />
                  {form.extra_bed && <Row label={t.booking.extraBedFee} value={`₹${extraBedAmt.toLocaleString('en-IN')}`} />}
                  <Row label={t.booking.gstAmt} value={`₹${gstAmt.toLocaleString('en-IN')}`} />
                  <div className="pt-2 border-t border-sand flex justify-between font-bold text-navy">
                    <span>{t.booking.total}</span><span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Payment choice */}
                <div className="space-y-2">
                  {[t.booking.payFull, t.booking.payToken, t.booking.payHotel].map((label, i) => {
                    const val = ['100% Online Advance', '20% Advance Token', 'Pay at Hotel'][i];
                    return (
                      <label key={val} className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${form.payment_choice === val ? 'border-gold bg-gold/10' : 'border-sand hover:border-gold/40'}`}>
                        <input type="radio" name="pay" checked={form.payment_choice === val} onChange={() => update('payment_choice', val)} className="accent-gold" />
                        <span className="text-sm text-navy font-medium">{label}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="px-5 py-3 rounded-xl border border-sand text-navy font-semibold text-sm hover:bg-sand/40 transition-colors">{t.booking.back}</button>
                  <button onClick={submit} disabled={saving} className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gold text-navy font-semibold text-sm disabled:opacity-60 hover:bg-gold/90 transition-colors">
                    {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : t.booking.confirm}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-navy/70">
      <span>{label}</span>
      {value && <span className="font-medium text-navy">{value}</span>}
    </div>
  );
}