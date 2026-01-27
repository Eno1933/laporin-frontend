// src/components/Sidebar.jsx
import React from "react";
import {
  HomeIcon,
  DocumentTextIcon,
  PlusCircleIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  UsersIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { useLocation, Link } from "react-router-dom";
import Cookies from "js-cookie";

function NavLink({ icon, label, to, active, collapsed }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all duration-200 group relative ${
        active
          ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-500"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      } ${collapsed ? "justify-center px-3" : ""}`}
      title={collapsed ? label : ""}
    >
      <div className="flex-shrink-0">
        {React.cloneElement(icon, { className: "w-5 h-5" })}
      </div>
      {!collapsed && (
        <span className="transition-all duration-200 whitespace-nowrap">
          {label}
        </span>
      )}
      {collapsed && (
        <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 z-50 whitespace-nowrap pointer-events-none">
          {label}
          <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-900 transform rotate-45"></div>
        </div>
      )}
    </Link>
  );
}

export default function Sidebar({ sidebarOpen, onLogout, collapsed = false, onCollapseChange }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const userRole = Cookies.get("user_role") || "user";

  const handleToggleCollapse = () => {
    if (onCollapseChange) {
      onCollapseChange();
    }
  };

  // Menu untuk Admin
  const adminMenuItems = [
    {
      icon: <HomeIcon />,
      label: "Dashboard",
      to: "/dashboard/admin",
      active: currentPath === "/dashboard/admin",
    },
    {
      icon: <UsersIcon />,
      label: "Users",
      to: "/dashboard/admin/users",
      active: currentPath === "/dashboard/admin/users" || currentPath.includes("/users"),
    },
    {
      icon: <Squares2X2Icon />,
      label: "Categories",
      to: "/dashboard/admin/categories",
      active: currentPath === "/dashboard/admin/categories" || currentPath.includes("/categories"),
    },
    {
      icon: <DocumentTextIcon />,
      label: "Reports",
      to: "/dashboard/admin/reports",
      active: currentPath === "/dashboard/admin/reports" || currentPath.includes("/reports"),
    },
  ];

  // Menu untuk User
  const userMenuItems = [
    {
      icon: <DocumentTextIcon />,
      label: "Laporan Saya",
      to: "/dashboard",
      active: currentPath === "/dashboard" || currentPath.includes("/reports"),
    },
    {
      icon: <PlusCircleIcon />,
      label: "Buat Laporan",
      to: "/dashboard/user/create-report",
      active: currentPath === "/dashboard/user/create-report",
    },
    {
      icon: <UserCircleIcon />,
      label: "Profil Saya",
      to: "/dashboard/user/profile",
      active: currentPath === "/dashboard/user/profile" || currentPath.includes("/profile"),
    },
  ];

  // Pilih menu berdasarkan role
  const menuItems = userRole === "admin" ? adminMenuItems : userMenuItems;
  
  // Tentukan judul berdasarkan role
  const sidebarTitle = userRole === "admin" ? "Laporin Admin" : "Laporin";
  const sidebarSubtitle = userRole === "admin" ? "Dashboard" : "Portal Pengaduan";

  return (
    <>
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .sidebar-backdrop {
          backdrop-filter: blur(4px);
          animation: slideIn 0.2s ease-out;
        }
        
        .sidebar-content {
          animation: slideIn 0.2s ease-out;
        }
        
        .sidebar-transition {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .sidebar-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        
        .sidebar-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        
        .sidebar-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        
        .sidebar-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>

      {/* Backdrop untuk mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-30 md:hidden sidebar-backdrop"
          onClick={() => {}}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-200 shadow-sm sidebar-transition
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} 
          md:translate-x-0
          ${collapsed ? "w-20" : "w-64"}`}
      >
        <div className="h-full flex flex-col sidebar-content">
          {/* Header dengan Logo - Tinggi tetap 64px (h-16) */}
          <div className={`h-[85px] flex items-center border-b border-slate-100 ${collapsed ? "px-4" : "px-6"}`}>
            <div className="flex items-center justify-between w-full">
              <div className={`flex items-center gap-3 ${collapsed ? "justify-center w-full" : ""}`}>
                <div className="rounded-lg overflow-hidden flex-shrink-0">
                  <img 
                    src="/logo.png" 
                    alt="Laporin Logo" 
                    className="w-8 h-8 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = `
                        <div class="bg-gradient-to-br ${userRole === 'admin' ? 'from-sky-500 to-blue-600' : 'from-blue-500 to-indigo-600'} rounded-lg p-1.5">
                          <div class="text-white font-bold text-xs">LP</div>
                        </div>
                      `;
                    }}
                  />
                </div>
                {!collapsed && (
                  <div className="transition-opacity duration-200">
                    <h2 className="text-lg font-semibold truncate">{sidebarTitle}</h2>
                    <p className="text-xs text-slate-500 truncate">{sidebarSubtitle}</p>
                  </div>
                )}
              </div>
              {!collapsed && (
                <button
                  onClick={handleToggleCollapse}
                  className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg hover:bg-slate-100 transition"
                  title="Minimize sidebar"
                >
                  <ChevronDoubleLeftIcon className="w-4 h-4 text-slate-500" />
                </button>
              )}
            </div>
          </div>

          {/* Menu Navigasi */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto sidebar-scrollbar">
            {menuItems.map((item) => (
              <NavLink
                key={item.to}
                icon={item.icon}
                label={item.label}
                to={item.to}
                active={item.active}
                collapsed={collapsed}
              />
            ))}
          </nav>

          {/* Footer dengan Tombol Logout dan Toggle */}
          <div className={`border-t border-slate-100 p-4 ${collapsed ? "px-3" : "px-6"}`}>
            {/* Tombol Toggle untuk mode collapsed */}
            {collapsed && (
              <button
                onClick={handleToggleCollapse}
                className="w-full flex items-center justify-center py-2 mb-2 rounded-lg hover:bg-slate-100 transition"
                title="Expand sidebar"
              >
                <ChevronDoubleRightIcon className="w-5 h-5 text-slate-500" />
              </button>
            )}

            {/* Tombol Logout - Full warna merah dengan teks di tengah */}
            <button
              onClick={onLogout}
              className={`
                flex items-center justify-center gap-2 
                py-3 px-3 rounded-lg 
                bg-red-500 hover:bg-red-600 
                text-white font-medium
                transition-all duration-200 
                w-full
                ${collapsed ? "px-2" : ""}
                group
              `}
              title={collapsed ? "Logout" : ""}
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5" />
              {!collapsed && <span>Logout</span>}
              {collapsed && (
                <div className="absolute left-14 ml-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap pointer-events-none">
                  Logout
                </div>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Toggle Button untuk mobile - hanya muncul di mode collapsed */}
      {collapsed && (
        <button
          onClick={handleToggleCollapse}
          className="fixed bottom-6 left-6 z-50 md:hidden flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          title="Expand sidebar"
        >
          <ChevronDoubleRightIcon className="w-5 h-5" />
        </button>
      )}
    </>
  );
}