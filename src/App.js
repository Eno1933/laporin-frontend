import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AdminDashboard from "./pages/AdminDashboard";
import CategoryDashboard from "./pages/CategoryDashboard";
import UserDashboard from "./pages/UserDashboard"; // Tambahkan import
import ProtectedRoute from "./routes/ProtectedRoute";
import AuthCallback from "./pages/AuthCallback";

function App() {
  return (
    <Router>
      <Routes>
        {/* 🌐 Halaman publik - LANDING PAGE sebagai halaman utama */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* 👤 Dashboard User */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute
              element={<DashboardPage />}
              allowedRoles={["user", "admin"]}
            />
          }
        />

        {/* 🧑‍💼 Dashboard Admin */}
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute
              element={<AdminDashboard />}
              allowedRoles={["admin"]}
            />
          }
        />

        {/* 🗂️ Kelola Kategori (Admin Only) */}
        <Route
          path="/dashboard/admin/categories"
          element={
            <ProtectedRoute
              element={<CategoryDashboard />}
              allowedRoles={["admin"]}
            />
          }
        />

        {/* 👥 Kelola User (Admin Only) */}
        <Route
          path="/dashboard/admin/users"
          element={
            <ProtectedRoute
              element={<UserDashboard />}
              allowedRoles={["admin"]}
            />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;