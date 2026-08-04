'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Fuel, Users, Gauge, ArrowRight, MapPin, ShieldCheck, Star, CarFront, Search, X, SlidersHorizontal, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Car } from '@/lib/type';

// Extended type interface to handle interior photos & total availability
interface CarWithInterior extends Car {
  interior_images?: string[]; // Array of interior photo URLs
  total_available?: number;   // Inventory count from Supabase
}

const CATEGORIES = ['All', 'Sedan', 'SUV', 'Luxury', 'Buses'];

export default function ShowroomPage() {
  const [cars, setCars] = useState<CarWithInterior[]>([]);
  const [selectedType, setSelectedType] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- INTERIOR GALLERY MODAL STATE ---
  const [selectedCarForInterior, setSelectedCarForInterior] = useState<CarWithInterior | null>(null);
  const [currentInteriorIndex, setCurrentInteriorIndex] = useState(0);

  useEffect(() => {
    async function fetchCars() {
      try {
        const { data, error } = await supabase.from('cars').select('*');
        if (error) throw error;
        setCars(data || []);
      } catch (err) {
        console.error('Error loading cars:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCars();
  }, []);

  const availableBrands = ['All', ...new Set(cars.map((car) => car.brand).filter(Boolean))];

  const filteredCars = cars.filter((car) => {
    const matchesTab = selectedType === 'All' || car.type?.toLowerCase() === selectedType.toLowerCase();
    const matchesBrand = selectedBrand === 'All' || car.brand?.toLowerCase() === selectedBrand.toLowerCase();
    const matchesSearch = 
      car.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.brand?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesTab && matchesBrand && matchesSearch;
  });

  // Modal navigation helpers
  const handleOpenInterior = (car: CarWithInterior) => {
    setSelectedCarForInterior(car);
    setCurrentInteriorIndex(0);
  };

  const handleCloseInterior = () => {
    setSelectedCarForInterior(null);
    setCurrentInteriorIndex(0);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* --- INLINE CSS FOR MARQUEE ANIMATION --- */}
      <style>{`
        @keyframes customMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-run {
          display: flex;
          width: max-content;
          animation: customMarquee 35s linear infinite;
        }
        .hero-mask {
          mask-image: linear-gradient(to right, transparent, black 20%, black 80%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 20%, black 80%, transparent);
        }
      `}</style>

      {/* Background glow effects */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[600px] w-[500px] rounded-full bg-violet-600/10 blur-[150px] animate-[pulse_8s_infinite_alternate]" />
        <div className="absolute top-1/3 -left-20 h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[130px] animate-[pulse_10s_infinite_alternate_2s]" />
      </div>

      {/* --- INTERIOR PHOTOS MODAL POPUP --- */}
      {selectedCarForInterior && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md transition-all duration-300">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
                  {selectedCarForInterior.brand}
                </p>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  {selectedCarForInterior.name} — Interior Showcase
                </h3>
              </div>
              <button 
                onClick={handleCloseInterior}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Gallery Viewport */}
            {(() => {
              const interiorPhotos = selectedCarForInterior.interior_images && selectedCarForInterior.interior_images.length > 0
                ? selectedCarForInterior.interior_images
                : [selectedCarForInterior.image_url];

              return (
                <div className="space-y-4">
                  <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/5 flex items-center justify-center">
                    <img 
                      src={interiorPhotos[currentInteriorIndex]} 
                      alt={`${selectedCarForInterior.name} interior preview ${currentInteriorIndex + 1}`}
                      className="w-full h-full object-cover transition-all duration-500"
                    />

                    {interiorPhotos.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentInteriorIndex((prev) => (prev === 0 ? interiorPhotos.length - 1 : prev - 1))}
                          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-950/70 border border-white/10 text-white hover:bg-violet-600 transition-colors backdrop-blur-sm"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          onClick={() => setCurrentInteriorIndex((prev) => (prev === interiorPhotos.length - 1 ? 0 : prev + 1))}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-950/70 border border-white/10 text-white hover:bg-violet-600 transition-colors backdrop-blur-sm"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </>
                    )}

                    <span className="absolute bottom-4 right-4 bg-slate-950/80 border border-white/10 px-3 py-1 rounded-full text-xs font-semibold text-slate-300 backdrop-blur-sm">
                      {currentInteriorIndex + 1} / {interiorPhotos.length}
                    </span>
                  </div>

                  {interiorPhotos.length > 1 && (
                    <div className="flex items-center gap-3 overflow-x-auto pb-2">
                      {interiorPhotos.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentInteriorIndex(idx)}
                          className={`relative h-20 w-28 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                            currentInteriorIndex === idx ? 'border-violet-500 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Modal Footer / Action */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">
                Rate: <strong className="text-white">GH₵ {selectedCarForInterior.price_per_day}/day</strong>
              </span>
              <Link
                href={`/cars/${selectedCarForInterior.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-violet-500 transition-colors"
              >
                Proceed to Booking
                <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        </div>
      )}

      {/* --- SLIDE-OUT FILTER SIDEBAR DRAWER (LEFT SIDE) --- */}
      <div className={`fixed inset-0 z-50 transition-all duration-500 ${isSidebarOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'}`}>
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className={`absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-500 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`} 
        />
        
        <div className={`absolute top-0 left-0 h-full w-80 sm:w-96 bg-slate-950/80 border-r border-white/10 backdrop-blur-2xl p-6 shadow-2xl flex flex-col justify-between transition-transform duration-500 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-violet-400" />
                <h3 className="text-lg font-bold text-white">Select Car Brand</h3>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1.5 max-h-[70vh] overflow-y-auto pr-1">
              {availableBrands.map((brand) => {
                const isBrandActive = selectedBrand === brand;
                const brandCount = brand === 'All' 
                  ? cars.length 
                  : cars.filter(c => c.brand?.toLowerCase() === brand.toLowerCase()).length;

                return (
                  <button
                    key={brand}
                    onClick={() => {
                      setSelectedBrand(brand);
                      setIsSidebarOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 border border-white/5 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
                    style={isBrandActive ? {
                      background: 'linear-gradient(to right, #7c3aed, #4f46e5)',
                      borderColor: 'transparent',
                      color: 'white'
                    } : {}}
                  >
                    <span className="capitalize">{brand}</span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-md ${isBrandActive ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-500'}`}>
                      {brandCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedBrand !== 'All' && (
            <button
              onClick={() => {
                setSelectedBrand('All');
                setIsSidebarOpen(false);
              }}
              className="w-full py-3 rounded-xl border border-dashed border-rose-500/30 text-rose-400 text-xs font-bold bg-rose-500/5 hover:bg-rose-500/10 transition-colors"
            >
              Clear Brand Filter ({selectedBrand})
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-12">
        
        {/* --- BRAND HEADER LAYER WITH INTERACTIVE POPUP BADGE --- */}
        <div className="flex items-center justify-between pb-6">
          <div className="relative flex flex-col items-start">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="flex items-center gap-2.5 group text-left cursor-pointer select-none relative z-10"
              title="Open Brand Directory"
            >
              <div className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-md shadow-violet-500/20 group-hover:rotate-6 transition-transform duration-300">
                <CarFront size={20} className="text-white" />
                <div className="absolute inset-0 rounded-xl border border-white/20" />
              </div>
              
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-wider text-white uppercase flex items-center gap-1">
                  LINKEDINN<span className="text-violet-500">.</span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-widest -mt-1">
                  Car Rentals
                </span>
              </div>
            </button>

            <div className="absolute top-12 left-0 animate-bounce pointer-events-none">
              <div 
                onClick={() => setIsSidebarOpen(true)}
                className="pointer-events-auto cursor-pointer relative flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/30 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-violet-300 shadow-lg shadow-violet-500/5 hover:border-violet-400/50 transition-colors duration-300 whitespace-nowrap"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-500"></span>
                </span>
                Click here to see car brands ⚡
              </div>
            </div>
          </div>
        </div>
        
        {/* --- HERO PANEL --- */}
        <div className="relative rounded-3xl border border-white/10 bg-slate-950/50 backdrop-blur-2xl overflow-hidden p-8 md:p-12 text-center space-y-6 shadow-2xl min-h-[445px] flex flex-col justify-center items-center">
          <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none z-0 opacity-[0.02]">
            <span className="text-[14rem] md:text-[22rem] font-black tracking-tighter text-white">
              LINKEDINN
            </span>
          </div>

          {!loading && cars.length > 0 && (
            <div className="absolute inset-0 w-full h-full opacity-[0.22] pointer-events-none z-0 flex items-center overflow-hidden hero-mask">
              <div className="animate-marquee-run">
                {[...cars, ...cars, ...cars, ...cars].map((car, idx) => (
                  <div 
                    key={`${car.id}-bg-slide-${idx}`} 
                    className="w-[calc(100vw-2rem)] md:w-[1100px] shrink-0 h-full flex items-center justify-center px-4 mix-blend-luminosity"
                  >
                    <img 
                      src={car.image_url} 
                      alt="" 
                      className="w-full h-full max-h-[380px] object-cover rounded-2xl border border-white/5 blur-[1px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="relative z-10 space-y-6 max-w-3xl mx-auto drop-shadow-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-white/10 px-4 py-1.5 text-xs font-semibold text-violet-300 backdrop-blur-md">
              <CarFront size={14} className="text-violet-400" /> Premium Fleet Management
            </div>
            
            <div className="space-y-3">
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                Drive Luxury. Experience Freedom.
              </h1>
              <p className="text-slate-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                Welcome to LINKEDINN Car Rentals. Unlock pristine performance vehicles tailored for executive comfort, weekend getaways, and reliable transport across Ghana.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto pt-2 text-xs text-slate-200">
              <div className="flex items-center justify-center gap-2 bg-slate-900/80 border border-white/10 backdrop-blur-md rounded-xl py-2.5 px-3">
                <ShieldCheck size={14} className="text-emerald-400" /> 100% Insured Fleet
              </div>
              <div className="flex items-center justify-center gap-2 bg-slate-900/80 border border-white/10 backdrop-blur-md rounded-xl py-2.5 px-3">
                <Star size={14} className="text-amber-400 fill-amber-400/20" /> 5-Star Service
              </div>
              <div className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 bg-slate-900/80 border border-white/10 backdrop-blur-md rounded-xl py-2.5 px-3">
                <Gauge size={14} className="text-violet-400" /> Unlimited Mileage
              </div>
            </div>

            <div className="pt-2">
              <a 
                href="https://www.google.com/maps/place/Linkedinn+Car+Rental+Service/@6.7071611,-1.5979944,150m/data=!3m1!1e3!4m6!3m5!1s0xfdb95a4fbc168b5:0xbdc328aa60fa1177!8m2!3d6.7073062!4d-1.5981187!16s%2Fg%2F11sbjjrzvt!5m1!1e4?entry=ttu&g_ep=EgoyMDI2MDcyOS4wIKXMDSoASAFQAw%3D%3D" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-950 hover:bg-violet-600 hover:text-white px-5 py-3 text-xs font-bold transition-all duration-300 shadow-lg group"
              >
                <MapPin size={16} className="text-rose-500 group-hover:text-white group-hover:animate-bounce transition-colors" />
                Find Our Garage on Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* --- CONTROLS BLOCK --- */}
        <div className="space-y-6 border-b border-white/5 pb-6 pt-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-col gap-1 w-full md:w-auto">
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Explore Fleet Catalog <span className="text-xs font-normal text-slate-500">({filteredCars.length} matches)</span>
              </h2>
              {selectedBrand !== 'All' && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  Active Brand Focus: <span className="text-violet-400 font-semibold uppercase">{selectedBrand}</span>
                  <button onClick={() => setSelectedBrand('All')} className="text-rose-400 hover:underline text-[11px] ml-1">
                    (Reset)
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              {/* SEARCH */}
              <div className="flex items-center gap-2 relative">
                <div className={`overflow-hidden transition-all duration-300 flex items-center ${isSearchActive ? 'w-64 opacity-100' : 'w-0 opacity-0'}`}>
                  <div className="relative w-full">
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search model or brand..."
                      className="w-full bg-white/5 text-slate-200 placeholder:text-slate-500 border border-white/10 rounded-xl pl-4 pr-8 py-2 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsSearchActive(!isSearchActive);
                    if (isSearchActive) setSearchQuery('');
                  }}
                  className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center ${
                    isSearchActive || searchQuery
                      ? 'bg-violet-600/20 text-violet-400 border-violet-500/40 shadow-lg'
                      : 'bg-white/5 text-slate-400 border-white/5 hover:text-white hover:bg-white/10'
                  }`}
                  title="Search Fleet"
                >
                  <Search size={18} />
                </button>
              </div>

              {/* CATEGORIES TYPE BUTTONS */}
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((category) => {
                  const isActive = selectedType === category;
                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedType(category)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 border ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-transparent shadow-lg scale-105'
                          : 'bg-white/5 text-slate-400 border-white/5 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Showroom Matrix Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="text-center py-24 text-slate-500 text-sm border border-dashed border-white/5 rounded-3xl bg-white/5">
            No vehicles match your active combination of brand, category, and search text filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map((car) => {
              // Extract availability (defaulting to 1 if not explicitly set in Supabase DB yet)
              const count = car.total_available ?? 1;

              return (
                <div 
                  key={car.id} 
                  className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md p-5 flex flex-col justify-between transition-all duration-300 hover:border-violet-500/30 hover:shadow-[0_0_30px_rgba(139,92,246,0.1)] group"
                >
                  <div>
                    <div className="relative rounded-2xl overflow-hidden mb-4 bg-slate-900 aspect-[16/10]">
                      <img 
                        src={car.image_url} 
                        alt={car.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-slate-950/70 border border-white/10 px-3 py-1 text-[11px] font-medium text-slate-300 backdrop-blur-sm">
                        {car.type}
                      </span>

                      {/* VIEW INTERIOR BUTTON OVERLAY */}
                      <button
                        onClick={() => handleOpenInterior(car)}
                        className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-white/10 px-3 py-1 text-[11px] font-semibold text-violet-300 hover:bg-violet-600 hover:text-white transition-all backdrop-blur-sm"
                      >
                        <Eye size={12} />
                        View Interior
                      </button>
                    </div>

                    {/* --- CODE #2: DYNAMIC REMAINING CARS BADGE --- */}
                    <div className="space-y-0.5 mb-4">
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider">{car.brand}</p>
                        
                        {count > 0 ? (
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {count} {count === 1 ? 'car' : 'cars'} left
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            Car Not Available
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-white tracking-tight">{car.name}</h3>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-3 px-1 rounded-xl bg-slate-950/40 border border-white/5 text-[11px] text-slate-400 mb-6">
                      <span className="flex items-center justify-center gap-1">
                        <Gauge size={12} className="text-slate-500" /> {car.transmission}
                      </span>
                      <span className="flex items-center justify-center gap-1 border-x border-white/5">
                        <Fuel size={12} className="text-slate-500" /> {car.fuel_type}
                      </span>
                      <span className="flex items-center justify-center gap-1">
                        <Users size={12} className="text-slate-500" /> {car.seats} Seats
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block tracking-wider">Rate</span>
                      <p className="text-lg font-extrabold text-white">
                        GH₵ {car.price_per_day}<span className="text-xs font-normal text-slate-400">/day</span>
                      </p>
                    </div>

                    {/* --- CODE #2: DYNAMIC BOOK BUTTON / DISABLED STATE --- */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenInterior(car)}
                        className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                        title="See interior photos"
                      >
                        <Eye size={16} />
                      </button>
                      
                      {count > 0 ? (
                        <Link 
                          href={`/cars/${car.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-950 px-4 py-2.5 text-xs font-bold transition-all duration-300 hover:bg-violet-500 hover:text-white hover:shadow-md hover:shadow-violet-500/20"
                        >
                          Book Now
                          <ArrowRight size={14} />
                        </Link>
                      ) : (
                        <button 
                          disabled
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 text-slate-500 px-4 py-2.5 text-xs font-bold cursor-not-allowed border border-white/5"
                        >
                          Unavailable
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}