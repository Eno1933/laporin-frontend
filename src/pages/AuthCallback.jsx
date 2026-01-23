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

      console.log("Token:", token ? "ADA" : "TIDAK ADA");
      console.log("Role:", role);

      if (!token) {
        console.warn("Token kosong, redirect ke login");
        navigate("/login");
        return;
      }

      // 🔓 DECODE sebelum simpan
      Cookies.set("token", decodeURIComponent(token), { expires: 1 });
      Cookies.set("user_role", decodeURIComponent(role || "user"), { expires: 1 });
      Cookies.set("user_name", decodeURIComponent(name || ""), { expires: 1 });

      console.log("Cookies berhasil disimpan");

      // 🧭 Redirect sesuai role
      setTimeout(() => {
        if (role === "admin") {
          navigate("/dashboard/admin");
        } else {
          navigate("/dashboard");
        }
      }, 100);

    } catch (error) {
      console.error("AuthCallback Error:", error);
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center text-slate-600">
      Sedang memproses login Google...
    </div>
  );
}
