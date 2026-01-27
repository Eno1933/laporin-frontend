import React, { useState } from "react";
import { UserIcon, LockClosedIcon } from "@heroicons/react/24/solid";
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import api, { getCsrfCookie } from "../api/axios";
import Cookies from "js-cookie";

// Fungsi untuk membuat avatar default berdasarkan nama
function getDefaultAvatar(name) {
  const encodedName = encodeURIComponent(name || "User");
  const colors = ['0ea5e9', '6366f1', '8b5cf6', 'ec4899', 'f59e0b', '10b981'];
  const bgColor = colors[Math.floor(Math.random() * colors.length)];
  return `https://ui-avatars.com/api/?name=${encodedName}&background=${bgColor}&color=fff&size=200`;
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      await getCsrfCookie();
      const res = await api.post("/login", { email, password });
      const data = res.data;

      console.log('Response dari API login:', data); // Debugging

      if (!res.status || !data?.status) {
        const msg =
          data?.message ||
          data?.error ||
          data?.errors ||
          "Login gagal. Periksa kembali email dan password.";
        const pretty =
          typeof msg === "object" ? Object.values(msg).flat().join(" ") : msg;
        throw new Error(pretty);
      }

      const token = data?.token || data?.data?.token;
      if (token) {
        Cookies.set("token", token, { expires: 1 });
        console.log('Token disimpan');
      }

      const user = data?.data?.user;
      if (user) {
        // Simpan semua data user ke cookie
        Cookies.set("user_role", user.role || "user", { expires: 1 });
        Cookies.set("user_name", user.name || "User", { expires: 1 });
        Cookies.set("user_email", user.email || "", { expires: 1 });
        
        // Foto profil - gunakan dari API atau buat default
        const userPhoto = user.photo || getDefaultAvatar(user.name);
        Cookies.set("user_photo", userPhoto, { expires: 1 });
        
        console.log('Data user disimpan di cookie:', {
          role: user.role,
          name: user.name,
          photo: userPhoto
        });
      }

      setSuccessMsg("Login berhasil. Mengalihkan...");
      setEmail("");
      setPassword("");

      setTimeout(() => {
        if (user?.role === "admin") {
          window.location.href = "/dashboard/admin";
        } else {
          window.location.href = "/dashboard";
        }
      }, 1200);
    } catch (err) {
      console.error('Error login:', err);
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan tak terduga."
      );
    } finally {
      setLoading(false);
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = "http://127.0.0.1:8000/api/auth/google/redirect";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
        <div className="p-8">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-slate-50 rounded-lg p-2 flex items-center justify-center w-12 h-12">
              <img
                src="/logo.png"
                alt="Laporin Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-800">Sign In</h1>
              <p className="text-sm text-slate-400">
                Masukkan email dan password untuk melanjutkan
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-md">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 text-sm text-green-700 bg-green-50 p-3 rounded-md">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-sky-200">
                <UserIcon className="w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                />
              </div>
            </label>

            <label className="block">
              <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-sky-200">
                <LockClosedIcon className="w-5 h-5 text-slate-400" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="flex-1 bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="p-1 rounded hover:bg-slate-100 transition"
                >
                  {showPass ? (
                    <EyeSlashIcon className="w-5 h-5 text-slate-400" />
                  ) : (
                    <EyeIcon className="w-5 h-5 text-slate-400" />
                  )}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between text-sm text-slate-600">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                Remember me
              </label>
              <a href="#!" className="hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-60"
            >
              {loading && (
                <svg
                  className="w-5 h-5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
              )}
              Sign In
            </button>
          </form>

          <div className="my-6 flex items-center justify-center">
            <div className="h-px w-1/3 bg-slate-200"></div>
            <span className="px-3 text-xs text-slate-400">or</span>
            <div className="h-px w-1/3 bg-slate-200"></div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-3 border border-slate-200 hover:bg-slate-50 text-slate-700 py-2 rounded-lg text-sm font-medium transition"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Sign in with Google
          </button>

          <div className="mt-6 text-center text-sm text-slate-500">
            Belum punya akun?{" "}
            <Link to="/register" className="text-sky-600 hover:underline">
              Register
            </Link>
          </div>
        </div>

        <div className="bg-slate-50 px-8 py-4 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Laporin — All rights reserved
        </div>
      </div>
    </div>
  );
}