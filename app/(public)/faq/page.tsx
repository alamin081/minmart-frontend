export default function FaqPage() {
  const faqs = [
    { q: 'How do I place an order?', a: 'Browse products, add to cart, and proceed to checkout.' },
    { q: 'What payment methods do you accept?', a: 'We accept bKash, Nagad, credit/debit cards via SSLCommerz.' },
    { q: 'How long does delivery take?', a: 'Delivery typically takes 30-60 minutes within city limits.' },
    { q: 'Can I cancel my order?', a: 'Yes, you can cancel before the order is out for delivery.' },
    { q: 'Do you have a return policy?', a: 'Yes, we accept returns for damaged or incorrect items within 24 hours.' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Frequently Asked Questions</h1>
      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-semibold text-gray-800 mb-2">{faq.q}</h3>
            <p className="text-gray-500">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
