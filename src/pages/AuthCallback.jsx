import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);

      const token = params.get("token");
      const role = params.get("role");
      const name = params.get("name");
      const userId = params.get("user_id");
      const photo = params.get("photo"); // Ambil parameter photo

      console.log("🔑 Data dari Google OAuth:", {
        token: token ? "ADA" : "TIDAK ADA",
        role: role,
        name: name,
        userId: userId,
        photo: photo ? "ADA" : "TIDAK ADA"
      });

      if (!token) {
        console.warn("Token kosong, redirect ke login");
        navigate("/login");
        return;
      }

      // 🔓 DECODE sebelum simpan
      Cookies.set("token", decodeURIComponent(token), { expires: 1 });
      Cookies.set("user_role", decodeURIComponent(role || "user"), { expires: 1 });
      Cookies.set("user_name", decodeURIComponent(name || ""), { expires: 1 });
      Cookies.set("user_id", decodeURIComponent(userId || ""), { expires: 1 });
      
      // Simpan foto profil jika ada
      if (photo) {
        Cookies.set("user_photo", decodeURIComponent(photo), { expires: 1 });
        console.log("✅ Foto profil disimpan:", decodeURIComponent(photo));
      } else {
        // Jika tidak ada foto dari Google, buat avatar default
        const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=0ea5e9&color=fff&size=200`;
        Cookies.set("user_photo", defaultAvatar, { expires: 1 });
        console.log("🖼️ Avatar default dibuat:", defaultAvatar);
      }

      console.log("✅ Cookies berhasil disimpan");
      console.log("📸 user_photo cookie:", Cookies.get("user_photo"));

      // 🧭 Redirect sesuai role
      setTimeout(() => {
        if (role === "admin") {
          navigate("/dashboard/admin");
        } else {
          navigate("/dashboard");
        }
      }, 100);

    } catch (error) {
      console.error("❌ AuthCallback Error:", error);
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <p className="text-slate-700 font-medium">Menyimpan data login...</p>
      <p className="text-sm text-slate-500 mt-2">Harap tunggu sebentar</p>
    </div>
  );
}