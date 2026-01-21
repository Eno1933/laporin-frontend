// src/components/TopBar.jsx
import React, { useState } from "react";
import {
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
} from "@heroicons/react/24/outline";

export default function TopBar({ 
  onToggle, 
  adminName, 
  onToggleCollapse, 
  sidebarCollapsed = false 
}) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center justify-between px-4 md:px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-slate-100 md:hidden transition-colors"
            aria-label="Toggle menu"
          >
            <Bars3Icon className="w-6 h-6 text-slate-700" />
          </button>
          
          {/* Search Bar */}
          <div className="relative hidden md:block">
            <input
              type="text"
              placeholder="Cari..."
              className="pl-10 pr-4 py-2 w-64 rounded-lg border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors hidden md:block"
            title={isDarkMode ? "Mode Terang" : "Mode Gelap"}
          >
            {isDarkMode ? (
              <SunIcon className="w-5 h-5 text-slate-600" />
            ) : (
              <MoonIcon className="w-5 h-5 text-slate-600" />
            )}
          </button>

          {/* Settings */}
          <button
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors hidden md:block"
            title="Pengaturan"
          >
            <Cog6ToothIcon className="w-5 h-5 text-slate-600" />
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <BellIcon className="w-5 h-5 text-slate-600" />
            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs bg-rose-500 text-white rounded-full">
              3
            </span>
          </button>

          {/* User Profile with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                {adminName?.charAt(0) || 'A'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-sm font-semibold text-slate-800">{adminName || 'Admin'}</div>
                <div className="text-xs text-slate-500">Administrator</div>
              </div>
              <ChevronDownIcon className="w-4 h-4 text-slate-400 hidden md:block" />
            </button>

            {/* Dropdown Menu */}
            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-800">{adminName || 'Admin'}</p>
                  <p className="text-xs text-slate-500 mt-1">Administrator</p>
                </div>
                
                <a
                  href="/dashboard/admin/profile"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <UserCircleIcon className="w-4 h-4" />
                  Profil Saya
                </a>
                
                <a
                  href="/dashboard/admin/settings"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <Cog6ToothIcon className="w-4 h-4" />
                  Pengaturan
                </a>
                
                <div className="border-t border-slate-100 mt-2 pt-2">
                  <button
                    onClick={() => setShowUserDropdown(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 w-full text-left"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Close dropdown when clicking outside */}
      {showUserDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowUserDropdown(false)}
        />
      )}
    </header>
  );
}