import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Ambil parameter dari URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const role = params.get("role");
    const name = params.get("name");

    console.log("AuthCallback: Token diterima:", token ? "ADA" : "TIDAK ADA");
    console.log("AuthCallback: Role diterima:", role);

    // 2. Cek apakah token ada
    if (token) {
      // Simpan Cookies
      Cookies.set("token", token, { expires: 1 });
      Cookies.set("user_role", role, { expires: 1 });
      Cookies.set("user_name", name, { expires: 1 });
      
      console.log("AuthCallback: Cookies berhasil disimpan.");

      // Tambahkan delay singkat (100ms) untuk memastikan cookies selesai ditulis
      // sebelum navigasi memicu ProtectedRoute
      setTimeout(() => {
        if (role === "admin") {
          console.log("AuthCallback: Navigasi ke /dashboard/admin");
          navigate("/dashboard/admin");
        } else {
          console.log("AuthCallback: Navigasi ke /dashboard (User Biasa)");
          navigate("/dashboard");
        }
      }, 100); // Penundaan 100ms
      
    } else {
      console.log("AuthCallback: Token tidak ada. Navigasi ke /login");
      navigate("/login");
    }
    
  }, [navigate]); // <<< PERBAIKAN ESLINT: navigate dimasukkan

  return <div className="text-center p-10">Sedang memproses login Google...</div>;
}