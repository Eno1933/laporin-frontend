// src/pages/UserDashboard.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import Cookies from "js-cookie";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { useTheme } from "../ThemeContext";
import {
  PlusIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  TagIcon,
  FunnelIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InboxIcon,
  ArrowTrendingUpIcon,
  ChatBubbleLeftRightIcon,
  UserCircleIcon,
  PhotoIcon,
  ChevronDownIcon,
  BellIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

// Warna tema utama
const PRIMARY_COLOR = "#0284c7";
const PRIMARY_DARK = "#0369a1";

export default function UserDashboard() {
  const { darkMode } = useTheme(); // Ambil state dark mode (opsional, untuk logika tambahan)

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebar_collapsed");
    return saved === "true";
  });

  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Pagination
  const PER_PAGE = 9;
  const [currentPage, setCurrentPage] = useState(1);

  // Form modal (create & edit)
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formMode, setFormMode] = useState("create"); // 'create' or 'edit'
  const [editingReport, setEditingReport] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    category_id: "",
    description: "",
    location: "",
    latitude: "",
    longitude: "",
    image: null,
    imagePreview: null,
  });

  // Delete confirmation
  const [deleting, setDeleting] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  // View details modal
  const [viewingReport, setViewingReport] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loadingResponses, setLoadingResponses] = useState(false);

  // Logout modal
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  // User info
  const userName = Cookies.get("user_name") || "Pengguna";

  // Ref untuk modal dan sidebar
  const formModalRef = useRef(null);
  const detailModalRef = useRef(null);
  const confirmModalRef = useRef(null);
  const logoutModalRef = useRef(null);
  const sidebarRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("sidebar_collapsed", sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, reports.length]);

  // Cancel form dengan cleanup - menggunakan useCallback
  const handleCancelForm = useCallback(() => {
    // Cleanup blob URL jika ada
    if (formData.imagePreview && formData.imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(formData.imagePreview);
    }
    setShowForm(false);
    setFormMode("create");
    setEditingReport(null);
    setFormErrors({});
  }, [formData.imagePreview]);

  // Event listener untuk klik di luar modal
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Form Modal
      if (showForm && formModalRef.current && !formModalRef.current.contains(event.target)) {
        handleCancelForm();
      }
      // Detail Modal
      if (viewingReport && detailModalRef.current && !detailModalRef.current.contains(event.target)) {
        setViewingReport(null);
        setResponses([]);
      }
      // Delete Modal
      if (deleting && confirmModalRef.current && !confirmModalRef.current.contains(event.target)) {
        setDeleting(null);
      }
      // Logout Modal
      if (showLogoutModal && logoutModalRef.current && !logoutModalRef.current.contains(event.target)) {
        setShowLogoutModal(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showForm, viewingReport, deleting, showLogoutModal, handleCancelForm]);

  // Event listener untuk klik di luar sidebar pada mobile
  useEffect(() => {
    const handleClickOutsideSidebar = (event) => {
      // Hanya aktif di mobile (screen width < 768px) dan ketika sidebar terbuka
      if (window.innerWidth < 768 && sidebarOpen && sidebarRef.current && 
          !sidebarRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutsideSidebar);
    return () => {
      document.removeEventListener("mousedown", handleClickOutsideSidebar);
    };
  }, [sidebarOpen]);

  async function fetchData() {
    setLoading(true);
    try {
      // Ambil laporan milik user
      const reportsResp = await api.get("/my-reports");
      if (reportsResp?.data?.status) {
        setReports(reportsResp.data.data || []);
      } else {
        setReports([]);
      }

      // Ambil kategori
      try {
        const categoriesResp = await api.get("/categories");
        if (categoriesResp?.data?.status) {
          setCategories(categoriesResp.data.data || []);
        } else {
          setCategories([]);
        }
      } catch (catErr) {
        console.warn("Tidak dapat ambil categories:", catErr?.response?.status);
        setCategories([]);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      const status = err?.response?.status;
      if (status === 401) {
        setMessage({
          text: "Anda belum terautentikasi. Silakan login.",
          type: "error",
        });
      } else if (status === 403) {
        setMessage({
          text: "Akses ditolak. Tidak dapat memuat laporan Anda.",
          type: "error",
        });
      } else {
        setMessage({
          text: "Gagal memuat data. Cek koneksi internet atau backend.",
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  }

  // Open create modal
  function openCreateReport() {
    if (!categories || categories.length === 0) {
      setMessage({
        text: "Kategori tidak tersedia. Silakan hubungi admin untuk menambahkan kategori agar Anda bisa membuat laporan.",
        type: "warning",
      });
      return;
    }

    setFormMode("create");
    setEditingReport(null);
    setFormData({
      title: "",
      category_id: categories.length > 0 ? categories[0].id : "",
      description: "",
      location: "",
      latitude: "",
      longitude: "",
      image: null,
      imagePreview: null,
    });
    setFormErrors({});
    setShowForm(true);
  }

  function openEditReport(report) {
    if (report.status !== "baru") {
      setMessage({
        text: `Laporan tidak dapat diedit karena status sudah "${report.status}".`,
        type: "warning",
      });
      return;
    }

    setEditingReport(report);
    setFormMode("edit");
    
    // Perbaikan di sini: Pastikan gambar ditampilkan dengan benar
    const imageUrl = report.image 
      ? `${process.env.REACT_APP_API_URL || window.location.origin}/storage/${report.image}`
      : null;

    setFormData({
      title: report.title || "",
      category_id: report.category_id ?? report.category?.id ?? "",
      description: report.description || "",
      location: report.location || "",
      latitude: report.latitude != null ? String(report.latitude) : "",
      longitude: report.longitude != null ? String(report.longitude) : "",
      image: null,
      imagePreview: imageUrl,
    });
    setShowForm(true);
  }

  // Handle form input changes (text/select)
  function handleFormChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Handle image upload
  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match("image.*")) {
      setMessage({
        text: "Hanya file gambar yang diperbolehkan.",
        type: "error",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({
        text: "Ukuran gambar maksimal 5MB.",
        type: "error",
      });
      return;
    }

    // Revoke previous preview if any (hanya untuk blob URL)
    if (formData.imagePreview && formData.imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(formData.imagePreview);
    }

    setFormData((prev) => ({
      ...prev,
      image: file,
      imagePreview: URL.createObjectURL(file),
    }));
  }

  // Remove image
  function handleRemoveImage() {
    // Hanya revoke blob URL, bukan URL server
    if (formData.imagePreview && formData.imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(formData.imagePreview);
    }
    setFormData((prev) => ({
      ...prev,
      image: null,
      imagePreview: null,
    }));
  }

  // Submit form (create or edit)
  async function submitForm(e) {
    e.preventDefault();
    setFormLoading(true);
    setFormErrors({});

    const form = new FormData();
    form.append("title", formData.title || "");
    form.append("category_id", formData.category_id ?? "");
    form.append("description", formData.description || "");
    form.append("location", formData.location || "");

    if (String(formData.latitude ?? "").trim() !== "") {
      form.append("latitude", formData.latitude);
    }
    if (String(formData.longitude ?? "").trim() !== "") {
      form.append("longitude", formData.longitude);
    }

    if (formData.image) form.append("image", formData.image);

    try {
      if (formMode === "edit" && editingReport) {
        form.append("_method", "PUT");

        const response = await api.post(`/reports/${editingReport.id}`, form, {
          headers: {
            Accept: "application/json",
          },
        });

        if (response?.data?.status) {
          setMessage({
            text: "Laporan berhasil diperbarui! ✅",
            type: "success",
          });
          await fetchData();
          handleCancelForm();
        } else {
          setMessage({
            text: response?.data?.message || "Gagal memperbarui laporan.",
            type: "error",
          });
        }
      } else {
        const response = await api.post("/reports", form, {
          headers: {
            Accept: "application/json",
          },
        });

        if (response?.data?.status) {
          setMessage({
            text: "Laporan berhasil dibuat! Terima kasih telah melaporkan. ✅",
            type: "success",
          });
          await fetchData();
          handleCancelForm();
        } else {
          setMessage({
            text: response?.data?.message || "Gagal membuat laporan.",
            type: "error",
          });
        }
      }
    } catch (err) {
      console.error("Form submission error:", err);
      
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
        setMessage({
          text: "Terdapat kesalahan pada input. Silakan periksa kembali.",
          type: "error",
        });
      } else {
        setMessage({
          text: err.response?.data?.message || "Gagal menyimpan laporan. Silakan coba lagi.",
          type: "error",
        });
      }
    } finally {
      setFormLoading(false);
    }
  }

  // Confirm delete
  function confirmDelete(report) {
    if (report.status !== "baru") {
      setMessage({
        text: "Hanya laporan dengan status 'baru' yang dapat dihapus.",
        type: "warning",
      });
      return;
    }
    setDeleting(report);
  }

  // Execute delete
  async function doDelete() {
    if (!deleting) return;
    setDeletingLoading(true);
    try {
      const resp = await api.delete(`/reports/${deleting.id}`);
      if (resp?.data?.status) {
        setReports((prev) => prev.filter((r) => r.id !== deleting.id));
        setMessage({
          text: "Laporan berhasil dihapus. 🗑️",
          type: "success",
        });
      } else {
        setMessage({
          text: resp?.data?.message || "Gagal menghapus laporan.",
          type: "error",
        });
      }
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || "Gagal menghapus laporan.",
        type: "error",
      });
      console.error("Delete error:", err);
    } finally {
      setDeletingLoading(false);
      setDeleting(null);
    }
  }

  // View report details + fetch responses
  async function viewReportDetails(report) {
    setViewingReport(report);
    setLoadingResponses(true);
    try {
      const resp = await api.get(`/reports/${report.id}/responses`);
      if (resp?.data?.status) {
        setResponses(resp.data.data || []);
      } else {
        setResponses([]);
      }
    } catch (err) {
      console.warn("No responses or error:", err);
      setResponses([]);
    } finally {
      setLoadingResponses(false);
    }
  }

  // Logout function
  async function doLogout() {
    setLoadingLogout(true);
    try {
      await api.post("/logout");
      Cookies.remove("token");
      Cookies.remove("user_role");
      Cookies.remove("user_name");
      Cookies.remove("user_email");
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout error:", err);
      setMessage({
        text: "Gagal logout. Silakan coba lagi.",
        type: "error",
      });
    } finally {
      setLoadingLogout(false);
      setShowLogoutModal(false);
    }
  }

  // Filter reports
  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      search === "" ||
      (report.title &&
        report.title.toLowerCase().includes(search.toLowerCase())) ||
      (report.description &&
        report.description.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = filterStatus === "" || report.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const stats = {
    total: reports.length,
    baru: reports.filter((r) => r.status === "baru").length,
    proses: reports.filter((r) => r.status === "proses").length,
    selesai: reports.filter((r) => r.status === "selesai").length,
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case "baru":
        return "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200 dark:border-blue-800";
      case "proses":
        return "bg-yellow-500/10 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800";
      case "selesai":
        return "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400 border border-green-200 dark:border-green-800";
      default:
        return "bg-gray-500/10 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400 border border-gray-200 dark:border-gray-800";
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case "baru":
        return <InboxIcon className="w-4 h-4" />;
      case "proses":
        return <ClockIcon className="w-4 h-4" />;
      case "selesai":
        return <CheckCircleIcon className="w-4 h-4" />;
      default:
        return <ExclamationTriangleIcon className="w-4 h-4" />;
    }
  };

  // Quick Stats
  const QuickStat = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 border border-slate-200/50 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  // Report Card Component
  const ReportCard = ({ report }) => {
    const category = categories.find(
      (c) => Number(c.id) === Number(report.category_id),
    );

    return (
      <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-2xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white line-clamp-1">
              {report.title}
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  report.status,
                )}`}
              >
                {getStatusIcon(report.status)}
                <span className="capitalize">{report.status}</span>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs">
                <TagIcon className="w-3 h-3" />
                {category?.name || report.category?.name || "Umum"}
              </div>
            </div>
          </div>
          <button
            onClick={() => viewReportDetails(report)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            title="Lihat detail"
          >
            <EyeIcon className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">
          {report.description || "Tidak ada deskripsi"}
        </p>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-500 border-t border-slate-100 dark:border-slate-700 pt-3">
          <div className="flex items-center gap-1">
            <CalendarIcon className="w-4 h-4" />
            {formatDate(report.created_at)}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => viewReportDetails(report)}
              className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-800/40 text-sm transition-colors"
            >
              Lihat
            </button>
            {report.status === "baru" && (
              <>
                <button
                  onClick={() => openEditReport(report)}
                  className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg transition-colors"
                  title="Edit"
                >
                  <PencilSquareIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => confirmDelete(report)}
                  className="p-1.5 bg-white dark:bg-slate-700 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  title="Hapus"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`min-h-screen text-slate-800 dark:text-slate-200 transition-colors duration-300 ${
        darkMode
          ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
          : "bg-gradient-to-br from-blue-50 via-white to-slate-50"
      }`}
    >
      <div className="flex">
        {/* Overlay untuk mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 dark:bg-black/70 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div ref={sidebarRef}>
          <Sidebar
            sidebarOpen={sidebarOpen}
            onLogout={() => setShowLogoutModal(true)}
            collapsed={sidebarCollapsed}
            onCollapseChange={() => setSidebarCollapsed(!sidebarCollapsed)}
            primaryColor={PRIMARY_COLOR}
          />
        </div>

        <div
          className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "md:ml-20" : "md:ml-64"}`}
        >
          <TopBar
            onToggle={() => setSidebarOpen((s) => !s)}
            adminName={userName}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            sidebarCollapsed={sidebarCollapsed}
            onLogout={() => setShowLogoutModal(true)}
          />

          <main className="p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              {/* Welcome Header */}
              <div className="mb-8">
                <div
                  className="rounded-3xl p-6 md:p-8 shadow-lg"
                  style={{ backgroundColor: PRIMARY_COLOR }}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h1 className="text-2xl md:text-3xl font-bold text-white">
                        Halo, {userName}!
                      </h1>
                      <p className="text-blue-100 dark:text-blue-200 mt-2">
                        Mari laporkan masalah di sekitar kita untuk lingkungan
                        yang lebih baik
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={fetchData}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-medium transition-all"
                      >
                        <ArrowPathIcon className="w-5 h-5" />
                        Refresh
                      </button>
                      <button
                        onClick={openCreateReport}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold shadow-lg hover:shadow-xl transition-all"
                        style={{ color: PRIMARY_COLOR }}
                      >
                        <PlusIcon className="w-5 h-5" />
                        Lapor Sekarang
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Message Alert */}
              {message && (
                <div className="mb-6">
                  <div
                    className={`inline-flex items-center gap-3 px-4 py-3 rounded-xl text-sm shadow-lg ${
                      message.type === "success"
                        ? "bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
                        : message.type === "warning"
                          ? "bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/30 dark:to-yellow-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                          : "bg-gradient-to-r from-red-100 to-rose-100 dark:from-red-900/30 dark:to-rose-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        message.type === "success"
                          ? "bg-green-500/20 text-green-600 dark:text-green-400"
                          : message.type === "warning"
                            ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                            : "bg-red-500/20 text-red-600 dark:text-red-400"
                      }`}
                    >
                      {message.type === "success" ? (
                        <CheckCircleIcon className="w-5 h-5" />
                      ) : message.type === "warning" ? (
                        <ExclamationTriangleIcon className="w-5 h-5" />
                      ) : (
                        <ExclamationTriangleIcon className="w-5 h-5" />
                      )}
                    </div>
                    <span className="font-medium">{message.text}</span>
                    <button
                      className="ml-3 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                      onClick={() => setMessage(null)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <QuickStat
                  icon={InboxIcon}
                  label="Total Laporan"
                  value={stats.total}
                  color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                />
                <QuickStat
                  icon={ClockIcon}
                  label="Baru"
                  value={stats.baru}
                  color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                />
                <QuickStat
                  icon={ArrowTrendingUpIcon}
                  label="Diproses"
                  value={stats.proses}
                  color="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                />
                <QuickStat
                  icon={CheckCircleIcon}
                  label="Selesai"
                  value={stats.selesai}
                  color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                />
              </div>

              {/* Search and Filter */}
              <div className="mb-8">
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-2xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <DocumentTextIcon
                          className="w-5 h-5"
                          style={{ color: PRIMARY_COLOR }}
                        />
                        Laporan Saya
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Kelola semua laporan yang telah Anda buat
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Search */}
                      <div className="relative">
                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Cari laporan..."
                          className="pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white w-full focus:outline-none focus:ring-2 focus:border-transparent"
                          style={{ focusRingColor: PRIMARY_COLOR }}
                        />
                        <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      </div>

                      {/* Filter Status */}
                      <div className="relative">
                        <select
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                          className="pl-10 pr-8 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:border-transparent appearance-none"
                          style={{ focusRingColor: PRIMARY_COLOR }}
                        >
                          <option value="">Semua Status</option>
                          <option value="baru">Baru</option>
                          <option value="proses">Diproses</option>
                          <option value="selesai">Selesai</option>
                        </select>
                        <FunnelIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                        <ChevronDownIcon className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reports Grid */}
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center">
                    <div
                      className="animate-spin rounded-full h-16 w-16 border-b-2 mx-auto mb-4"
                      style={{ borderColor: PRIMARY_COLOR }}
                    ></div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Memuat laporan Anda...
                    </p>
                  </div>
                </div>
              ) : filteredReports.length === 0 ? (
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-2xl p-12 text-center border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
                  <div
                    className="inline-flex p-4 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-6"
                    style={{ color: PRIMARY_COLOR }}
                  >
                    <InboxIcon className="w-12 h-12" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
                    {search || filterStatus
                      ? "Laporan tidak ditemukan"
                      : "Belum ada laporan"}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
                    {search || filterStatus
                      ? "Coba ubah kata kunci pencarian atau filter status"
                      : "Mulai laporkan masalah di sekitar Anda untuk membuat lingkungan lebih baik"}
                  </p>
                  <button
                    onClick={openCreateReport}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold shadow-lg hover:shadow-xl transition-all"
                    style={{ backgroundColor: PRIMARY_COLOR }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = PRIMARY_DARK)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = PRIMARY_COLOR)
                    }
                  >
                    <PlusIcon className="w-5 h-5" />
                    {search || filterStatus
                      ? "Buat Laporan Baru"
                      : "Buat Laporan Pertama"}
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredReports
                      .slice(
                        (currentPage - 1) * PER_PAGE,
                        currentPage * PER_PAGE,
                      )
                      .map((report) => (
                        <ReportCard key={report.id} report={report} />
                      ))}
                  </div>

                  {/* Pagination */}
                  {filteredReports.length > PER_PAGE && (
                    <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-200/50 dark:border-slate-700/50">
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        Menampilkan{" "}
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {Math.min(
                            (currentPage - 1) * PER_PAGE + 1,
                            filteredReports.length,
                          )}
                        </span>{" "}
                        -{" "}
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {Math.min(
                            currentPage * PER_PAGE,
                            filteredReports.length,
                          )}
                        </span>{" "}
                        dari{" "}
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {filteredReports.length}
                        </span>{" "}
                        laporan
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setCurrentPage((p) => Math.max(1, p - 1))
                          }
                          disabled={currentPage === 1}
                          className={`inline-flex items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-medium ${
                            currentPage === 1
                              ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                              : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          ← Sebelumnya
                        </button>

                        <div className="flex items-center gap-1">
                          {[
                            ...Array(
                              Math.ceil(filteredReports.length / PER_PAGE),
                            ).keys(),
                          ].map((num) => {
                            const pageNum = num + 1;
                            if (
                              pageNum === 1 ||
                              pageNum ===
                                Math.ceil(filteredReports.length / PER_PAGE) ||
                              (pageNum >= currentPage - 1 &&
                                pageNum <= currentPage + 1)
                            ) {
                              return (
                                <button
                                  key={pageNum}
                                  onClick={() => setCurrentPage(pageNum)}
                                  className={`px-3 py-2 rounded-lg text-sm ${
                                    pageNum === currentPage
                                      ? "text-white font-semibold"
                                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                                  }`}
                                  style={
                                    pageNum === currentPage
                                      ? { backgroundColor: PRIMARY_COLOR }
                                      : {}
                                  }
                                  onMouseEnter={(e) => {
                                    if (pageNum !== currentPage) {
                                      e.currentTarget.style.backgroundColor =
                                        darkMode ? "#1e293b" : "#f1f5f9";
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (pageNum !== currentPage) {
                                      e.currentTarget.style.backgroundColor =
                                        "";
                                    }
                                  }}
                                >
                                  {pageNum}
                                </button>
                              );
                            } else if (
                              pageNum === currentPage - 2 ||
                              pageNum === currentPage + 2
                            ) {
                              return (
                                <span
                                  key={pageNum}
                                  className="px-2 text-slate-400 dark:text-slate-500"
                                >
                                  ...
                                </span>
                              );
                            }
                            return null;
                          })}
                        </div>

                        <button
                          onClick={() =>
                            setCurrentPage((p) =>
                              Math.min(
                                Math.ceil(filteredReports.length / PER_PAGE),
                                p + 1,
                              ),
                            )
                          }
                          disabled={
                            currentPage ===
                            Math.ceil(filteredReports.length / PER_PAGE)
                          }
                          className={`inline-flex items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-medium ${
                            currentPage === Math.ceil(filteredReports.length / PER_PAGE)
                              ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                              : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          Selanjutnya →
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Quick Tips */}
              <div
                className="mt-12 rounded-2xl p-6 border"
                style={{
                  backgroundColor: darkMode ? "rgba(2,132,199,0.1)" : `${PRIMARY_COLOR}15`,
                  borderColor: darkMode ? "rgba(2,132,199,0.3)" : `${PRIMARY_COLOR}30`,
                }}
              >
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <BellIcon
                    className="w-5 h-5"
                    style={{ color: PRIMARY_COLOR }}
                  />
                  Tips Melapor
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/80 dark:bg-slate-800/80 p-4 rounded-xl">
                    <div
                      className="inline-flex p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 mb-3"
                      style={{ color: PRIMARY_COLOR }}
                    >
                      <MapPinIcon className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-slate-800 dark:text-white mb-2">
                      Sertakan Lokasi
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Pastikan lokasi yang dilaporkan jelas dan spesifik
                    </p>
                  </div>
                  <div className="bg-white/80 dark:bg-slate-800/80 p-4 rounded-xl">
                    <div className="inline-flex p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 mb-3">
                      <PhotoIcon className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-slate-800 dark:text-white mb-2">
                      Tambahkan Foto
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Unggah foto sebagai bukti untuk mempercepat proses
                    </p>
                  </div>
                  <div className="bg-white/80 dark:bg-slate-800/80 p-4 rounded-xl">
                    <div className="inline-flex p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 mb-3">
                      <DocumentTextIcon className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold text-slate-800 dark:text-white mb-2">
                      Deskripsi Detail
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Jelaskan masalah secara lengkap untuk memudahkan
                      penanganan
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Form Modal (Create & Edit) */}
      {showForm && (
        <ReportFormModal
          ref={formModalRef}
          title={formMode === "edit" ? "Edit Laporan" : "Buat Laporan Baru"}
          formData={formData}
          categories={categories}
          errors={formErrors}
          loading={formLoading}
          onChange={handleFormChange}
          onImageUpload={handleImageUpload}
          onRemoveImage={handleRemoveImage}
          onCancel={handleCancelForm}
          onSubmit={submitForm}
          mode={formMode}
          primaryColor={PRIMARY_COLOR}
          primaryDark={PRIMARY_DARK}
        />
      )}

      {/* View Report Details Modal */}
      {viewingReport && (
        <ReportDetailModal
          ref={detailModalRef}
          report={viewingReport}
          categories={categories}
          responses={responses}
          loadingResponses={loadingResponses}
          onClose={() => {
            setViewingReport(null);
            setResponses([]);
          }}
          primaryColor={PRIMARY_COLOR}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <ConfirmModal
          ref={confirmModalRef}
          title="Hapus Laporan"
          description={`Yakin ingin menghapus laporan "${deleting.title}"? Tindakan ini tidak dapat dibatalkan.`}
          confirmLabel={deletingLoading ? "Menghapus..." : "Ya, Hapus"}
          onCancel={() => setDeleting(null)}
          onConfirm={doDelete}
          loading={deletingLoading}
          type="delete"
          primaryColor={PRIMARY_COLOR}
          primaryDark={PRIMARY_DARK}
        />
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <ConfirmModal
          ref={logoutModalRef}
          title="Konfirmasi Logout"
          description="Apakah Anda yakin ingin keluar dari akun?"
          confirmLabel={loadingLogout ? "Keluar..." : "Ya, Logout"}
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={doLogout}
          loading={loadingLogout}
          type="logout"
          primaryColor={PRIMARY_COLOR}
          primaryDark={PRIMARY_DARK}
        />
      )}

      {/* Custom CSS */}
      <style>{`
        @keyframes slideDown { from { opacity: 0; transform: translateY(-10px);} to { opacity: 1; transform: translateY(0);} }
        .animate-slideDown { animation: slideDown 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0;} to { opacity: 1;} }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        .line-clamp-1 { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; }
        .line-clamp-2 { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
      `}</style>
    </div>
  );
}

/* --------------------------
   Report Form Modal Component (create & edit)
   -------------------------- */
const ReportFormModal = React.forwardRef(function ReportFormModal({
  title,
  formData,
  categories,
  errors = {},
  loading = false,
  onChange,
  onImageUpload,
  onRemoveImage,
  onCancel,
  onSubmit,
  mode = "create",
  primaryColor,
  primaryDark,
}, ref) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  // Handler untuk klik di dalam modal (mencegah penutupan)
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 p-4 animate-fadeIn backdrop-blur-sm">
      <div
        ref={ref}
        onClick={handleModalClick}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit}>
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div
                  className="inline-flex p-3 rounded-2xl text-white mb-4"
                  style={{ backgroundColor: primaryColor }}
                >
                  <DocumentTextIcon className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{title}</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  Isi formulir dengan detail untuk laporan yang efektif
                </p>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Judul Laporan <span className="text-red-500">*</span>
                </label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={onChange}
                  className={`w-full px-5 py-3.5 rounded-xl border text-base focus:outline-none focus:ring-3 focus:border-transparent bg-white dark:bg-slate-700 text-slate-800 dark:text-white ${
                    errors.title
                      ? "border-red-400 dark:border-red-600 ring-3 ring-red-500/30"
                      : "border-slate-300 dark:border-slate-600"
                  }`}
                  style={{ focusRingColor: primaryColor }}
                  placeholder="Contoh: Jalan Rusak di Jl. Merdeka"
                  required
                />
                {errors.title && (
                  <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                    {Array.isArray(errors.title)
                      ? errors.title.join(" ")
                      : errors.title}
                  </p>
                )}
              </div>

              {/* Category and Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={onChange}
                    className={`w-full px-5 py-3.5 rounded-xl border text-base focus:outline-none focus:ring-3 focus:border-transparent bg-white dark:bg-slate-700 text-slate-800 dark:text-white ${
                      errors.category_id
                        ? "border-red-400 dark:border-red-600 ring-3 ring-red-500/30"
                        : "border-slate-300 dark:border-slate-600"
                    }`}
                    style={{ focusRingColor: primaryColor }}
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.category_id && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                      {Array.isArray(errors.category_id)
                        ? errors.category_id.join(" ")
                        : errors.category_id}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Lokasi <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      name="location"
                      value={formData.location}
                      onChange={onChange}
                      className={`w-full pl-12 pr-4 py-3.5 rounded-xl border text-base focus:outline-none focus:ring-3 focus:border-transparent bg-white dark:bg-slate-700 text-slate-800 dark:text-white ${
                        errors.location
                          ? "border-red-400 dark:border-red-600 ring-3 ring-red-500/30"
                          : "border-slate-300 dark:border-slate-600"
                      }`}
                      style={{ focusRingColor: primaryColor }}
                      placeholder="Jl. Merdeka No. 123, Kota Bandung"
                      required
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                      <MapPinIcon className="w-5 h-5" />
                    </div>
                  </div>
                  {errors.location && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                      {Array.isArray(errors.location)
                        ? errors.location.join(" ")
                        : errors.location}
                    </p>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Deskripsi Lengkap <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={onChange}
                  rows="5"
                  className={`w-full px-5 py-3.5 rounded-xl border text-base focus:outline-none focus:ring-3 focus:border-transparent bg-white dark:bg-slate-700 text-slate-800 dark:text-white ${
                    errors.description
                      ? "border-red-400 dark:border-red-600 ring-3 ring-red-500/30"
                      : "border-slate-300 dark:border-slate-600"
                  }`}
                  style={{ focusRingColor: primaryColor }}
                  placeholder="Jelaskan secara detail masalah yang Anda laporkan, kapan terjadi, dan dampaknya..."
                  required
                />
                {errors.description && (
                  <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                    {Array.isArray(errors.description)
                      ? errors.description.join(" ")
                      : errors.description}
                  </p>
                )}
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Unggah Foto (Opsional)
                </label>
                <div className="space-y-4">
                  {formData.imagePreview ? (
                    <div className="relative">
                      <img
                        src={formData.imagePreview}
                        alt="Preview"
                        className="w-full max-h-64 object-cover rounded-xl border-2 border-slate-300 dark:border-slate-600"
                        onError={(e) => {
                          console.error("Error loading image:", formData.imagePreview);
                          e.target.src = "https://via.placeholder.com/400x200?text=Gambar+Tidak+Tersedia";
                        }}
                      />
                      <button
                        type="button"
                        onClick={onRemoveImage}
                        className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-700/90 backdrop-blur-sm text-red-600 dark:text-red-400 rounded-full hover:bg-white dark:hover:bg-slate-600 shadow-lg"
                        aria-label="Hapus foto"
                      >
                        <XCircleIcon className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <div className="border-3 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-8 text-center hover:border-blue-400 transition-colors bg-slate-50/50 dark:bg-slate-700/50">
                      <PhotoIcon className="w-16 h-16 text-slate-400 dark:text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-600 dark:text-slate-300 mb-2 font-medium">
                        Seret & lepas file gambar di sini
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                        Format: JPG, PNG (Maksimal 5MB)
                      </p>
                      <label className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium cursor-pointer transition-colors shadow-sm">
                        <PhotoIcon className="w-5 h-5" />
                        Pilih File dari Komputer
                        <input
                          type="file"
                          accept="image/*"
                          onChange={onImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}
                  {mode === "edit" &&
                    formData.imagePreview &&
                    !formData.image && (
                      <div className="text-sm text-slate-500 dark:text-slate-400 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg border border-blue-100 dark:border-blue-800">
                        <p
                          className="font-medium"
                          style={{ color: primaryColor }}
                        >
                          Foto saat ini akan tetap digunakan jika tidak diubah.
                        </p>
                        <p className="mt-1">
                          Unggah foto baru untuk mengganti foto yang ada.
                        </p>
                      </div>
                    )}
                </div>
                {errors.image && (
                  <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                    {Array.isArray(errors.image)
                      ? errors.image.join(" ")
                      : errors.image}
                  </p>
                )}
              </div>

              {/* Latitude & Longitude (Optional) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Latitude (Opsional)
                  </label>
                  <input
                    name="latitude"
                    value={formData.latitude}
                    onChange={onChange}
                    className="w-full px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white text-base focus:outline-none focus:ring-3 focus:border-transparent"
                    style={{ focusRingColor: primaryColor }}
                    placeholder="Contoh: -6.200000"
                  />
                  {errors.latitude && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                      {Array.isArray(errors.latitude)
                        ? errors.latitude.join(" ")
                        : errors.latitude}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Longitude (Opsional)
                  </label>
                  <input
                    name="longitude"
                    value={formData.longitude}
                    onChange={onChange}
                    className="w-full px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white text-base focus:outline-none focus:ring-3 focus:border-transparent"
                    style={{ focusRingColor: primaryColor }}
                    placeholder="Contoh: 106.816666"
                  />
                  {errors.longitude && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                      {Array.isArray(errors.longitude)
                        ? errors.longitude.join(" ")
                        : errors.longitude}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 py-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-3xl">
            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3.5 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                style={{ backgroundColor: primaryColor }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = primaryDark)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = primaryColor)
                }
              >
                {loading ? (
                  <span className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    {mode === "edit" ? "Menyimpan..." : "Mengirim..."}
                  </span>
                ) : mode === "edit" ? (
                  "Simpan Perubahan"
                ) : (
                  "Kirim Laporan"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
});

/* --------------------------
   Report Detail Modal Component
   -------------------------- */
const ReportDetailModal = React.forwardRef(function ReportDetailModal({
  report,
  categories,
  responses = [],
  loadingResponses = false,
  onClose,
  primaryColor,
}, ref) {
  const category = categories.find(
    (c) => Number(c.id) === Number(report.category_id),
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "baru":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800";
      case "proses":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800";
      case "selesai":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400 border border-gray-200 dark:border-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Handler untuk klik di dalam modal (mencegah penutupan)
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 p-4 animate-fadeIn backdrop-blur-sm">
      <div
        ref={ref}
        onClick={handleModalClick}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div
                className="inline-flex p-3 rounded-2xl text-white mb-4"
                style={{ backgroundColor: primaryColor }}
              >
                <EyeIcon className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                Detail Laporan
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Informasi lengkap dan tanggapan dari petugas
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="space-y-8">
            {/* Report Header */}
            <div
              className="p-6 rounded-2xl border"
              style={{
                backgroundColor: `${primaryColor}15`,
                borderColor: `${primaryColor}30`,
              }}
            >
              <h4 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
                {report.title}
              </h4>
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600">
                  <TagIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  <span className="font-medium text-slate-800 dark:text-white">
                    {category?.name || "Umum"}
                  </span>
                </div>
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium ${getStatusColor(report.status)}`}
                >
                  <span className="capitalize">{report.status}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600">
                  <MapPinIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  <span className="text-slate-800 dark:text-white">{report.location || "Lokasi tidak tersedia"}</span>
                </div>
              </div>
            </div>

            {/* Report Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {/* Description */}
                <div>
                  <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
                    Deskripsi
                  </h5>
                  <div className="bg-slate-50 dark:bg-slate-700/50 p-6 rounded-xl border border-slate-200 dark:border-slate-600">
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {report.description}
                    </p>
                  </div>
                </div>

                {/* Responses */}
                <div>
                  <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide flex items-center gap-2">
                    <ChatBubbleLeftRightIcon className="w-5 h-5" />
                    Tanggapan Petugas
                  </h5>

                  {loadingResponses ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div
                          className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto mb-4"
                          style={{ borderColor: primaryColor }}
                        ></div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Memuat tanggapan...
                        </p>
                      </div>
                    </div>
                  ) : responses.length > 0 ? (
                    <div className="space-y-4">
                      {responses.map((response, idx) => (
                        <div
                          key={idx}
                          className="p-5 rounded-xl border"
                          style={{
                            backgroundColor: `${primaryColor}10`,
                            borderColor: `${primaryColor}20`,
                          }}
                        >
                          <div className="flex items-start gap-4">
                            <div
                              className="p-3 rounded-xl bg-white dark:bg-slate-700 border"
                              style={{ borderColor: `${primaryColor}30` }}
                            >
                              <UserCircleIcon
                                className="w-6 h-6"
                                style={{ color: primaryColor }}
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                  <span className="font-bold text-slate-800 dark:text-white">
                                    Petugas
                                  </span>
                                  <span className="text-sm text-slate-500 dark:text-slate-400 ml-3">
                                    {formatDate(response.created_at)}
                                  </span>
                                </div>
                                <div
                                  className="text-xs px-3 py-1 rounded-full"
                                  style={{
                                    backgroundColor: `${primaryColor}20`,
                                    color: primaryColor,
                                  }}
                                >
                                  Respon
                                </div>
                              </div>
                              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                {response.message}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-slate-50 dark:bg-slate-700/50 p-8 rounded-xl border border-slate-200 dark:border-slate-600 text-center">
                      <ChatBubbleLeftRightIcon className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-600 dark:text-slate-300 font-medium">
                        Belum ada tanggapan dari petugas
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                        Petugas akan merespon laporan Anda secepatnya
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Image */}
                {report.image && (
                  <div>
                    <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
                      Foto Bukti
                    </h5>
                    <div className="border border-slate-200 dark:border-slate-600 rounded-xl overflow-hidden shadow-sm">
                      <img
                        src={`${process.env.REACT_APP_API_URL || window.location.origin}/storage/${report.image}`}
                        alt="Lampiran laporan"
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/400x200?text=Gambar+Tidak+Tersedia";
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Timeline Info */}
                <div>
                  <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
                    Timeline
                  </h5>
                  <div className="bg-slate-50 dark:bg-slate-700/50 p-5 rounded-xl border border-slate-200 dark:border-slate-600 space-y-4">
                    <div className="flex items-start gap-3">
                      <div
                        className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30"
                        style={{ color: primaryColor }}
                      >
                        <CalendarIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Dibuat</div>
                        <div className="font-medium text-slate-800 dark:text-white">
                          {formatDate(report.created_at)}
                        </div>
                      </div>
                    </div>
                    {report.updated_at !== report.created_at && (
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                          <ClockIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Diperbarui
                          </div>
                          <div className="font-medium text-slate-800 dark:text-white">
                            {formatDate(report.updated_at)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Report ID */}
                <div>
                  <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
                    Informasi
                  </h5>
                  <div className="bg-slate-50 dark:bg-slate-700/50 p-5 rounded-xl border border-slate-200 dark:border-slate-600 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 dark:text-slate-400">ID Laporan</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-white">
                        #{report.id}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Status</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-3xl">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

/* --------------------------
   Confirm Modal Component
   -------------------------- */
const ConfirmModal = React.forwardRef(function ConfirmModal({
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
  loading = false,
  type = "delete",
  primaryColor,
  primaryDark,
}, ref) {
  const getIcon = () => {
    switch (type) {
      case "delete":
        return <TrashIcon className="w-6 h-6" />;
      case "logout":
        return (
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        );
      default:
        return <ExclamationTriangleIcon className="w-6 h-6" />;
    }
  };

  // Handler untuk klik di dalam modal (mencegah penutupan)
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 p-4 animate-fadeIn backdrop-blur-sm">
      <div
        ref={ref}
        onClick={handleModalClick}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md p-8"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
            {getIcon()}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{title}</h3>
            <p className="text-slate-600 dark:text-slate-400 mt-2">{description}</p>
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <button
            onClick={onCancel}
            className="px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-6 py-3.5 rounded-xl bg-white dark:bg-slate-700 border border-red-300 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-600 dark:hover:bg-red-700 hover:text-white dark:hover:text-white font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {loading ? (
              <span className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600 dark:border-red-400"></div>
                Memproses...
              </span>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
});