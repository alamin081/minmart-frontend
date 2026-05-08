'use client';

export default function LocationPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Select Your Location</h1>
      <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
        <span className="text-6xl mb-4 block">📍</span>
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Where should we deliver?</h2>
        <p className="text-gray-500 mb-6">Select your city to see available products and delivery options.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-lg mx-auto">
          {['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal'].map(city => (
            <button key={city}
              className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors font-medium">
              {city}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
