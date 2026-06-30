'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSetManualLocation } from '@/hooks/useLocation';
import LocationModal from '@/components/location/LocationModal';

// ─── City coordinates ─────────────────────────────────────────
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  Dhaka:      { lat: 23.8103, lng: 90.4125 },
  Chittagong: { lat: 22.3569, lng: 91.7832 },
  Sylhet:     { lat: 24.8949, lng: 91.8687 },
  Rajshahi:   { lat: 24.3636, lng: 88.6241 },
  Khulna:     { lat: 22.8456, lng: 89.5403 },
  Barishal:   { lat: 22.7010, lng: 90.3535 },
};

const CITY_EMOJIS: Record<string, string> = {
  Dhaka: '🏙️',
  Chittagong: '⚓',
  Sylhet: '🌿',
  Rajshahi: '🍇',
  Khulna: '🌊',
  Barishal: '🚢',
};

export default function LocationPage() {
  const router = useRouter();
  const { setManualLocation, isLoading } = useSetManualLocation();
  const [loadingCity, setLoadingCity] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCitySelect = async (city: string) => {
    const coords = CITY_COORDINATES[city];
    if (!coords) return;

    setLoadingCity(city);
    setError(null);
    try {
      await setManualLocation(coords.lat, coords.lng);
      router.push('/');
    } catch {
      setError(`Could not set location for ${city}. Please try again.`);
    } finally {
      setLoadingCity(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-6">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ── */}
        <div className="text-center mb-10 pt-8">
          <span className="text-6xl mb-4 block">📍</span>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Select Your Location</h1>
          <p className="text-gray-500">Choose your city or use the map to pinpoint your address.</p>
        </div>

        {/* ── Use Map Button ── */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            🗺️ Pick Location on Map
          </button>
        </div>

        {/* ── Divider ── */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-sm text-gray-400 font-medium">or select your city</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-center">
            ⚠️ {error}
          </div>
        )}

        {/* ── City Grid ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-xl font-semibold text-gray-700 mb-6 text-center">
            Where should we deliver?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-lg mx-auto">
            {Object.keys(CITY_COORDINATES).map((city) => (
              <button
                key={city}
                onClick={() => handleCitySelect(city)}
                disabled={isLoading || loadingCity !== null}
                className="group flex flex-col items-center gap-2 px-4 py-5 border-2 border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 hover:shadow-md transition-all font-medium text-gray-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingCity === city ? (
                  <svg className="animate-spin h-6 w-6 text-blue-500" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <span className="text-3xl group-hover:scale-110 transition-transform">
                    {CITY_EMOJIS[city]}
                  </span>
                )}
                <span className="text-sm font-semibold">{city}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Footer note ── */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Currently serving Dhaka. More cities coming soon! 🚀
        </p>
      </div>

      {/* ── Map Modal ── */}
      <LocationModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          router.push('/');
        }}
      />
    </div>
  );
}
