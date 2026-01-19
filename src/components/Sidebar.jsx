import React from "react";
import {
  UsersIcon,
  ChartBarIcon,
  ArrowRightOnRectangleIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { useLocation, Link } from "react-router-dom";

function NavLink({ icon, label, to, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
        active
          ? "bg-slate-100 text-slate-900 font-semibold"
          : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

export default function Sidebar({ sidebarOpen, onLogout }) {
  const location = useLocation(); // 📍 deteksi path aktif
  const currentPath = location.pathname;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white border-r transition-transform duration-200 ease-in-out shadow-sm
        ${sidebarOpen ? "translate-x-0" : "-translate-x-64"} md:translate-x-0`}
    >
      <div className="h-full p-6 flex flex-col">
        {/* Header dengan Logo */}
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-lg overflow-hidden">
            {/* Logo dari folder public */}
            <img 
              src="/logo.png" 
              alt="Laporin Logo" 
              className="w-10 h-10 object-contain"
              onError={(e) => {
                // Fallback jika logo tidak ditemukan
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = `
                  <div class="bg-gradient-to-br from-sky-500 to-indigo-600 rounded-lg p-2">
                    <div class="text-white font-bold text-sm">LAPORIN</div>
                  </div>
                `;
              }}
            />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Laporin Admin</h2>
            <p className="text-xs text-slate-500">Dashboard</p>
          </div>
        </div>

        {/* Menu Navigasi */}
        <nav className="flex-1 space-y-1">
          <NavLink
            icon={<ChartBarIcon className="w-5 h-5" />}
            label="Dashboard"
            to="/dashboard/admin"
            active={currentPath === "/dashboard/admin"}
          />
          <NavLink
            icon={<UsersIcon className="w-5 h-5" />}
            label="Users"
            to="/dashboard/admin/users"
            active={currentPath === "/dashboard/admin/users"}
          />
          <NavLink
            icon={<Squares2X2Icon className="w-5 h-5" />}
            label="Categories"
            to="/dashboard/admin/categories"
            active={currentPath === "/dashboard/admin/categories"}
          />
          <NavLink
            icon={<ChartBarIcon className="w-5 h-5" />}
            label="Reports"
            to="/dashboard/admin/reports"
            active={currentPath === "/dashboard/admin/reports"}
          />
        </nav>

        {/* Tombol Logout */}
        <div className="mt-6">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}