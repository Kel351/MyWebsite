'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle2, Home, Car } from 'lucide-react';

export const dynamic = 'force-dynamic';

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const ref = searchParams.get('ref');

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-20 w-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-500">
            <CheckCircle2 size={44} />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Booking Requested!</h1>
          <p className="text-slate-400 text-sm">
            Thank you for choosing us. We have received your booking details and will confirm shortly.
          </p>
          {ref && (
            <p className="text-xs text-slate-500 pt-2 font-mono">
              Reference: <span className="text-emerald-400">{ref}</span>
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-slate-800 flex gap-3">
          <button
            onClick={() => router.push('/')}
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <Home size={18} />
            Home
          </button>
          <button
            onClick={() => router.push('/')}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <Car size={18} />
            Browse Cars
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          <p className="text-slate-400">Loading booking details...</p>
        </div>
      }
    >
      <BookingSuccessContent />
    </Suspense>
  );
}