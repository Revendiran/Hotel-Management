import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import RoomList from '@/components/RoomList';
import DestinationGuide from '@/components/DestinationGuide';
import Footer from '@/components/Footer';
import WhatsAppFab from '@/components/WhatsAppFab';
import BookingModal from '@/components/BookingModal';
import TravelAssistanceModal from '@/components/TravelAssistanceModal';

export default function Home() {
  const [booking, setBooking] = useState({ open: false, room: null, query: null });
  const [travelModalOpen, setTravelModalOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [location]);

  const openBooking = (room = null, query = null) => {
    setBooking({ open: true, room, query });
  };

  const closeBooking = () => {
    setBooking({ open: false, room: null, query: null });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* Dynamic Header */}
      <Navbar
        onOpenBookingModal={() => openBooking()}
        onBookClick={() => openBooking()}
      />

      {/* Hero Section */}
      <Hero
        onSearch={(query) => {
          document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' });
          openBooking(null, query);
        }}
      />

      {/* Room Inventory & Booking Section */}
      <section id="rooms" className="py-16 px-5 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C5A059]">
            Stay in Comfort
          </span>
          <h2 className="font-display text-3xl font-bold text-navy mt-1">
            Accommodations & Suites
          </h2>
          <p className="text-xs text-navy/60 mt-2">
            Air-conditioned comfort with 24-hour room service, high-speed Wi-Fi, and flexible transit tariffs.
          </p>
        </div>

        <RoomList
          onSelectRoom={(room) => openBooking(room, null)}
          onBook={(room) => openBooking(room, null)}
        />
      </section>

      {/* Destination & Concierge Travel Guide */}
      <section id="guide" className="py-12 bg-sand/20 scroll-mt-20">
        <DestinationGuide onOpenTravelModal={() => setTravelModalOpen(true)} />
      </section>

      {/* Footer & Floating WhatsApp */}
      <Footer />
      <WhatsAppFab />

      {/* Booking Checkout Modal */}
      {booking.open && (
        <BookingModal
          room={booking.room}
          query={booking.query}
          onClose={closeBooking}
        />
      )}

      {/* Concierge Travel / Taxi Assistance Modal */}
      {travelModalOpen && (
        <TravelAssistanceModal onClose={() => setTravelModalOpen(false)} />
      )}
    </div>
  );
}