import React, { useState, useEffect } from "react";
import {
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
  ArrowRightOnRectangleIcon,
  QuestionMarkCircleIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../ThemeContext";

export default function TopBar({ 
  onToggle, 
  adminName, 
  onToggleCollapse, 
  sidebarCollapsed = false,
  onLogout 
}) {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme(); // gunakan dari context
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const userRole = Cookies.get("user_role") || "user";
  const userName = Cookies.get("user_name") || (userRole === "admin" ? "Admin" : "Pengguna");
  const userPhoto = Cookies.get("user_photo") || null;
  const userInitial = userName?.charAt(0) || (userRole === "admin" ? 'A' : 'P');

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

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      Cookies.remove("token");
      Cookies.remove("user_role");
      Cookies.remove("user_name");
      Cookies.remove("user_photo");
      Cookies.remove("user_id");
      Cookies.remove("user_email");
      navigate("/login");
    }
    setShowLogoutModal(false);
    setShowUserDropdown(false);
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

  const renderUserAvatar = () => {
    if (userPhoto) {
      return (
        <img 
          src={userPhoto} 
          alt={`Foto ${userName}`}
          className="w-8 h-8 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-sm"
          onError={(e) => {
            e.target.style.display = 'none';
            const parent = e.target.parentElement;
            parent.innerHTML = `
              <div class="w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold text-sm ${
                userRole === "admin" ? "from-sky-500 to-blue-600" : "from-blue-500 to-indigo-600"
              }">
                ${userInitial}
              </div>
            `;
          }}
        />
      );
    }
    return (
      <div className={`w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold text-sm ${
        userRole === "admin" ? "from-sky-500 to-blue-600" : "from-blue-500 to-indigo-600"
      }`}>
        {userInitial}
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between px-4 md:px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggle}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden transition-colors"
              aria-label="Toggle menu"
            >
              <Bars3Icon className="w-6 h-6 text-slate-700 dark:text-slate-300" />
            </button>
            
            <div>
              <h1 className="text-lg font-semibold text-slate-800 dark:text-white">{headerInfo.title}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{headerInfo.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {userRole === "user" && (
              <button
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:flex items-center gap-2"
                title="Bantuan"
              >
                <QuestionMarkCircleIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Bantuan</span>
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserDropdown(false);
                }}
                className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Notifikasi"
              >
                <BellIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-xs bg-red-500 text-white rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">Notifikasi</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{unreadCount} belum dibaca</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                      >
                        Tandai semua terbaca
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center">
                        <BellIcon className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">Tidak ada notifikasi</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700 last:border-0 ${
                            !notification.read ? "bg-blue-50/50 dark:bg-blue-900/20" : ""
                          }`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {getNotificationIcon(notification.type)}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-1">
                                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                                  {notification.title}
                                </p>
                                {!notification.read && (
                                  <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-slate-400 dark:text-slate-500">
                                {notification.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="border-t border-slate-100 dark:border-slate-700 mt-2 pt-2">
                    <a
                      href={userRole === "admin" ? "/dashboard/admin/notifications" : "/dashboard/user/notifications"}
                      className="flex items-center justify-center gap-2 px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                      Lihat semua notifikasi
                    </a>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:block"
              title={darkMode ? "Mode Terang" : "Mode Gelap"}
            >
              {darkMode ? (
                <SunIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              ) : (
                <MoonIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              )}
            </button>

            {userRole === "admin" && (
              <button
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:block"
                title="Pengaturan"
              >
                <Cog6ToothIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {renderUserAvatar()}
                
                <div className="hidden md:block text-left">
                  <div className="text-sm font-semibold text-slate-800 dark:text-white truncate max-w-[120px]">
                    {userName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{headerInfo.userRoleLabel}</div>
                </div>
                <ChevronDownIcon className={`w-4 h-4 text-slate-400 dark:text-slate-500 hidden md:block transition-transform ${showUserDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{userName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{headerInfo.userRoleLabel}</p>
                  </div>
                  
                  <a
                    href={userRole === "admin" ? "/dashboard/admin/profile" : "/dashboard/user/profile"}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <UserCircleIcon className="w-4 h-4" />
                    <span>Profil Saya</span>
                  </a>
                  
                  <a
                    href={userRole === "admin" ? "/dashboard/admin/settings" : "/dashboard/user/settings"}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <Cog6ToothIcon className="w-4 h-4" />
                    <span>Pengaturan</span>
                  </a>
                  
                  <div className="border-t border-slate-100 dark:border-slate-700 mt-2 pt-2">
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        setShowLogoutModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 w-full text-left"
                    >
                      <ArrowRightOnRectangleIcon className="w-4 h-4" />
                      <span>Logout</span>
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

      {/* Modal Konfirmasi Logout */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-700">
            {/* Header Modal */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-900/30">
                    <ArrowRightOnRectangleIcon className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Konfirmasi Logout</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Anda yakin ingin keluar dari akun?</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  <XMarkIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </button>
              </div>
            </div>

            {/* Body Modal */}
            <div className="p-6">
              <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl mb-6">
                {renderUserAvatar()}
                <div>
                  <p className="font-medium text-slate-800 dark:text-white">{userName}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{headerInfo.userRoleLabel}</p>
                </div>
              </div>
              
              <p className="text-slate-600 dark:text-slate-300 mb-6">
                Anda akan keluar dari akun <span className="font-semibold">{userName}</span>. 
                Untuk masuk kembali, Anda perlu memasukkan kredensial Anda.
              </p>

              {/* Tombol Aksi */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-3 px-4 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                >
                  Batalkan
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-rose-500 to-rose-600 text-white font-medium rounded-lg hover:from-rose-600 hover:to-rose-700 transition shadow-md"
                >
                  Ya, Logout
                </button>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Tindakan ini akan menghapus sesi Anda saat ini
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}