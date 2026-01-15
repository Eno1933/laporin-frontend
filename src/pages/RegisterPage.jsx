import React, { useState } from "react";
import {
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
} from "@heroicons/react/24/solid";
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import api, { getCsrfCookie } from "../api/axios";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);
    setSuccessMsg(null);

    if (!name || !email || !password || !confirmPass) {
      return setErrors("All fields are required.");
    }
    if (password !== confirmPass) {
      return setErrors("Passwords do not match.");
    }

    setLoading(true);
    try {
      // ✅ Step 1: Ambil cookie CSRF dari backend
      await getCsrfCookie();

      // ✅ Step 2: Kirim request register
      const res = await api.post("/register", {
        name,
        email,
        password,
        password_confirmation: confirmPass,
      });

      if (res.data?.status) {
        setSuccessMsg("Registration successful! Redirecting to login...");
        setName("");
        setEmail("");
        setPassword("");
        setConfirmPass("");
        setTimeout(() => (window.location.href = "/login"), 2000);
      } else {
        setErrors(res.data?.message || "Registration failed.");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(" ")
          : err.message) ||
        "Registration failed.";
      setErrors(msg);
    } finally {
      setLoading(false);
    }
  };

  // 🟢 Tambahkan fungsi register pakai Google
  const handleGoogleRegister = () => {
    window.location.href = "http://127.0.0.1:8000/api/auth/google/redirect";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
        <div className="p-8">
          {/* Tombol Kembali ke Beranda */}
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
              <h1 className="text-lg font-semibold text-slate-800">
                Create an Account
              </h1>
              <p className="text-sm text-slate-400">
                Fill in your details below
              </p>
            </div>
          </div>

          {errors && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-md">
              {errors}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 text-sm text-green-700 bg-green-50 p-3 rounded-md">
              {successMsg}
            </div>
          )}

          {/* Form Registrasi Manual */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              icon={<UserIcon className="w-5 h-5 text-slate-400" />}
              type="text"
              value={name}
              placeholder="Full name"
              onChange={(e) => setName(e.target.value)}
            />
            <InputField
              icon={<EnvelopeIcon className="w-5 h-5 text-slate-400" />}
              type="email"
              value={email}
              placeholder="you@example.com"
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordField
              value={password}
              placeholder="Password"
              show={showPass}
              onToggle={() => setShowPass((s) => !s)}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordField
              value={confirmPass}
              placeholder="Confirm password"
              show={showConfirmPass}
              onToggle={() => setShowConfirmPass((s) => !s)}
              onChange={(e) => setConfirmPass(e.target.value)}
            />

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
              Sign Up
            </button>
          </form>

          {/* 🔵 Garis pemisah + tombol Google */}
          <div className="my-6 flex items-center justify-center">
            <div className="h-px w-1/3 bg-slate-200"></div>
            <span className="px-3 text-xs text-slate-400">or</span>
            <div className="h-px w-1/3 bg-slate-200"></div>
          </div>

          <button
            onClick={handleGoogleRegister}
            className="w-full inline-flex items-center justify-center gap-3 border border-slate-200 hover:bg-slate-50 text-slate-700 py-2 rounded-lg text-sm font-medium transition"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Sign up with Google
          </button>

          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="text-sky-600 hover:underline">
              Log in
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

/* Komponen Input */
function InputField({ icon, ...props }) {
  return (
    <label className="block">
      <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-sky-200">
        {icon}
        <input
          {...props}
          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
        />
      </div>
    </label>
  );
}

function PasswordField({ value, placeholder, show, onToggle, onChange }) {
  return (
    <label className="block">
      <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-sky-200">
        <LockClosedIcon className="w-5 h-5 text-slate-400" />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
        />
        <button
          type="button"
          onClick={onToggle}
          className="p-1 rounded hover:bg-slate-100"
        >
          {show ? (
            <EyeSlashIcon className="w-5 h-5 text-slate-400" />
          ) : (
            <EyeIcon className="w-5 h-5 text-slate-400" />
          )}
        </button>
      </div>
    </label>
  );
}