import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Cookies from "js-cookie";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { ChartBarIcon, ArrowRightOnRectangleIcon, SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import { useTheme } from "../ThemeContext";

export default function AdminDashboard() {
  const { darkMode, toggleDarkMode } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);
  const [message, setMessage] = useState(null);
  const [stats, setStats] = useState({ reports: 0, users: 0, open: 0 });
  const [recent, setRecent] = useState([]);

  const adminName = Cookies.get("user_name") || "Admin";

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const resp = await api.get("/admin/stats");
        if (!mounted) return;
        if (resp?.data?.status) {
          setStats({
            reports: resp.data.data.reports ?? 0,
            users: resp.data.data.users ?? 0,
            open: resp.data.data.open_reports ?? 0,
          });
        } else {
          setStats({ reports: 128, users: 42, open: 7 });
        }

        const r = await api.get("/admin/recent");
        if (!mounted) return;
        setRecent(r.data?.data || []);
      } catch {
        setStats({ reports: 128, users: 42, open: 7 });
        setRecent([
          { id: 1, title: "Laporan bocor saluran air", status: "Open", author: "Rudi", date: "2025-10-28" },
          { id: 2, title: "Lampu jalan mati", status: "Closed", author: "Siti", date: "2025-10-27" },
          { id: 3, title: "Sampah menumpuk", status: "In Progress", author: "Budi", date: "2025-10-26" },
        ]);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function doLogout() {
    setLoadingLogout(true);
    try {
      await api.post("/logout");
      Cookies.remove("token");
      Cookies.remove("user_role");
      Cookies.remove("user_name");
      setMessage("Logout berhasil — mengalihkan ke login...");
      setTimeout(() => {
        window.location.href = "/";
      }, 800);
    } catch {
      setMessage("Gagal logout — coba lagi.");
    } finally {
      setLoadingLogout(false);
      setShowLogoutModal(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <div className="flex">
        <Sidebar sidebarOpen={sidebarOpen} onLogout={() => setShowLogoutModal(true)} />

        <div className="flex-1 md:pl-64">
          <TopBar onToggle={() => setSidebarOpen((s) => !s)} adminName={adminName} />

          <main className="p-6">
            <div className="max-w-7xl mx-auto">
              {/* Header dengan tombol dark mode */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold">Welcome back, {adminName} 👋</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Overview of recent activity & system status
                  </p>
                </div>
                <button
                  onClick={toggleDarkMode}
                  className="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  aria-label="Toggle dark mode"
                >
                  {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                </button>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <StatCard title="Total Reports" value={stats.reports} note="All reports received" />
                <StatCard title="Registered Users" value={stats.users} note="Active accounts" />
                <StatCard title="Open Reports" value={stats.open} note="Need attention" tone="amber" />
              </div>

              {/* Two columns */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                  <h3 className="text-lg font-medium mb-4 text-slate-900 dark:text-white">Recent Reports</h3>
                  <RecentTable items={recent} />
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                  <h3 className="text-lg font-medium mb-4 text-slate-900 dark:text-white">Quick Actions</h3>
                  <div className="space-y-3">
                    <ActionRow label="Create Report" hint="Open new report form" />
                    <ActionRow label="Manage Users" hint="View user list & roles" />
                    <ActionRow label="System Settings" hint="Configure app preferences" />
                  </div>
                </div>
              </div>

              {message && (
                <div className="mt-6 text-center">
                  <div className="inline-block bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-2 rounded-md text-sm">
                    {message}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {showLogoutModal && (
        <ModalConfirm
          title="Konfirmasi Logout"
          description="Apakah kamu yakin ingin keluar dari akun admin?"
          confirmLabel={loadingLogout ? "Keluar..." : "Ya, Logout"}
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={doLogout}
          loading={loadingLogout}
        />
      )}
    </div>
  );
}

/* ---------- Small Reusable UI ---------- */

function StatCard({ title, value, note, tone = "sky" }) {
  const toneMap = {
    sky: "from-sky-500 to-indigo-600",
    amber: "from-amber-400 to-amber-600",
    green: "from-emerald-400 to-emerald-600",
  };
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-slate-500 dark:text-slate-400">{title}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="text-2xl font-semibold text-slate-900 dark:text-white">{value}</div>
            <div className="text-xs text-slate-400 dark:text-slate-500">{note}</div>
          </div>
        </div>
        <div className={`p-3 rounded-lg bg-gradient-to-br ${toneMap[tone]} text-white`}>
          <ChartBarIcon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

function RecentTable({ items = [] }) {
  if (!items.length) return <div className="text-sm text-slate-500 dark:text-slate-400">No recent items.</div>;
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-700">
      {items.map((it) => (
        <li key={it.id} className="py-3 flex items-center justify-between">
          <div>
            <div className="font-medium text-slate-800 dark:text-slate-200">{it.title}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {it.author} • {it.date}
            </div>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs ${statusClass(it.status)}`}>{it.status}</span>
        </li>
      ))}
    </ul>
  );
}

function statusClass(status) {
  switch ((status || "").toLowerCase()) {
    case "open":
      return "bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400";
    case "in progress":
      return "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400";
    case "closed":
      return "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400";
    default:
      return "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400";
  }
}

function ActionRow({ label, hint }) {
  return (
    <div className="flex items-center justify-between border border-slate-200 dark:border-slate-700 rounded-lg p-3 hover:shadow-sm transition bg-white dark:bg-slate-800">
      <div>
        <div className="font-medium text-slate-800 dark:text-slate-200">{label}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{hint}</div>
      </div>
      <ArrowRightOnRectangleIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
    </div>
  );
}

function ModalConfirm({ title, description, confirmLabel, onCancel, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{description}</p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-60"
          >
            {loading ? "Proses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}