import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';

export default function PageNotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-sand/30 flex items-center justify-center px-5 py-12">
      <div className="max-w-md w-full text-center bg-white p-8 rounded-3xl border border-sand/70 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-navy/10 flex items-center justify-center mx-auto mb-5 text-navy">
          <Compass size={36} className="text-gold" />
        </div>
        
        <h1 className="font-display text-4xl font-extrabold text-navy">404</h1>
        <h2 className="mt-2 font-display text-xl font-bold text-navy">Page Not Found</h2>
        <p className="mt-2 text-sm text-navy/60">
          The page you are looking for might have been moved, deleted, or does not exist.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand text-navy text-sm font-semibold hover:bg-sand/40 transition-colors"
          >
            <ArrowLeft size={16} /> Go Back
          </button>
          
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy/90 transition-colors shadow-sm"
          >
            <Home size={16} /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}