'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Script from 'next/script';
import { supabase } from '@/lib/supabase';
import type { Car } from '@/lib/type';
import { ShieldCheck, Calendar, ArrowLeft, Phone, Mail, User, CreditCard } from 'lucide-react';

declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: any) => {
        openIframe: () => void;
      };
    };
  }
}

interface CarWithInventory extends Car {
  total_available?: number;
}

export default function CarBookingPage() {
  const params = useParams();
  const router = useRouter();
  const carId = params.id as string;

  const [car, setCar] = useState<CarWithInventory | null>(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [rentalDays, setRentalDays] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    async function fetchCar() {
      try {
        const { data, error } = await supabase.from('cars').select('*').eq('id', carId).single();
        if (error) throw error;
        setCar(data);
      } catch (err) {
        console.error('Error fetching car:', err);
      } finally {
        setLoading(false);
      }
    }
    if (carId) fetchCar();
  }, [carId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex justify-center items-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-4">
        <p>Vehicle not found.</p>
        <button onClick={() => router.push('/')} className="text-violet-400 underline text-sm cursor-pointer">
          Return to Showroom
        </button>
      </div>
    );
  }

  const totalAmount = car.price_per_day * rentalDays;
  const cleanPhone = phone.replace(/\D/g, '');
  const isPhoneValid = cleanPhone.length === 10;

  const isFormValid = 
    fullName.trim().length > 0 && 
    email.trim().length > 0 && 
    email.includes('@') && 
    isPhoneValid;

  const handlePaystackPayment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid || !car) return;

    if (typeof window === 'undefined' || !window.PaystackPop) {
      alert('Paystack SDK failed to load. Please refresh the page.');
      return;
    }

    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      alert('Paystack Public Key is missing in your .env.local file!');
      return;
    }

    setIsProcessing(true);

    try {
      const transactionRef = `LINKEDIN_${Math.floor(Math.random() * 1000000000 + 1)}`;
      const carTitle = `${car.brand} ${car.name}`;

      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: email.trim(),
        amount: Math.round(totalAmount * 100),
        currency: 'GHS',
        ref: transactionRef,
        metadata: {
          custom_fields: [
            { display_name: 'Customer Name', variable_name: 'customer_name', value: fullName },
            { display_name: 'Customer Phone', variable_name: 'customer_phone', value: cleanPhone },
            { display_name: 'Car Booked', variable_name: 'car_name', value: carTitle },
            { display_name: 'Rental Duration', variable_name: 'rental_days', value: `${rentalDays} Day(s)` }
          ]
        },
        callback: function (response: { reference: string }) {
          setIsProcessing(false);

          // 1. Decrement Inventory in Supabase using standard promises (.then)
          const currentCount = car.total_available ?? 1;
          const newCount = Math.max(0, currentCount - 1);

          supabase
            .from('cars')
            .update({ total_available: newCount })
            .eq('id', car.id)
            .select()
            .then(({ data, error }) => {
              if (error) {
                console.error('❌ Supabase Inventory Update Failed:', error.message);
              } else {
                console.log('✅ Inventory updated successfully:', data);
              }
            });

          // 2. Trigger SMS Notification
          fetch('/api/send-sms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customerPhone: cleanPhone,
              customerName: fullName,
              carName: carTitle,
              reference: response.reference,
            }),
          }).catch((err) => console.error('SMS trigger error:', err));

          // 3. Redirect to Success Page
          router.push(`/booking-success?ref=${response.reference}`);
        },
        onClose: function () {
          setIsProcessing(false);
        }
      });

      handler.openIframe();
    } catch (err) {
      console.error('Paystack error:', err);
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />

      <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          <button 
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} /> Back to Vehicles
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Left Column: Car Details */}
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-6">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-950 border border-white/5">
                <img src={car.image_url} alt={car.name} className="w-full h-full object-cover" />
              </div>
              
              <div>
                <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider">{car.brand}</p>
                <h1 className="text-2xl font-bold text-white">{car.name}</h1>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Daily Rate:</span>
                  <strong className="text-white">GH₵ {car.price_per_day}</strong>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Calendar size={14} /> Rental Duration:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRentalDays(Math.max(1, rentalDays - 1))}
                      className="h-7 w-7 rounded-lg bg-white/10 text-white font-bold flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-bold text-white w-6 text-center">{rentalDays} d</span>
                    <button
                      type="button"
                      onClick={() => setRentalDays(rentalDays + 1)}
                      className="h-7 w-7 rounded-lg bg-white/10 text-white font-bold flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-white/10 text-lg font-bold">
                  <span className="text-white">Total Amount:</span>
                  <span className="text-violet-400">GH₵ {totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Customer Form wrapped in <form> tag */}
            <form 
              id="paymentForm"
              onSubmit={handlePaystackPayment} 
              className="bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-6 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <User size={20} className="text-violet-400" /> Customer Information
                </h2>
                <p className="text-xs text-slate-400">Please provide your contact details to proceed with instant reservation.</p>

                <div className="space-y-4 pt-2">
                  {/* Name Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Full Name *</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="text"
                        required
                        placeholder="Kofi Mensah"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Email Address *</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="email"
                        required
                        placeholder="kofi@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-semibold text-slate-300">Telephone / MoMo Number *</label>
                      <span className={`text-[10px] font-mono transition-colors ${isPhoneValid ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                        {cleanPhone.length}/10 digits
                      </span>
                    </div>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="tel"
                        required
                        maxLength={14}
                        placeholder="0241234567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={`w-full bg-slate-950 border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                          phone.length > 0 && !isPhoneValid 
                            ? 'border-amber-500/50 focus:border-amber-500' 
                            : 'border-white/10 focus:border-violet-500'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="space-y-3 pt-6 border-t border-white/10">
                <button
                  type="submit"
                  disabled={!isFormValid || isProcessing}
                  className={`w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    isFormValid && !isProcessing
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-violet-500/25 cursor-pointer'
                      : 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed'
                  }`}
                >
                  <CreditCard size={18} />
                  {isProcessing ? 'Initializing Payment...' : `Pay GH₵ ${totalAmount} Now`}
                </button>

                {!isFormValid && (
                  <p className="text-[11px] text-amber-400 text-center">
                    {!fullName.trim() || !email.trim() || !email.includes('@')
                      ? 'Please enter your name and a valid email address.'
                      : !isPhoneValid
                      ? 'Please enter a valid 10-digit phone number.'
                      : ''}
                  </p>
                )}

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 pt-1">
                  <ShieldCheck size={14} className="text-emerald-400" />
                  Secured by Paystack (MoMo, Visa, Mastercard)
                </div>
              </div>

            </form>

          </div>

        </div>
      </div>
    </>
  );
}