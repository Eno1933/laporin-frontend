import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import api from "../api/axios";

export default function RedirectIfAuth({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) return;

    api
      .get("/profile")
      .then((res) => {
        const role = res.data?.user?.role;

        if (role === "admin") {
          navigate("/dashboard/admin", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      })
      .catch(() => {
        Cookies.remove("token");
        Cookies.remove("user_role");
        Cookies.remove("user_name");
      });
  }, [navigate]);

  return children;
}
