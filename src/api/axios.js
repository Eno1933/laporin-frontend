// src/api/axios.js
import axios from "axios";
import Cookies from "js-cookie";

// =============================
// ⚙️ Konfigurasi utama Axios
// =============================
const api = axios.create({
  baseURL: "http://localhost:8000/api", // Gunakan prefix /api
  withCredentials: true, // penting agar cookie dikirim (CSRF)
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// =============================
// 🧩 Interceptor: Tambahkan token bearer jika ada
// =============================
api.interceptors.request.use((config) => {
  const token = Cookies.get("token"); // token login disimpan oleh app kamu
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // opsional: CSRF cookie untuk sanctum (biasanya Laravel urus otomatis)
  const csrf = Cookies.get("XSRF-TOKEN");
  if (csrf) {
    config.headers["X-XSRF-TOKEN"] = decodeURIComponent(csrf);
  }

  return config;
});

// =============================
// 🪄 Fungsi bantu untuk ambil CSRF cookie
// =============================
export async function getCsrfCookie() {
  try {
    await axios.get("http://localhost:8000/sanctum/csrf-cookie", {
      withCredentials: true,
    });
  } catch (error) {
    console.error("❌ Gagal ambil CSRF cookie:", error);
  }
}

// =============================
// 🚀 Ekspor instance
// =============================
export default api;
