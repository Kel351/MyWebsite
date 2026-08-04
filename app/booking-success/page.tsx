'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle2, Home, Car } from 'lucide-react';

export default function BookingSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const ref = searchParams.get('ref');

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-white/10 rounded-3xl p-8 text-center space-y-6">
        <div className="h-20 w-20 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 size={44} />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
          <p className="text-sm text-slate-400">
            Thank you for your reservation. Your payment was processed successfully.
          </p>
        </div>

        {ref && (
          <div className="bg-slate-950 border border-white/5 rounded-2xl p-4 text-xs font-mono text-violet-300">
            Reference: <span className="text-white font-bold">{ref}</span>
          </div>
        )}

        <button
          onClick={() => router.push('/')}
          className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home size={18} /> Return to Showroom
        </button>
      </div>
    </div>
  );
}