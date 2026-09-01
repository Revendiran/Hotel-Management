import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import RoomList from '@/components/RoomList';
import DestinationGuide from '@/components/DestinationGuide';
import Footer from '@/components/Footer';
import WhatsAppFab from '@/components/WhatsAppFab';
import BookingModal from '@/components/BookingModal';

export default function Home() {
  const [booking, setBooking] = useState({ open: false, room: null, query: null });

  const openBooking = (room = null, query = null) => setBooking({ open: true, room, query });
  const closeBooking = () => setBooking({ open: false, room: null, query: null });

  return (
    <div className="min-h-screen bg-white">
      <Navbar onBookClick={() => openBooking()} />
      <Hero onSearch={(query) => {
        // scroll to rooms and prefill
        document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' });
        openBooking(null, query);
      }} />
      <RoomList onBook={(room) => openBooking(room, null)} searchQuery={null} />
      <DestinationGuide />
      <Footer />
      <WhatsAppFab />
      {booking.open && (
        <BookingModal
          room={booking.room}
          query={booking.query}
          onClose={closeBooking}
        />
      )}
    </div>
  );
}