// src/pages/UserDashboard.jsx
import React, { useEffect, useState, useRef } from "react";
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
  ChevronDownIcon,
  FunnelIcon,
  ArrowsUpDownIcon,
  CalendarIcon,
  TrashIcon,
  UserIcon,
  ShieldCheckIcon,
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
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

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
    { value: "all", label: "Semua Role", icon: <UserGroupIcon className="w-4 h-4" /> },
    { value: "user", label: "User", icon: <UserIcon className="w-4 h-4" /> },
    { value: "admin", label: "Admin", icon: <ShieldCheckIcon className="w-4 h-4" /> },
  ];

  // Status options
  const statusOptions = [
    { value: "all", label: "Semua Status" },
    { value: "active", label: "Aktif" },
    { value: "inactive", label: "Nonaktif" },
  ];

  // Role options untuk form
  const formRoleOptions = [
    { value: "user", label: "User" },
    { value: "admin", label: "Admin" },
  ];

  // Refs untuk dropdown
  const roleDropdownRef = useRef(null);
  const statusDropdownRef = useRef(null);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target)) {
        setShowRoleDropdown(false);
      }
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setShowStatusDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Simpan sidebar state di localStorage
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar_collapsed');
    return saved === 'true';
  });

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
  }, [search, roleFilter, statusFilter, users.length]);

  // Simpan sidebar collapsed state ke localStorage
  useEffect(() => {
    localStorage.setItem('sidebar_collapsed', sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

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
    
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && u.is_active) || 
      (statusFilter === "inactive" && !u.is_active);
    
    return matchesSearch && matchesRole && matchesStatus;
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
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => setCurrentPage(1)}
          className={`px-3 py-1 rounded-md text-sm ${1 === currentPage ? "bg-sky-100 text-sky-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(
          <span key="ellipsis1" className="px-2 text-slate-400">
            ...
          </span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`px-3 py-1 rounded-md text-sm ${i === currentPage ? "bg-sky-100 text-sky-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span key="ellipsis2" className="px-2 text-slate-400">
            ...
          </span>
        );
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className={`px-3 py-1 rounded-md text-sm ${totalPages === currentPage ? "bg-sky-100 text-sky-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  }

  // Helper function to get role badge color
  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'user': return 'bg-blue-100 text-blue-800 border border-blue-200';
      default: return 'bg-slate-100 text-slate-800 border border-slate-200';
    }
  };

  // Helper function to get status badge color
  const getStatusBadgeColor = (isActive) => {
    return isActive 
      ? 'bg-green-100 text-green-800 border border-green-200' 
      : 'bg-red-100 text-red-800 border border-red-200';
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
        <Sidebar 
          sidebarOpen={sidebarOpen} 
          onLogout={() => setShowLogoutModal(true)}
          collapsed={sidebarCollapsed}
          onCollapseChange={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Konten utama dengan margin yang menyesuaikan */}
        <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
          <TopBar 
            onToggle={() => setSidebarOpen((s) => !s)} 
            adminName={adminName}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            sidebarCollapsed={sidebarCollapsed}
          />

          <main className="p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white">
                      <UserGroupIcon className="w-6 h-6" />
                    </div>
                    <span>Kelola User</span>
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">Kelola data user dan hak akses di platform Laporin.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {/* Search and Filters */}
                  <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                    <div className="relative flex-1">
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm w-full focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      />
                      <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>

                    {/* Advanced Filters Toggle */}
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm"
                    >
                      <FunnelIcon className="w-4 h-4" />
                      Filter
                      <ChevronDownIcon className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <button
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-medium shadow-md hover:shadow-lg transition-all"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Tambah User
                  </button>
                </div>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="mb-6 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-700 mb-2">Filter Role</label>
                      <div className="relative" ref={roleDropdownRef}>
                        <button
                          onClick={() => {
                            setShowRoleDropdown(!showRoleDropdown);
                            setShowStatusDropdown(false);
                          }}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            {roleOptions.find(opt => opt.value === roleFilter)?.icon}
                            <span>{roleOptions.find(opt => opt.value === roleFilter)?.label}</span>
                          </div>
                          <ChevronDownIcon className="w-4 h-4 text-slate-400" />
                        </button>
                        
                        {showRoleDropdown && (
                          <div className="absolute z-10 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-lg py-1">
                            {roleOptions.map((option) => (
                              <button
                                key={option.value}
                                onClick={() => {
                                  setRoleFilter(option.value);
                                  setShowRoleDropdown(false);
                                }}
                                className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 ${
                                  roleFilter === option.value ? 'bg-sky-50 text-sky-700' : 'text-slate-700'
                                }`}
                              >
                                {option.icon}
                                {option.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-700 mb-2">Filter Status</label>
                      <div className="relative" ref={statusDropdownRef}>
                        <button
                          onClick={() => {
                            setShowStatusDropdown(!showStatusDropdown);
                            setShowRoleDropdown(false);
                          }}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm"
                        >
                          <span>{statusOptions.find(opt => opt.value === statusFilter)?.label}</span>
                          <ChevronDownIcon className="w-4 h-4 text-slate-400" />
                        </button>
                        
                        {showStatusDropdown && (
                          <div className="absolute z-10 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-lg py-1">
                            {statusOptions.map((option) => (
                              <button
                                key={option.value}
                                onClick={() => {
                                  setStatusFilter(option.value);
                                  setShowStatusDropdown(false);
                                }}
                                className={`w-full px-3 py-2 text-sm hover:bg-slate-50 ${
                                  statusFilter === option.value ? 'bg-sky-50 text-sky-700' : 'text-slate-700'
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Message */}
              {message && (
                <div className="mb-4">
                  <div className="inline-flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 px-4 py-3 rounded-xl border border-green-200 text-sm shadow-sm">
                    <CheckCircleIcon className="w-5 h-5" />
                    <span>{message}</span>
                    <button
                      className="ml-3 text-green-600 hover:text-green-800"
                      onClick={() => setMessage(null)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Total Users</p>
                      <p className="text-2xl font-bold text-slate-800">{users.length}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <UserGroupIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Active Users</p>
                      <p className="text-2xl font-bold text-slate-800">
                        {users.filter(u => u.is_active).length}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-green-50 text-green-600">
                      <CheckCircleIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Admin Users</p>
                      <p className="text-2xl font-bold text-slate-800">
                        {users.filter(u => u.role === 'admin').length}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                      <ShieldCheckIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Filtered Results</p>
                      <p className="text-2xl font-bold text-slate-800">{filtered.length}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                      <FunnelIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Table area */}
              <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">Daftar User</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Menampilkan {paginated.length} dari {filtered.length} user
                    </p>
                  </div>
                  
                  <div className="mt-2 md:mt-0 flex items-center gap-2">
                    <button
                      onClick={fetchUsers}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm"
                    >
                      <ArrowsUpDownIcon className="w-4 h-4" />
                      Refresh
                    </button>
                    <button
                      onClick={() => {
                        setSearch("");
                        setRoleFilter("all");
                        setStatusFilter("all");
                        setShowFilters(false);
                      }}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm"
                    >
                      <TrashIcon className="w-4 h-4" />
                      Reset Filter
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500 mx-auto mb-4"></div>
                      <p className="text-sm text-slate-500">Memuat data user...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">No.</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">User</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Email</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Role</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Google Login</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Dibuat</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginated.length === 0 ? (
                            <tr>
                              <td colSpan="8" className="py-12 text-center">
                                <div className="flex flex-col items-center justify-center">
                                  <UserGroupIcon className="w-16 h-16 text-slate-300 mb-4" />
                                  <p className="text-sm text-slate-500">Tidak ada user yang ditemukan.</p>
                                  <button
                                    onClick={openCreate}
                                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm"
                                  >
                                    <PlusIcon className="w-4 h-4" />
                                    Tambah User Pertama
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            paginated.map((user, idx) => (
                              <tr key={user.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-4 text-sm text-slate-600 font-medium">
                                  {startIndex + idx + 1}
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-100 to-blue-100 overflow-hidden border-2 border-white shadow">
                                      {user.photo ? (
                                        <img 
                                          src={user.photo} 
                                          alt={user.name} 
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.parentElement.classList.add('bg-gradient-to-br', 'from-sky-100', 'to-blue-100');
                                            e.target.parentElement.innerHTML = `
                                              <div class="w-full h-full flex items-center justify-center text-slate-400">
                                                <UserIcon class="w-5 h-5" />
                                              </div>
                                            `;
                                          }}
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                                          <UserIcon className="w-5 h-5" />
                                        </div>
                                      )}
                                    </div>
                                    <div>
                                      <div className="font-medium text-slate-800">{user.name}</div>
                                      <div className="text-xs text-slate-500">ID: {user.id}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-600">{user.email}</td>
                                <td className="py-4 px-4">
                                  <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                                    {user.role === 'admin' ? (
                                      <>
                                        <ShieldCheckIcon className="w-3 h-3" />
                                        Admin
                                      </>
                                    ) : (
                                      <>
                                        <UserIcon className="w-3 h-3" />
                                        User
                                      </>
                                    )}
                                  </span>
                                </td>
                                <td className="py-4 px-4">
                                  <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${getStatusBadgeColor(user.is_active)}`}>
                                    {user.is_active ? (
                                      <>
                                        <CheckCircleIcon className="w-3 h-3" />
                                        Aktif
                                      </>
                                    ) : (
                                      <>
                                        <XCircleIcon className="w-3 h-3" />
                                        Nonaktif
                                      </>
                                    )}
                                  </span>
                                </td>
                                <td className="py-4 px-4">
                                  {user.google_id ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs bg-green-50 text-green-700 border border-green-200">
                                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                      </svg>
                                      Google
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs bg-slate-100 text-slate-600 border border-slate-200">
                                      Email
                                    </span>
                                  )}
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-500">
                                  <div className="flex items-center gap-1">
                                    <CalendarIcon className="w-3 h-3" />
                                    {formatDate(user.created_at)}
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => openDetail(user)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm transition-colors"
                                      title="Lihat Detail"
                                    >
                                      <EyeIcon className="w-4 h-4" />
                                      <span className="hidden sm:inline">Detail</span>
                                    </button>
                                    
                                    {user.id.toString() !== currentUserId && (
                                      <button
                                        onClick={() => toggleUserStatus(user)}
                                        disabled={togglingStatus === user.id}
                                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                                          togglingStatus === user.id
                                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                            : user.is_active
                                            ? 'text-amber-700 hover:bg-amber-50 border-amber-200'
                                            : 'text-emerald-700 hover:bg-emerald-50 border-emerald-200'
                                        }`}
                                        title={user.is_active ? "Nonaktifkan User" : "Aktifkan User"}
                                      >
                                        {togglingStatus === user.id ? (
                                          <>
                                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
                                            <span className="hidden sm:inline">Memproses...</span>
                                          </>
                                        ) : user.is_active ? (
                                          <>
                                            <EyeSlashIcon className="w-4 h-4" />
                                            <span className="hidden sm:inline">Nonaktifkan</span>
                                          </>
                                        ) : (
                                          <>
                                            <EyeIcon className="w-4 h-4" />
                                            <span className="hidden sm:inline">Aktifkan</span>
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
                      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200">
                        <div className="text-sm text-slate-500">
                          Menampilkan <strong className="text-slate-800">{Math.min(totalItems, startIndex + 1)}</strong>
                          {" - "}
                          <strong className="text-slate-800">{Math.min(startIndex + paginated.length, totalItems)}</strong>
                          {" dari "}
                          <strong className="text-slate-800">{totalItems}</strong> user
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm ${
                              currentPage === 1
                                ? "text-slate-300 cursor-not-allowed"
                                : "text-slate-600 hover:bg-slate-50 border border-slate-200"
                            }`}
                          >
                            ← Prev
                          </button>

                          <div className="hidden sm:flex items-center gap-1">
                            {renderPageNumbers()}
                          </div>

                          <div className="sm:hidden">
                            <span className="px-3 py-1.5 text-sm text-slate-700">
                              Page {currentPage} of {totalPages}
                            </span>
                          </div>

                          <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm ${
                              currentPage === totalPages
                                ? "text-slate-300 cursor-not-allowed"
                                : "text-slate-600 hover:bg-slate-50 border border-slate-200"
                            }`}
                          >
                            Next →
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

      {/* CSS Animations */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        
        /* Responsive table adjustments */
        @media (max-width: 768px) {
          table {
            font-size: 0.875rem;
          }
          
          td, th {
            padding: 0.5rem 0.25rem;
          }
        }
      `}</style>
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
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500 mt-1">Masukkan data user baru.</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Foto Profil (Opsional)</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden border-4 border-white shadow">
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
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50">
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
            <p className="text-xs text-slate-500 mt-2">Format: JPG, PNG. Maks 2MB.</p>
            {errors.photo && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.photo) ? errors.photo.join(" ") : errors.photo}</p>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Nama Lengkap *</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent ${
                errors.name ? "border-rose-400" : "border-slate-300"
              }`}
              placeholder="Masukkan nama lengkap"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.name) ? errors.name.join(" ") : errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent ${
                errors.email ? "border-rose-400" : "border-slate-300"
              }`}
              placeholder="contoh@email.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.email) ? errors.email.join(" ") : errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent ${
                  errors.password ? "border-rose-400" : "border-slate-300"
                }`}
                placeholder="Masukkan password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs hover:text-slate-600"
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
            <label className="block text-xs font-medium text-slate-700 mb-2">Role *</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent ${
                errors.role ? "border-rose-400" : "border-slate-300"
              }`}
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
          <div className="flex items-center p-3 rounded-lg border border-slate-200 bg-slate-50">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4 mr-3 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <label htmlFor="is_active" className="text-sm text-slate-700">
              Aktifkan akun ini
            </label>
          </div>
          {errors.is_active && (
            <p className="mt-1 text-xs text-rose-600">{errors.is_active}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-200">
          <button 
            type="button" 
            onClick={onCancel} 
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
          >
            Batal
          </button>
          <button 
            type="submit" 
            disabled={loading} 
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Menyimpan...
              </span>
            ) : "Simpan"}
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
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-800">Detail User</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Profile Photo & Basic Info */}
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-sky-100 to-blue-100 overflow-hidden border-4 border-white shadow-lg mb-4">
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
            <h4 className="text-xl font-bold text-slate-800">{user.name}</h4>
            <p className="text-sm text-slate-500 mt-1">ID: {user.id}</p>
          </div>

          {/* User Info Grid */}
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-600">Email:</span>
                <span className="text-sm font-medium text-slate-800">{user.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">Role:</span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                    {user.role === 'admin' ? 'Admin' : 'User'}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">Status:</span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(user.is_active)}`}>
                    {user.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-600">Login Google:</span>
                <span className="text-sm font-medium">
                  {user.google_id ? (
                    <span className="inline-flex items-center gap-1 text-green-600">
                      ✓ Ya
                    </span>
                  ) : (
                    <span className="text-slate-500">Tidak</span>
                  )}
                </span>
              </div>
              {user.google_id && (
                <div className="text-xs text-slate-500 mt-1 truncate">
                  ID: {user.google_id}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl">
                <div className="text-sm font-medium text-slate-600 mb-1">Dibuat:</div>
                <div className="text-sm text-slate-800">{formatDate(user.created_at)}</div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl">
                <div className="text-sm font-medium text-slate-600 mb-1">Diperbarui:</div>
                <div className="text-sm text-slate-800">{formatDate(user.updated_at)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200">
          <button 
            onClick={onClose} 
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
          >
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-600 mt-1">{description}</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button 
            onClick={onCancel} 
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Memproses...
              </span>
            ) : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}