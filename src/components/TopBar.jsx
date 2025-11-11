import React from "react";
import {
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";

export default function TopBar({ onToggle, adminName }) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b">
      <div className="flex items-center justify-between px-6 py-3 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggle}
            className="p-2 rounded-md hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
          >
            <Bars3Icon className="w-6 h-6 text-slate-700" />
          </button>
          <div className="text-sm text-slate-600">Admin Panel</div>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-md hover:bg-slate-100">
            <BellIcon className="w-5 h-5 text-slate-600" />
            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs bg-rose-600 text-white rounded-full">
              3
            </span>
          </button>

          <div className="flex items-center gap-2 p-2 rounded-md hover:bg-slate-100">
            <UserCircleIcon className="w-8 h-8 text-slate-600" />
            <div className="text-sm">
              <div className="font-medium">{adminName}</div>
              <div className="text-xs text-slate-500">Administrator</div>
            </div>
            <ChevronDownIcon className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>
    </header>
  );
}
