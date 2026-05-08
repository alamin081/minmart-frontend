export default function ContactPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Contact Us</h1>
      <div className="bg-white rounded-xl shadow-sm border p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">📧 Email</h3>
            <p className="text-gray-500">support@minmart.com</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">📞 Phone</h3>
            <p className="text-gray-500">+880 1XXX-XXXXXX</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">📍 Address</h3>
            <p className="text-gray-500">Dhaka, Bangladesh</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">🕐 Hours</h3>
            <p className="text-gray-500">24/7 Customer Support</p>
          </div>
        </div>
      </div>
    </div>
  );
}
