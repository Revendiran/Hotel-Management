import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Clock, ShieldAlert, CreditCard, CheckCircle2, UserCheck } from 'lucide-react';

export default function HotelPolicies() {
  return (
    <div className="min-h-screen bg-sand/30">
      <Navbar />
      <section className="pt-28 pb-12 bg-navy text-center text-white px-5">
        <span className="text-gold text-xs font-bold uppercase tracking-widest">Transparency & Rules</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">Sangamam Residency Policies</h1>
        <p className="text-white/60 text-sm mt-2 max-w-xl mx-auto">Please review our check-in, cancellation, and guest guidelines for a pleasant stay in Erode.</p>
      </section>

      <section className="py-14 max-w-4xl mx-auto px-5 space-y-6">
        <PolicyCard icon={<Clock size={20} className="text-gold" />} title="Check-In & Check-Out Timings">
          <ul className="space-y-2 text-sm text-navy/70 list-disc list-inside">
            <li>Standard Check-In time is <strong>12:00 PM</strong> and Check-Out time is <strong>11:00 AM</strong>.</li>
            <li>Early check-in and late check-out are subject to availability and may incur nominal day-use charges.</li>
            <li>Day-use transit slots (6-Hour and 12-Hour) are strictly valid during pre-booked time windows.</li>
          </ul>
        </PolicyCard>

        <PolicyCard icon={<UserCheck size={20} className="text-gold" />} title="Mandatory Government ID Verification">
          <p className="text-sm text-navy/70 leading-relaxed">
            As per Government regulations, all guests above 18 years must present a valid physical Government-issued photo ID upon check-in (Aadhaar Card, Passport, Driving License, or Voter ID). PAN cards are not accepted as proof of address.
          </p>
        </PolicyCard>

        <PolicyCard icon={<CreditCard size={20} className="text-gold" />} title="Cancellation & Refund Terms">
          <ul className="space-y-2 text-sm text-navy/70 list-disc list-inside">
            <li>Free cancellation up to <strong>24 hours prior</strong> to standard check-in time.</li>
            <li>Cancellations within 24 hours of arrival will attract a one-night room tariff retention charge.</li>
            <li>Advance token deposits are non-refundable for same-day cancellations during festival peak seasons.</li>
          </ul>
        </PolicyCard>

        <PolicyCard icon={<ShieldAlert size={20} className="text-gold" />} title="House Rules & Guest Conduct">
          <ul className="space-y-2 text-sm text-navy/70 list-disc list-inside">
            <li>Sangamam Residency is a peaceful, family-friendly hotel. Quiet hours are observed between 10:00 PM and 06:00 AM.</li>
            <li>Smoking is strictly prohibited in all indoor rooms and hallways. Designated smoking zones are available outdoors.</li>
            <li>Visitors are permitted in the lobby area only and are not permitted in guest rooms after 09:00 PM.</li>
          </ul>
        </PolicyCard>
      </section>
      <Footer />
    </div>
  );
}

function PolicyCard({ icon, title, children }) {
  return (
    <div className="bg-white rounded-3xl border border-sand/70 p-6 lg:p-8 shadow-2xs">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gold/15 flex items-center justify-center">{icon}</div>
        <h3 className="font-display font-bold text-navy text-lg">{title}</h3>
      </div>
      {children}
    </div>
  );
}