export default function AboutPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">About MinMart</h1>
      <div className="bg-white rounded-xl shadow-sm border p-8 space-y-4">
        <p className="text-gray-600 text-lg leading-relaxed">
          MinMart is your trusted online grocery store in Bangladesh. We deliver fresh groceries,
          household essentials, and more right to your doorstep.
        </p>
        <p className="text-gray-600 leading-relaxed">
          Our mission is to make grocery shopping easy, affordable, and accessible for everyone.
          With a wide selection of products and fast delivery, MinMart is here to serve you.
        </p>
      </div>
    </div>
  );
}
