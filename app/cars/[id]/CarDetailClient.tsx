'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Fuel, Users, Gauge, MessageSquare, Sparkles, CheckCircle2, Copy, ArrowRight } from 'lucide-react';
import { getCarById } from '@/lib/db';
import type { Car } from '@/lib/type';

export default function CarDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);

  // Booking State
  const [step, setStep] = useState<1 | 2>(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalPrice, setTotalPrice] = useState(0);
  const [bookingId, setBookingId] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadCar() {
      const data = await getCarById(id);
      if (!data) {
        router.push('/'); 
      } else {
        setCar(data);
      }
      setLoading(false);
    }
    loadCar();
  }, [id, router]);

  // Calculate dynamic price
  useEffect(() => {
    if (startDate && endDate && car) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        setTotalPrice(diffDays * car.price_per_day);
      } else {
        setTotalPrice(car.price_per_day);
      }
    } else if (car) {
      setTotalPrice(car.price_per_day);
    }
  }, [startDate, endDate, car]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!car) return null;

  const generateBookingId = (carName: string, phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const last4 = cleanPhone.slice(-4).padStart(4, '0');
    
    const words = carName.trim().split(/[\s-_]+/);
    let initials = '';
    if (words.length === 1) {
      initials = words[0].slice(0, 2).toUpperCase();
    } else {
      initials = words.map(w => w[0]).join('').toUpperCase().slice(0, 3);
    }

    return `${initials}+${last4}`;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !startDate || !endDate) {
      alert("Please fill in all details to generate your booking.");
      return;
    }
    const uniqueId = generateBookingId(car.name, customerPhone);
    setBookingId(uniqueId);
    setStep(2);
  };

  const handleWhatsAppRedirect = () => {
    const formattedStart = startDate ? new Date(startDate).toLocaleDateString() : 'Not selected';
    const formattedEnd = endDate ? new Date(endDate).toLocaleDateString() : 'Not selected';
    
    const message = `Hello Apex Car Rentals! 🚗\n\n` +
      `I have initiated an online booking and made payment authorization.\n\n` +
      `📝 *Booking Details:*\n` +
      `• *Customer Name:* ${customerName}\n` +
      `• *Phone Number:* ${customerPhone}\n` +
      `• *Car:* ${car.brand} ${car.name}\n` +
      `• *Dates:* ${formattedStart} to ${formattedEnd}\n` +
      `• *Unique Code:* *${bookingId}*\n` +
      `• *Total Paid:* $${totalPrice.toFixed(2)}\n\n` +
      `I'm sending this as confirmation to secure my pickup code!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${car.whatsapp_number}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(bookingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[600px] w-[500px] rounded-full bg-violet-600/20 blur-[150px] animate-[pulse_8s_infinite_alternate]" />
        <div className="absolute top-1/2 left-10 h-[400px] w-[400px] rounded-full bg-indigo-600/10 blur-[130px] animate-[pulse_10s_infinite_alternate_2s]" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <div className="animate-[fadeInLeft_0.5s_ease-out_forwards]">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-8 group"
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            Back to Showroom
          </Link>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Vehicle Showcase */}
          <div className="lg:col-span-7 space-y-6 animate-[fadeInUp_0.6s_ease-out_forwards]">
            
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-slate-900 shadow-2xl group/image transition-all duration-500 hover:border-violet-500/30 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]">
              <img 
                src={car.image_url} 
                alt={car.name} 
                className="w-full h-[450px] object-cover transition-transform duration-700 ease-out group-hover/image:scale-105"
              />
              <span className="absolute left-6 top-6 rounded-full border border-violet-400/30 bg-violet-500/20 px-4 py-1.5 text-xs font-semibold text-violet-200 backdrop-blur-md shadow-[0_0_12px_rgba(139,92,246,0.3)]">
                {car.type}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-sm font-semibold text-violet-400 tracking-wider uppercase">{car.brand}</span>
              <h1 className="text-4xl font-extrabold text-white sm:text-5xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                {car.name}
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-4 p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
              <div className="text-center">
                <span className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Gauge size={14} className="text-emerald-400" /> Transmission
                </span>
                <span className="text-sm font-semibold text-white">{car.transmission}</span>
              </div>
              <div className="text-center border-x border-white/10">
                <span className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Fuel size={14} className="text-emerald-400" /> Fuel Type
                </span>
                <span className="text-sm font-semibold text-white">{car.fuel_type}</span>
              </div>
              <div className="text-center">
                <span className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Users size={14} className="text-emerald-400" /> Seating
                </span>
                <span className="text-sm font-semibold text-white">{car.seats} Seats</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Booking Card */}
          <div className="lg:col-span-5 animate-[fadeInRight_0.6s_ease-out_100ms_forwards] opacity-0">
            <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-black/40 transition-all duration-300 hover:border-violet-500/20">
              
              {step === 1 ? (
                <form onSubmit={handleProceedToPayment} className="space-y-5">
                  <div className="flex justify-between items-end pb-4 border-b border-white/10">
                    <div>
                      <p className="text-xs text-slate-400 uppercase tracking-wider">Price per day</p>
                      <span className="text-3xl font-extrabold text-white">${car.price_per_day}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                      Step 1 of 2
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Your Full Name</label>
                      <input 
                        type="text" 
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Phone Number</label>
                      <input 
                        type="tel" 
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="e.g. 0541234567"
                        className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Pickup Date</label>
                        <input 
                          type="date" 
                          required
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-3 py-3 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all [color-scheme:dark]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Return Date</label>
                        <input 
                          type="date" 
                          required
                          value={endDate}
                          min={startDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-3 py-3 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all [color-scheme:dark]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="flex justify-between items-center text-sm mb-4">
                      <span className="text-slate-400">Total Estimation</span>
                      <span className="text-xl font-bold text-white">${totalPrice.toFixed(2)}</span>
                    </div>

                    <button 
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 text-sm font-semibold text-white transition-all duration-300 hover:shadow-lg hover:shadow-violet-600/40 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      Proceed to Payment
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6 animate-[fadeInUp_0.4s_ease-out_forwards]">
                  <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-emerald-400" />
                      <span className="text-sm font-semibold text-emerald-400">Order Initiated</span>
                    </div>
                    <button 
                      onClick={() => setStep(1)} 
                      className="text-xs text-slate-400 hover:text-white underline transition-colors"
                    >
                      Edit Info
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 space-y-3">
                    <h4 className="text-sm font-bold text-violet-300 flex items-center gap-1.5">
                      <Sparkles size={14} /> Send Payment
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Please transfer the amount below to complete your secure reservation:
                    </p>
                    <div className="bg-slate-950/80 p-3 rounded-xl border border-white/5 space-y-1 text-xs">
                      <p className="text-slate-400">💳 MTN Mobile Money / Bank Transfer</p>
                      <p className="text-white font-semibold">Account Number: 024XXXXXXX</p>
                      <p className="text-white font-semibold">Account Holder: Apex Rentals Ltd.</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Unique Reference Code</span>
                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/50 p-4">
                      <span className="font-mono text-xl font-extrabold tracking-wider text-transparent bg-gradient-to-r from-violet-400 to-emerald-400 bg-clip-text">
                        {bookingId}
                      </span>
                      <button 
                        onClick={handleCopyCode}
                        className="flex items-center gap-1 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:text-white transition-colors"
                      >
                        {copied ? 'Copied!' : (
                          <>
                            <Copy size={12} />
                            Copy Reference
                          </>
                        )}
                      </button>
                    </div>
                    <span className="block text-[11px] text-slate-500 leading-tight">
                      *Please paste this code <strong>{bookingId}</strong> in your payment reference/reason field to bind your payment directly to the {car.name}!
                    </span>
                  </div>

                  <div className="rounded-xl bg-white/5 p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Client Name:</span>
                      <span className="text-white font-medium">{customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Phone Code Bind:</span>
                      <span className="text-white font-mono">{customerPhone}</span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                      <span className="text-slate-300">Total Paid:</span>
                      <span className="text-emerald-400">${totalPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  <button 
                    onClick={handleWhatsAppRedirect}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 text-sm font-semibold text-white transition-all duration-300 hover:shadow-lg hover:shadow-violet-600/40 hover:-translate-y-1 active:translate-y-0"
                  >
                    <MessageSquare size={18} className="animate-bounce" />
                    Confirm Payment on WhatsApp
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </main>
  );
}