import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DestinationGuide from '@/components/DestinationGuide';
import BookingModal from '@/components/BookingModal';
import TravelAssistanceModal from '@/components/TravelAssistanceModal';
import WhatsAppFab from '@/components/WhatsAppFab';
import { Car, Compass } from 'lucide-react';

export default function ErodeGuide() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [travelModalOpen, setTravelModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-sand/30 flex flex-col justify-between">
      {/* Header Navigation */}
      <Navbar
        onOpenBookingModal={() => setBookingOpen(true)}
        onBookClick={() => setBookingOpen(true)}
      />

      <main className="flex-1">
        {/* Header Hero */}
        <section className="pt-28 pb-14 bg-navy text-center text-white px-5 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl mx-auto space-y-3">
            <span className="text-gold text-xs font-bold uppercase tracking-widest bg-white/5 border border-gold/20 px-3.5 py-1 rounded-full inline-block">
              Travel, Temples & Heritage
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Erode City & Travel Guide
            </h1>
            <p className="text-white/70 text-sm max-w-xl mx-auto leading-relaxed">
              Explore holy river confluences at Bhavani Sangameshwarar, historic hill shrines of Chennimalai, and Asia's foremost textile wholesale markets.
            </p>
          </div>
        </section>

        {/* Travel Concierge Assistance Banner */}
        <section className="max-w-7xl mx-auto px-5 lg:px-8 -mt-6 relative z-20">
          <div className="bg-white rounded-3xl border border-sand/80 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-navy text-gold flex items-center justify-center shrink-0 shadow-sm">
                <Car size={24} />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-navy">
                  Local Travel & Concierge Assistance
                </h2>
                <p className="text-xs text-navy/60 mt-1 max-w-xl">
                  Need a reliable taxi, railway station pickup, or a customized temple tour itinerary? Submit your request and our concierge will arrange trusted local drivers.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setTravelModalOpen(true)}
                className="w-full md:w-auto px-6 py-3 rounded-xl bg-navy text-white text-xs font-bold hover:bg-[#C5A059] hover:text-navy transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
              >
                <Compass size={15} /> Request Cab / Tour
              </button>
            </div>
          </div>
        </section>

        {/* Attractions & Destination Grid */}
        <section className="py-12">
          <DestinationGuide onOpenTravelModal={() => setTravelModalOpen(true)} />
        </section>
      </main>

      <Footer />
      <WhatsAppFab />

      {/* Booking Checkout Modal */}
      {bookingOpen && <BookingModal onClose={() => setBookingOpen(false)} />}

      {/* Concierge Travel / Taxi Assistance Modal */}
      {travelModalOpen && <TravelAssistanceModal onClose={() => setTravelModalOpen(false)} />}
    </div>
  );
}