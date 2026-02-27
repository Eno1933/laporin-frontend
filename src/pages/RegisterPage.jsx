import React, { useState } from "react";
import {
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
} from "@heroicons/react/24/solid";
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon, } from "@heroicons/react/24/outline";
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
      await getCsrfCookie();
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

  const handleGoogleRegister = () => {
    window.location.href = "http://127.0.0.1:8000/api/auth/google/redirect";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 py-12 px-4 transition-colors duration-300">

      <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl ring-1 ring-slate-200 dark:ring-slate-700 overflow-hidden">
        <div className="p-8">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 mb-6 transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-2 flex items-center justify-center w-12 h-12">
              <img
                src="/logo.png"
                alt="Laporin Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-800 dark:text-white">
                Create an Account
              </h1>
              <p className="text-sm text-slate-400 dark:text-slate-500">
                Fill in your details below
              </p>
            </div>
          </div>

          {errors && (
            <div className="mb-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-md">
              {errors}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 p-3 rounded-md">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              icon={<UserIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />}
              type="text"
              value={name}
              placeholder="Full name"
              onChange={(e) => setName(e.target.value)}
            />
            <InputField
              icon={<EnvelopeIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />}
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

          <div className="my-6 flex items-center justify-center">
            <div className="h-px w-1/3 bg-slate-200 dark:bg-slate-700"></div>
            <span className="px-3 text-xs text-slate-400 dark:text-slate-500">or</span>
            <div className="h-px w-1/3 bg-slate-200 dark:bg-slate-700"></div>
          </div>

          <button
            onClick={handleGoogleRegister}
            className="w-full inline-flex items-center justify-center gap-3 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 py-2 rounded-lg text-sm font-medium transition"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Sign up with Google
          </button>

          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="text-sky-600 dark:text-sky-400 hover:underline">
              Log in
            </Link>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-700/50 px-8 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
          &copy; {new Date().getFullYear()} Laporin — All rights reserved
        </div>
      </div>
    </div>
  );
}

// Komponen Input dan PasswordField (sama seperti sebelumnya)
function InputField({ icon, ...props }) {
  return (
    <label className="block">
      <div className="flex items-center gap-3 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-sky-200 dark:focus-within:ring-sky-800 bg-white dark:bg-slate-700">
        {icon}
        <input
          {...props}
          className="w-full bg-transparent outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
        />
      </div>
    </label>
  );
}

function PasswordField({ value, placeholder, show, onToggle, onChange }) {
  return (
    <label className="block">
      <div className="flex items-center gap-3 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-sky-200 dark:focus-within:ring-sky-800 bg-white dark:bg-slate-700">
        <LockClosedIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
        />
        <button
          type="button"
          onClick={onToggle}
          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-600 transition"
        >
          {show ? (
            <EyeSlashIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          ) : (
            <EyeIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          )}
        </button>
      </div>
    </label>
  );
}