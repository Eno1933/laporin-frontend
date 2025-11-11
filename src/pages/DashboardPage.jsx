import React, { useState } from "react";
import api from "../api/axios";
import Cookies from "js-cookie";

export default function Dashboard() {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // ✅ Fungsi logout
  async function handleLogout() {
    setLoading(true);
    setMessage(null);
    try {
      await api.post("/logout");
      Cookies.remove("token"); // hapus token
      setMessage("Berhasil logout. Mengalihkan...");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } catch (err) {
      setMessage("Gagal logout. Silakan coba lagi.");
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-md w-full bg-white shadow-xl rounded-2xl p-8 ring-1 ring-slate-200">
        <h1 className="text-xl font-semibold text-slate-800 mb-2">
          Dashboard
        </h1>
        <p className="text-slate-500 mb-6">
          Selamat datang di halaman dashboard.  
          Gunakan tombol di bawah ini untuk logout.
        </p>

        {message && (
          <div className="mb-4 text-center text-sm text-green-700 bg-green-50 p-3 rounded-md">
            {message}
          </div>
        )}

        <button
          onClick={() => setShowModal(true)}
          className="w-full bg-rose-600 hover:bg-rose-700 text-white py-2 rounded-lg font-medium transition"
        >
          Logout
        </button>
      </div>

      {/* 🔔 Modal Konfirmasi Logout */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              Konfirmasi Logout
            </h2>
            <p className="text-slate-500 mb-4">
              Apakah kamu yakin ingin keluar dari akun ini?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={loading}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                disabled={loading}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition"
              >
                {loading ? "Keluar..." : "Ya, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
