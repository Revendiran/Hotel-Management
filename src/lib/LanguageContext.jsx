import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    nav: { rooms: "Rooms", guide: "Erode Guide", booking: "Booking", contact: "Contact" },
    hero: {
      tagline: "Premium Lodging in the Heart of Erode",
      title: "Your refined stay for business, pilgrimage & transit",
      subtitle: "Steps from Erode Junction. Crafted for textile & turmeric traders, temple pilgrims, and the modern traveler.",
      checkIn: "Check-in",
      checkOut: "Check-out",
      roomType: "Room Type",
      guests: "Guests",
      mode: "Booking Mode",
      nightly: "Nightly Stay",
      day6: "6-Hour Day-Use",
      day12: "12-Hour Day-Use",
      search: "Check Availability",
      bookWhatsapp: "Book via WhatsApp"
    },
    rooms: {
      title: "Rooms & Suites",
      subtitle: "Three distinct categories — each with high-speed Wi-Fi, 24/7 power backup, and pure-veg dining.",
      perNight: "/ night",
      capacity: "Guests",
      size: "sqft",
      amenities: "Amenities",
      bookNow: "Book Now",
      viewDetails: "View Details"
    },
    guide: {
      title: "Erode Destination Guide",
      subtitle: "Everything that matters — textile hubs, temples, and transit — within easy reach.",
      transit: "Transit",
      textile: "Textile Hubs",
      pilgrimage: "Pilgrimage",
      heritage: "Heritage",
      away: "away",
      taxiTitle: "Local Travel Assistance",
      taxiSubtitle: "Need a taxi or local itinerary? Send us a request and we'll arrange it.",
      taxiName: "Your name",
      taxiPhone: "Mobile number",
      taxiMsg: "Where would you like to go?",
      taxiSend: "Request Taxi"
    },
    booking: {
      title: "Complete Your Booking",
      step1: "Guest Details",
      step2: "Payment",
      name: "Full Name",
      phone: "Mobile Number (+91)",
      email: "Email (optional)",
      extraBed: "Add extra bed",
      gst: "GST / Corporate Billing",
      company: "Company Name",
      gstin: "GSTIN",
      payFull: "100% Online Advance",
      payToken: "20% Advance Token",
      payHotel: "Pay at Hotel",
      summary: "Booking Summary",
      room: "Room",
      nights: "nights",
      hours: "hours",
      base: "Base Tariff",
      gstAmt: "GST (12%)",
      extraBedFee: "Extra Bed",
      total: "Total",
      confirm: "Confirm Booking",
      back: "Back",
      success: "Booking Confirmed!",
      successMsg: "We've received your request. Our front desk will confirm shortly via WhatsApp."
    },
    footer: {
      name: "Sangamam Residency",
      addr: "Near Erode Junction, Erode, Tamil Nadu 638001",
      hours: "Front Desk: Open 24/7",
      rights: "All rights reserved."
    }
  },
  ta: {
    nav: { rooms: "அறைகள்", guide: "ஈரோடு வழிகாட்டி", booking: "பதிவு", contact: "தொடர்பு" },
    hero: {
      tagline: "ஈரோடு மையத்தில் உயர்தர தங்கும் வசதி",
      title: "வணிகம், புனித யாத்திரை மற்றும் பயணங்களுக்கான சிறப்பு தங்கை",
      subtitle: "ஈரோடு சந்திப்பு அருகே. துணி & மஞ்சள் வணிகர்கள், கோயில் பக்தர்கள் மற்றும் பயணிகளுக்காக வடிவமைக்கப்பட்டது.",
      checkIn: "வருகை",
      checkOut: "புறப்போக்கு",
      roomType: "அறை வகை",
      guests: "விருந்தினர்",
      mode: "பதிவு முறை",
      nightly: "இரவு தங்கை",
      day6: "6 மணி நேரம்",
      day12: "12 மணி நேரம்",
      search: "கிடைப்பு சரிபார்",
      bookWhatsapp: "WhatsApp மூலம் பதிவு"
    },
    rooms: {
      title: "அறைகள் & சூட்ஸ்",
      subtitle: "மூன்று தனித்துவமான வகைகள் — ஒவ்வொன்றும் விரைவான Wi-Fi, 24/7 மின் காப்பு மற்றும் சைவ உணவகத்துடன்.",
      perNight: "/ இரவு",
      capacity: "விருந்தினர்",
      size: "சதுர அடி",
      amenities: "வசதிகள்",
      bookNow: "பதிவு செய்",
      viewDetails: "விவரங்கள்"
    },
    guide: {
      title: "ஈரோடு சுற்றுலா வழிகாட்டி",
      subtitle: "துணி மையங்கள், கோயில்கள் மற்றும் பயண வசதிகள் — எல்லாம் அருகில்.",
      transit: "பயணம்",
      textile: "துணி மையங்கள்",
      pilgrimage: "புனித தலங்கள்",
      heritage: "பாரம்பரியம்",
      away: "தொலைவு",
      taxiTitle: "உள்ளூர் பயண உதவி",
      taxiSubtitle: "டாக்ஸி அல்லது உள்ளூர் சுற்றுலா தேவையா? கோரிக்கை அனுப்புங்கள்.",
      taxiName: "உங்கள் பெயர்",
      taxiPhone: "மொபைல் எண்",
      taxiMsg: "எங்கு செல்ல விரும்புகிறீர்கள்?",
      taxiSend: "டாக்ஸி கோரு"
    },
    booking: {
      title: "உங்கள் பதிவை முடிக்கவும்",
      step1: "விருந்தினர் விவரம்",
      step2: "கட்டணம்",
      name: "முழு பெயர்",
      phone: "மொபைல் எண் (+91)",
      email: "மின்னஞ்சல் (விரும்பினால்)",
      extraBed: "கூடுதல் படுக்கை",
      gst: "GST / நிறுவன பில்",
      company: "நிறுவன பெயர்",
      gstin: "GSTIN",
      payFull: "100% முன்பணம்",
      payToken: "20% முன்பணம்",
      payHotel: "விடுதியில் செலுத்து",
      summary: "பதிவு சுருக்கம்",
      room: "அறை",
      nights: "இரவுகள்",
      hours: "மணி நேரம்",
      base: "அடிப்படை கட்டணம்",
      gstAmt: "GST (12%)",
      extraBedFee: "கூடுதல் படுக்கை",
      total: "மொத்தம்",
      confirm: "பதிவை உறுதிப்படுத்து",
      back: "திரும்பு",
      success: "பதிவு உறுதி!",
      successMsg: "உங்கள் கோரிக்கை பெறப்பட்டது. எங்கள் முன்பதிவு அலுவலர் WhatsApp மூலம் உறுதிப்படுத்துவார்."
    },
    footer: {
      name: "சங்கமம் ரெசிடென்சி",
      addr: "ஈரோடு சந்திப்பு அருகே, ஈரோடு, தமிழ்நாடு 638001",
      hours: "முன்பதிவு அலுவலகம்: 24/7 திறந்திருக்கும்",
      rights: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை."
    }
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const value = { lang, setLang, t: translations[lang] };
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}