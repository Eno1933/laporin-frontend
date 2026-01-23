// src/components/TopBar.jsx
import React, { useState, useEffect } from "react";
import {
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
  ArrowRightOnRectangleIcon,
  QuestionMarkCircleIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import Cookies from "js-cookie";

export default function TopBar({ 
  onToggle, 
  adminName, 
  onToggleCollapse, 
  sidebarCollapsed = false 
}) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const userRole = Cookies.get("user_role") || "user";
  const userName = Cookies.get("user_name") || (userRole === "admin" ? "Admin" : "Pengguna");
  const userInitial = userName?.charAt(0) || (userRole === "admin" ? 'A' : 'P');

  // Simulasi notifikasi (bisa di-fetch dari API)
  useEffect(() => {
    const mockNotifications = [
      {
        id: 1,
        title: userRole === "admin" ? "Laporan Baru Masuk" : "Laporan Anda Ditanggapi",
        message: userRole === "admin" 
          ? "Ada 3 laporan baru yang perlu ditinjau" 
          : "Laporan 'Jalan Rusak' telah ditanggapi oleh petugas.",
        time: "5 menit yang lalu",
        read: false,
        type: "info"
      },
      {
        id: 2,
        title: userRole === "admin" ? "Pengguna Baru" : "Status Laporan Diperbarui",
        message: userRole === "admin"
          ? "2 pengguna baru mendaftar hari ini"
          : "Laporan 'Sampah Menumpuk' sedang dalam proses penanganan.",
        time: "2 jam yang lalu",
        read: false,
        type: userRole === "admin" ? "success" : "info"
      },
      {
        id: 3,
        title: userRole === "admin" ? "Sistem Update" : "Laporan Diterima",
        message: userRole === "admin"
          ? "Sistem akan diupdate malam ini pukul 23:00"
          : "Laporan Anda telah berhasil diterima sistem.",
        time: "1 hari yang lalu",
        read: true,
        type: "info"
      }
    ];
    
    setNotifications(mockNotifications);
    setUnreadCount(mockNotifications.filter(n => !n.read).length);
  }, [userRole]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case "success":
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case "warning":
        return <ExclamationCircleIcon className="w-5 h-5 text-yellow-500" />;
      case "error":
        return <ExclamationCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <BellIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  // Tentukan judul dan info berdasarkan role
  const getHeaderInfo = () => {
    if (userRole === "admin") {
      return {
        title: "Admin Dashboard",
        subtitle: "Sistem Manajemen Laporin",
        userRoleLabel: "Administrator"
      };
    } else {
      return {
        title: "Portal Laporin",
        subtitle: "Kelola laporan pengaduan Anda",
        userRoleLabel: "Pengguna"
      };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <>
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm">
        <div className="flex items-center justify-between px-4 md:px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggle}
              className="p-2 rounded-lg hover:bg-slate-100 md:hidden transition-colors"
              aria-label="Toggle menu"
            >
              <Bars3Icon className="w-6 h-6 text-slate-700" />
            </button>
            
            {/* Judul/Breadcrumb */}
            <div>
              <h1 className="text-lg font-semibold text-slate-800">{headerInfo.title}</h1>
              <p className="text-xs text-slate-500">{headerInfo.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search Bar hanya untuk admin */}
            {userRole === "admin" && (
              <div className="relative hidden md:block">
                <input
                  type="text"
                  placeholder="Cari..."
                  className="pl-10 pr-4 py-2 w-64 rounded-lg border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              </div>
            )}

            {/* Bantuan/FAQ hanya untuk user */}
            {userRole === "user" && (
              <button
                className="p-2 rounded-xl hover:bg-slate-100 transition-colors hidden md:flex items-center gap-2"
                title="Bantuan"
              >
                <QuestionMarkCircleIcon className="w-5 h-5 text-slate-600" />
                <span className="text-sm font-medium text-slate-700">Bantuan</span>
              </button>
            )}

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserDropdown(false);
                }}
                className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
                title="Notifikasi"
              >
                <BellIcon className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-xs bg-red-500 text-white rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown Menu */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Notifikasi</p>
                      <p className="text-xs text-slate-500">{unreadCount} belum dibaca</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Tandai semua terbaca
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center">
                        <BellIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">Tidak ada notifikasi</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 ${
                            !notification.read ? "bg-blue-50/50" : ""
                          }`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {getNotificationIcon(notification.type)}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-1">
                                <p className="text-sm font-semibold text-slate-800">
                                  {notification.title}
                                </p>
                                {!notification.read && (
                                  <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 mb-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-slate-400">
                                {notification.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="border-t border-slate-100 mt-2 pt-2">
                    <a
                      href={userRole === "admin" ? "/dashboard/admin/notifications" : "/dashboard/user/notifications"}
                      className="flex items-center justify-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                      Lihat semua notifikasi
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors hidden md:block"
              title={isDarkMode ? "Mode Terang" : "Mode Gelap"}
            >
              {isDarkMode ? (
                <SunIcon className="w-5 h-5 text-amber-600" />
              ) : (
                <MoonIcon className="w-5 h-5 text-slate-600" />
              )}
            </button>

            {/* Settings hanya untuk admin */}
            {userRole === "admin" && (
              <button
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors hidden md:block"
                title="Pengaturan"
              >
                <Cog6ToothIcon className="w-5 h-5 text-slate-600" />
              </button>
            )}

            {/* User Profile with Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold text-sm ${
                  userRole === "admin" ? "from-sky-500 to-blue-600" : "from-blue-500 to-indigo-600"
                }`}>
                  {userInitial}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-sm font-semibold text-slate-800 truncate max-w-[120px]">
                    {userName}
                  </div>
                  <div className="text-xs text-slate-500">{headerInfo.userRoleLabel}</div>
                </div>
                <ChevronDownIcon className={`w-4 h-4 text-slate-400 hidden md:block transition-transform ${showUserDropdown ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-800 truncate">{userName}</p>
                    <p className="text-xs text-slate-500 mt-1">{headerInfo.userRoleLabel}</p>
                  </div>
                  
                  <a
                    href={userRole === "admin" ? "/dashboard/admin/profile" : "/dashboard/user/profile"}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <UserCircleIcon className="w-4 h-4" />
                    <span>Profil Saya</span>
                  </a>
                  
                  <a
                    href={userRole === "admin" ? "/dashboard/admin/settings" : "/dashboard/user/settings"}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <Cog6ToothIcon className="w-4 h-4" />
                    <span>Pengaturan</span>
                  </a>
                  
                  <div className="border-t border-slate-100 mt-2 pt-2">
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        // Handle logout - bisa menggunakan prop onLogout
                      }}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 w-full text-left"
                    >
                      <ArrowRightOnRectangleIcon className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Close dropdown when clicking outside */}
        {(showUserDropdown || showNotifications) && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => {
              setShowUserDropdown(false);
              setShowNotifications(false);
            }}
          />
        )}
      </header>
    </>
  );
}