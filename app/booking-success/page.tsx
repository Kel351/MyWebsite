'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('ref') || 'N/A';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        
        {/* Success Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-500/10">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {/* Success Text */}
        <div className="space-y-2">
          <h1 className="text-2xl font-black tracking-tight text-white">Booking Requested!</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Thank you for choosing us. We have received your booking details and will confirm shortly.
          </p>
        </div>

        {/* Reference Number Box */}
        <div className="py-2.5 px-4 rounded-xl bg-slate-950 border border-white/5 inline-block w-full">
          <p className="text-[11px] text-slate-500 uppercase font-medium tracking-wider">REFERENCE CODE</p>
          <p className="text-sm font-mono font-bold text-emerald-400">{reference}</p>
        </div>

        {/* Action Buttons with Direct Anchors */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <a
            href="/"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 border border-white/10 text-xs font-semibold text-white hover:bg-slate-700 transition-all cursor-pointer"
          >
            🏠 Home
          </a>

          <a
            href="/"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs hover:bg-emerald-300 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            🚘 Browse Cars
          </a>
        </div>

      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    }>
      <BookingSuccessContent />
    </Suspense>
  );
}