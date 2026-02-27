import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./ThemeContext"; // <-- Impor ThemeProvider

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AdminDashboard from "./pages/AdminDashboard";
import CategoryDashboard from "./pages/CategoryDashboard";
import UserDashboard from "./pages/UserDashboard";
import AuthCallback from "./pages/AuthCallback";
import AdminReportDashboard from "./pages/AdminReportDashboard";

import ProtectedRoute from "./routes/ProtectedRoute";
import RedirectIfAuth from "./routes/RedirectIfAuth";

function App() {
  return (
    <ThemeProvider> {/* <-- Bungkus seluruh Router dengan ThemeProvider */}
      <Router>
        <Routes>
          {/* 🌐 PUBLIC (auto redirect jika sudah login) */}
          <Route
            path="/"
            element={
              <RedirectIfAuth>
                <LandingPage />
              </RedirectIfAuth>
            }
          />

          <Route
            path="/login"
            element={
              <RedirectIfAuth>
                <LoginPage />
              </RedirectIfAuth>
            }
          />

          <Route
            path="/register"
            element={
              <RedirectIfAuth>
                <RegisterPage />
              </RedirectIfAuth>
            }
          />

          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* 👤 USER */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                element={<DashboardPage />}
                allowedRoles={["user", "admin"]}
              />
            }
          />

          {/* 🧑‍💼 ADMIN */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute
                element={<AdminDashboard />}
                allowedRoles={["admin"]}
              />
            }
          />

          <Route
            path="/dashboard/admin/categories"
            element={
              <ProtectedRoute
                element={<CategoryDashboard />}
                allowedRoles={["admin"]}
              />
            }
          />

          <Route
            path="/dashboard/admin/reports"
            element={
              <ProtectedRoute
                element={<AdminReportDashboard />}
                allowedRoles={["admin"]}
              />
            }
          />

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
    </ThemeProvider>
  );
}

export default App;