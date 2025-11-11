// src/routes/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import Cookies from "js-cookie";

/**
 * ProtectedRoute
 * @param {JSX.Element} element - komponen halaman yang mau ditampilkan
 * @param {string[]} allowedRoles - role yang diizinkan, contoh: ['admin'] atau ['user']
 */
export default function ProtectedRoute({ element, allowedRoles = [] }) {
  const token = Cookies.get("token");
  const role = Cookies.get("user_role");

  // --- DEBUGGING ---
  console.log("ProtectedRoute Dijalankan:");
  console.log("  Token:", token ? "ADA" : "TIDAK ADA");
  console.log("  Role:", role);
  console.log("  Allowed Roles:", allowedRoles);
  // --- DEBUGGING ---

  // 1. Kalau belum login (token tidak ada)
  if (!token) {
    console.log("ProtectedRoute: Redirect ke /login karena token tidak ada.");
    return <Navigate to="/login" replace />;
  }

  // 2. Kalau role tidak cocok
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    console.log("ProtectedRoute: Redirect ke /dashboard karena role tidak diizinkan.");
    // Jika user bukan admin, tapi mencoba akses admin, arahkan ke dashboard user
    return <Navigate to="/dashboard" replace />;
  }

  // 3. Kalau semua valid → tampilkan halaman
  console.log("ProtectedRoute: Akses diberikan.");
  return element;
}