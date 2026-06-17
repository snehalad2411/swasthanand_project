import React from 'react';

const AdminDashboard: React.FC = () => {
  return (
    <div>
      <h2 className="text-2xl font-black mb-4">Site Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border bg-white">
          <h3 className="font-bold">Total Users</h3>
          <p className="text-3xl font-black mt-2">—</p>
        </div>
        <div className="p-4 rounded-lg border bg-white">
          <h3 className="font-bold">Orders Today</h3>
          <p className="text-3xl font-black mt-2">—</p>
        </div>
        <div className="p-4 rounded-lg border bg-white">
          <h3 className="font-bold">Active Products</h3>
          <p className="text-3xl font-black mt-2">—</p>
        </div>
      </div>
      <div className="mt-6 p-4 rounded border bg-white">Welcome to the admin console. Build management widgets here.</div>
    </div>
  );
};

export default AdminDashboard;
