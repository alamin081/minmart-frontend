export function AdminHeader() {
  return (
    <header className="h-16 bg-white shadow-sm flex items-center px-6 justify-between border-b">
      <h2 className="text-xl font-semibold text-gray-700">Management Dashboard</h2>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">Admin User</span>
        <button className="text-sm text-red-500 hover:underline">Logout</button>
      </div>
    </header>
  );
}
