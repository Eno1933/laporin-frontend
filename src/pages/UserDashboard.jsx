// src/pages/UserDashboard.jsx
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import {
  PlusIcon,
  EyeIcon,
  EyeSlashIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  PhotoIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

/**
 * UserDashboard
 * - List, create, update status users
 * - Filter by role (dropdown) sesuai dengan enum 'user', 'admin'
 * - Modal untuk create/edit, modal detail untuk view
 * - Toggle status aktif/nonaktif
 */

export default function UserDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // search / filter
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all"); // "all", "admin", "user"

  // pagination
  const PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // Form modal (create)
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    is_active: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  // Detail modal
  const [showDetail, setShowDetail] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Status toggle loading
  const [togglingStatus, setTogglingStatus] = useState(null);

  // Logout modal & loading
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  const adminName = Cookies.get("user_name") || "Admin";
  const currentUserId = Cookies.get("user_id");

  // Role options sesuai dengan enum di database
  const roleOptions = [
    { value: "all", label: "Semua Role" },
    { value: "user", label: "User" },
    { value: "admin", label: "Admin" },
  ];

  // Role options untuk form
  const formRoleOptions = [
    { value: "user", label: "User" },
    { value: "admin", label: "Admin" },
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  // auto-hide message after 4s
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, [message]);

  useEffect(() => {
    // reset page to 1 when search, role filter or total users change
    setCurrentPage(1);
  }, [search, roleFilter, users.length]);

  async function fetchUsers() {
    setLoading(true);
    try {
      const resp = await api.get("/users");
      if (resp?.data?.status) {
        setUsers(resp.data.data || []);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("fetch users error:", err);
      setUsers([]);
      setMessage("Gagal memuat user. Cek koneksi API.");
    } finally {
      setLoading(false);
    }
  }

  // open create modal
  function openCreate() {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "user",
      is_active: true,
    });
    setFormErrors({});
    setPhotoFile(null);
    setPhotoPreview("");
    setShowForm(true);
    setShowPassword(false);
  }

  // open detail modal
  function openDetail(user) {
    setSelectedUser(user);
    setShowDetail(true);
  }

  // Handle photo file change
  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  // Remove photo
  function removePhoto() {
    setPhotoFile(null);
    setPhotoPreview("");
  }

  async function submitForm(e) {
    e?.preventDefault();
    setFormLoading(true);
    setFormErrors({});
    
    // Prepare form data for multipart/form-data
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('email', formData.email);
    formDataToSend.append('role', formData.role);
    formDataToSend.append('is_active', formData.is_active ? '1' : '0');
    formDataToSend.append('password', formData.password);
    
    if (photoFile) {
      formDataToSend.append('photo', photoFile);
    }

    try {
      const resp = await api.post("/users", formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (resp?.data?.status) {
        setUsers((prev) => [resp.data.data, ...prev]);
        setMessage("User berhasil ditambahkan.");
        setShowForm(false);
      } else {
        setMessage("Gagal menambahkan user.");
      }
    } catch (err) {
      if (err?.response?.status === 422 && err.response.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else if (err?.response?.data?.message) {
        setMessage(err.response.data.message);
      } else {
        setMessage("Terjadi error saat menyimpan user.");
      }
      console.error("submitForm error:", err);
    } finally {
      setFormLoading(false);
    }
  }

  // Toggle user status
  async function toggleUserStatus(user) {
    // Prevent toggling self
    if (user.id.toString() === currentUserId) {
      setMessage("Tidak dapat mengubah status akun sendiri.");
      return;
    }

    setTogglingStatus(user.id);
    try {
      const resp = await api.put(`/users/${user.id}/toggle-status`);
      if (resp?.data?.status) {
        setUsers((prev) =>
          prev.map((u) => 
            u.id === user.id ? { ...u, is_active: !u.is_active } : u
          )
        );
        setMessage(`Status user berhasil diubah menjadi ${resp.data.data.status_text}.`);
      } else {
        setMessage("Gagal mengubah status user.");
      }
    } catch (err) {
      console.error("toggle status error:", err);
      setMessage(err?.response?.data?.message || "Terjadi error saat mengubah status.");
    } finally {
      setTogglingStatus(null);
    }
  }

  // Logout flow
  async function doLogout() {
    setLoadingLogout(true);
    setMessage(null);
    try {
      await api.post("/logout");
      Cookies.remove("token");
      Cookies.remove("user_role");
      Cookies.remove("user_name");
      Cookies.remove("user_id");
      setMessage("Logout berhasil — mengalihkan ke login...");
      // small delay so user sees message
      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
    } catch (err) {
      console.error("logout error:", err);
      setMessage("Gagal logout — coba lagi.");
    } finally {
      setLoadingLogout(false);
      setShowLogoutModal(false);
    }
  }

  // filtered users by search and role
  const filtered = users.filter((u) => {
    const matchesSearch = 
      u.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
      u.email?.toLowerCase().includes(search.trim().toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // pagination calculations
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * PER_PAGE;
  const paginated = filtered.slice(startIndex, startIndex + PER_PAGE);

  // helper to render page numbers
  function renderPageNumbers() {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`px-3 py-1 rounded-md text-sm ${i === currentPage ? "bg-slate-100 text-slate-900 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
        >
          {i}
        </button>
      );
    }
    return pages;
  }

  // Helper function to get role badge color
  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'user': return 'bg-blue-100 text-blue-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  // Helper function to get status badge color
  const getStatusBadgeColor = (isActive) => {
    return isActive 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  // Format date to local string
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Format datetime to local string
  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex">
        <Sidebar sidebarOpen={sidebarOpen} onLogout={() => setShowLogoutModal(true)} />

        <div className="flex-1 md:pl-64">
          <TopBar onToggle={() => setSidebarOpen((s) => !s)} adminName={adminName} />

          <main className="p-6">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold flex items-center gap-3">
                    <UserGroupIcon className="w-6 h-6 text-slate-700" />
                    Kelola User
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">Kelola data user dan hak akses.</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="pl-10 pr-3 py-2 rounded-lg border bg-white text-sm w-48 focus:outline-none"
                      />
                      <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>

                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg border bg-white text-sm focus:outline-none"
                    >
                      {roleOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Tambah User
                  </button>
                </div>
              </div>

              {/* Message */}
              {message && (
                <div className="mb-4">
                  <div className="inline-block bg-green-50 text-green-700 px-4 py-2 rounded-md text-sm">
                    {message}
                    <button
                      className="ml-3 text-xs underline"
                      onClick={() => setMessage(null)}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}

              {/* Table area */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Daftar User</h3>
                  <p className="text-sm text-slate-500">
                    Total: <span className="font-semibold">{users.length}</span> user
                  </p>
                </div>

                {loading ? (
                  <div className="text-sm text-slate-500">Memuat user...</div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">No.</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">User</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">Email</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">Role</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">Status</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">Google Login</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">Dibuat</th>
                            <th className="text-left py-3 px-2 text-sm font-medium text-slate-600">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginated.length === 0 ? (
                            <tr>
                              <td colSpan="8" className="py-6 text-sm text-slate-500 text-center">
                                Tidak ada user yang ditemukan.
                              </td>
                            </tr>
                          ) : (
                            paginated.map((user, idx) => (
                              <tr key={user.id} className="border-b hover:bg-slate-50">
                                <td className="py-3 px-2 text-sm text-slate-600">
                                  {startIndex + idx + 1}
                                </td>
                                <td className="py-3 px-2">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                                      {user.photo ? (
                                        <img 
                                          src={user.photo} 
                                          alt={user.name} 
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.parentElement.classList.add('bg-slate-200');
                                          }}
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-500">
                                          <UserGroupIcon className="w-4 h-4" />
                                        </div>
                                      )}
                                    </div>
                                    <div>
                                      <div className="font-medium text-slate-800">{user.name}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-2 text-sm text-slate-600">{user.email}</td>
                                <td className="py-3 px-2">
                                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                                    {user.role === 'admin' ? 'Admin' : 'User'}
                                  </span>
                                </td>
                                <td className="py-3 px-2">
                                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(user.is_active)}`}>
                                    {user.is_active ? (
                                      <>
                                        <CheckCircleIcon className="w-3 h-3 mr-1" />
                                        Aktif
                                      </>
                                    ) : (
                                      <>
                                        <XCircleIcon className="w-3 h-3 mr-1" />
                                        Nonaktif
                                      </>
                                    )}
                                  </span>
                                </td>
                                <td className="py-3 px-2">
                                  {user.google_id ? (
                                    <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                                      Ya
                                    </span>
                                  ) : (
                                    <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
                                      Tidak
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-2 text-sm text-slate-500">
                                  {formatDate(user.created_at)}
                                </td>
                                <td className="py-3 px-2">
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => openDetail(user)}
                                      className="px-3 py-1 rounded-lg border hover:shadow-sm text-slate-600 flex items-center gap-2 text-sm"
                                    >
                                      <EyeIcon className="w-4 h-4" /> Detail
                                    </button>
                                    {/* Prevent toggling self */}
                                    {user.id.toString() !== currentUserId && (
                                      <button
                                        onClick={() => toggleUserStatus(user)}
                                        disabled={togglingStatus === user.id}
                                        className={`px-3 py-1 rounded-lg border text-sm flex items-center gap-2 ${
                                          user.is_active 
                                            ? 'text-amber-600 hover:bg-amber-50' 
                                            : 'text-emerald-600 hover:bg-emerald-50'
                                        }`}
                                      >
                                        {togglingStatus === user.id ? (
                                          "Memproses..."
                                        ) : user.is_active ? (
                                          <>
                                            <EyeSlashIcon className="w-4 h-4" /> Nonaktifkan
                                          </>
                                        ) : (
                                          <>
                                            <EyeIcon className="w-4 h-4" /> Aktifkan
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination controls */}
                    {totalPages > 1 && (
                      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="text-sm text-slate-500">
                          Menampilkan <strong className="text-slate-800">{Math.min(totalItems, startIndex + 1)}</strong>
                          {" - "}
                          <strong className="text-slate-800">{Math.min(startIndex + paginated.length, totalItems)}</strong>
                          {" dari "}
                          <strong className="text-slate-800">{totalItems}</strong>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className={`px-3 py-1 rounded-md text-sm ${currentPage === 1 ? "text-slate-300" : "text-slate-600 hover:bg-slate-50"}`}
                          >
                            Prev
                          </button>

                          <div className="hidden sm:flex items-center gap-1">
                            {renderPageNumbers()}
                          </div>

                          <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className={`px-3 py-1 rounded-md text-sm ${currentPage === totalPages ? "text-slate-300" : "text-slate-600 hover:bg-slate-50"}`}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Form Modal (Create) */}
      {showForm && (
        <ModalForm
          title="Tambah User"
          formData={formData}
          setFormData={setFormData}
          errors={formErrors}
          loading={formLoading}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          photoPreview={photoPreview}
          handlePhotoChange={handlePhotoChange}
          removePhoto={removePhoto}
          roleOptions={formRoleOptions}
          onCancel={() => setShowForm(false)}
          onSubmit={submitForm}
        />
      )}

      {/* Detail Modal */}
      {showDetail && selectedUser && (
        <ModalDetail
          user={selectedUser}
          formatDate={formatDateTime}
          getRoleBadgeColor={getRoleBadgeColor}
          getStatusBadgeColor={getStatusBadgeColor}
          onClose={() => setShowDetail(false)}
        />
      )}

      {/* Logout confirm modal */}
      {showLogoutModal && (
        <ModalConfirm
          title="Konfirmasi Logout"
          description="Apakah kamu yakin ingin keluar dari akun?"
          confirmLabel={loadingLogout ? "Keluar..." : "Ya, Logout"}
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={doLogout}
          loading={loadingLogout}
        />
      )}
    </div>
  );
}

/* --------------------------
   ModalForm Component for User (Create)
   -------------------------- */
function ModalForm({ 
  title, 
  formData, 
  setFormData, 
  errors = {}, 
  loading = false, 
  showPassword,
  setShowPassword,
  photoPreview,
  handlePhotoChange,
  removePhoto,
  roleOptions,
  onCancel, 
  onSubmit 
}) {
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-4">Masukkan data user baru.</p>

        <div className="space-y-4">
          {/* Photo Upload */}
          <div>
            <label className="block text-xs text-slate-600 mb-1">Foto Profil (Opsional)</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-slate-200 overflow-hidden">
                {photoPreview ? (
                  <img 
                    src={photoPreview} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <PhotoIcon className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                  <span className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border text-sm text-slate-600 hover:bg-slate-50">
                    <PhotoIcon className="w-4 h-4" />
                    {photoPreview ? "Ganti Foto" : "Upload Foto"}
                  </span>
                </label>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="text-sm text-rose-600 hover:text-rose-700"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-1">Format: JPG, PNG. Maks 2MB.</p>
            {errors.photo && (
              <p className="mt-1 text-xs text-rose-600">{errors.photo}</p>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs text-slate-600 mb-1">Nama Lengkap *</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-3 py-2 rounded-lg border text-sm ${errors.name ? "border-rose-400" : ""}`}
              placeholder="Masukkan nama lengkap"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.name) ? errors.name.join(" ") : errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs text-slate-600 mb-1">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-3 py-2 rounded-lg border text-sm ${errors.email ? "border-rose-400" : ""}`}
              placeholder="contoh@email.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.email) ? errors.email.join(" ") : errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs text-slate-600 mb-1">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${errors.password ? "border-rose-400" : ""}`}
                placeholder="Masukkan password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
              >
                {showPassword ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.password) ? errors.password.join(" ") : errors.password}</p>
            )}
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs text-slate-600 mb-1">Role *</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={`w-full px-3 py-2 rounded-lg border text-sm ${errors.role ? "border-rose-400" : ""}`}
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.role && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.role) ? errors.role.join(" ") : errors.role}</p>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4 mr-2"
            />
            <label htmlFor="is_active" className="text-sm text-slate-600">
              Akun Aktif
            </label>
          </div>
          {errors.is_active && (
            <p className="mt-1 text-xs text-rose-600">{errors.is_active}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg hover:bg-slate-50">
            Batal
          </button>
          <button type="submit" disabled={loading} className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white">
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* --------------------------
   ModalDetail Component
   -------------------------- */
function ModalDetail({ user, formatDate, getRoleBadgeColor, getStatusBadgeColor, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Detail User</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Profile Photo */}
          <div className="flex flex-col items-center mb-4">
            <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden mb-3">
              {user.photo ? (
                <img 
                  src={user.photo} 
                  alt={user.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <UserGroupIcon className="w-12 h-12" />
                </div>
              )}
            </div>
            <h4 className="text-lg font-semibold">{user.name}</h4>
          </div>

          {/* User Info */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Email:</span>
              <span className="text-sm font-medium">{user.email}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Role:</span>
              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                {user.role === 'admin' ? 'Admin' : 'User'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Status:</span>
              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(user.is_active)}`}>
                {user.is_active ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Login Google:</span>
              <span className="text-sm font-medium">
                {user.google_id ? 'Ya' : 'Tidak'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">ID Google:</span>
              <span className="text-xs font-mono text-slate-500 truncate max-w-[150px]">
                {user.google_id || '-'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Dibuat:</span>
              <span className="text-sm text-slate-500">{formatDate(user.created_at)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Diperbarui:</span>
              <span className="text-sm text-slate-500">{formatDate(user.updated_at)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 rounded-lg hover:bg-slate-50">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------
   ModalConfirm Component
   -------------------------- */
function ModalConfirm({ title, description, confirmLabel = "Yes", onCancel, onConfirm, loading = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-4">{description}</p>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg hover:bg-slate-50">
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
          >
            {loading ? "Proses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}