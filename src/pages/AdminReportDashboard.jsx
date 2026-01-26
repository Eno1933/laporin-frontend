// src/pages/AdminReportDashboard.jsx
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import {
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  TagIcon,
  ArrowsUpDownIcon,
  CalendarIcon,
  ClockIcon,
  UserCircleIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";

/**
 * AdminReportDashboard
 * - Admin mengelola semua laporan dari user
 * - Bisa filter berdasarkan status, kategori, dll
 * - Bisa ubah status laporan (baru → proses → selesai)
 * - Bisa lihat detail, tambahkan respon, dan hapus laporan
 * - Modal untuk change status, view details, delete confirmation
 */

export default function AdminReportDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar_collapsed');
    return saved === 'true';
  });

  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // search & filter
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterDate, setFilterDate] = useState(""); // "today", "week", "month"

  // pagination
  const PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // View details modal
  const [viewingReport, setViewingReport] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [newResponse, setNewResponse] = useState("");

  // Change status modal
  const [changingStatus, setChangingStatus] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [changingStatusLoading, setChangingStatusLoading] = useState(false);

  // Delete confirmation
  const [deleting, setDeleting] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  // Bulk delete
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Logout modal
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  const adminName = Cookies.get("user_name") || "Admin";

  // Simpan sidebar collapsed state ke localStorage
  useEffect(() => {
    localStorage.setItem('sidebar_collapsed', sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  useEffect(() => {
    fetchData();
  }, []);

  // auto-hide message after 4s
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, [message]);

  useEffect(() => {
    // reset page to 1 when filter changes
    setCurrentPage(1);
  }, [search, filterStatus, filterCategory, filterDate]);

  async function fetchData() {
    setLoading(true);
    try {
      // Fetch reports
      const reportsResp = await api.get("/reports");
      if (reportsResp?.data?.status) {
        setReports(reportsResp.data.data || []);
      } else {
        setReports([]);
      }

      // Fetch categories for filter
      const categoriesResp = await api.get("/categories");
      if (categoriesResp?.data?.status) {
        setCategories(categoriesResp.data.data || []);
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.error("fetch data error:", err);
      setReports([]);
      setCategories([]);
      setMessage({
        text: "Gagal memuat data. Cek koneksi API.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  // Filter reports
  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      search === "" ||
      (report.title && report.title.toLowerCase().includes(search.toLowerCase())) ||
      (report.description && report.description.toLowerCase().includes(search.toLowerCase())) ||
      (report.location && report.location.toLowerCase().includes(search.toLowerCase())) ||
      (report.user?.name && report.user.name.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = filterStatus === "" || report.status === filterStatus;
    const matchesCategory = filterCategory === "" || report.category_id?.toString() === filterCategory;

    // Date filtering
    const matchesDate = (() => {
      if (!filterDate) return true;
      const reportDate = new Date(report.created_at);
      const today = new Date();
      
      switch(filterDate) {
        case "today":
          return reportDate.toDateString() === today.toDateString();
        case "week":
          const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          return reportDate >= oneWeekAgo;
        case "month":
          const oneMonthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
          return reportDate >= oneMonthAgo;
        default:
          return true;
      }
    })();

    return matchesSearch && matchesStatus && matchesCategory && matchesDate;
  });

  // Pagination calculations
  const totalItems = filteredReports.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * PER_PAGE;
  const paginated = filteredReports.slice(startIndex, startIndex + PER_PAGE);

  // Open view details modal
  async function openViewDetails(report) {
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
      console.warn("Failed to fetch responses:", err);
      setResponses([]);
    } finally {
      setLoadingResponses(false);
    }
  }

  // Submit new response
  async function submitResponse(e) {
    e.preventDefault();
    if (!newResponse.trim() || !viewingReport) return;

    try {
      const resp = await api.post(`/reports/${viewingReport.id}/responses`, {
        message: newResponse
      });
      
      if (resp?.data?.status) {
        setResponses(prev => [...prev, resp.data.data]);
        setNewResponse("");
        setMessage({
          text: "Tanggapan berhasil dikirim.",
          type: "success"
        });
      }
    } catch (err) {
      console.error("Failed to submit response:", err);
      setMessage({
        text: "Gagal mengirim tanggapan.",
        type: "error"
      });
    }
  }

  // Open change status modal
  function openChangeStatus(report) {
    setChangingStatus(report);
    setNewStatus(report.status);
  }

  // Submit status change
  async function submitStatusChange() {
    if (!changingStatus || !newStatus) return;
    
    setChangingStatusLoading(true);
    try {
      const resp = await api.put(`/reports/${changingStatus.id}/status`, {
        status: newStatus
      });
      
      if (resp?.data?.status) {
        setReports(prev => prev.map(r => 
          r.id === changingStatus.id ? { ...r, status: newStatus } : r
        ));
        setMessage({
          text: `Status laporan berhasil diubah menjadi "${newStatus}".`,
          type: "success"
        });
        setChangingStatus(null);
        setNewStatus("");
      }
    } catch (err) {
      console.error("Failed to change status:", err);
      setMessage({
        text: "Gagal mengubah status laporan.",
        type: "error"
      });
    } finally {
      setChangingStatusLoading(false);
    }
  }

  // Confirm delete
  function confirmDelete(report) {
    setDeleting(report);
  }

  // Execute delete
  async function doDelete() {
    if (!deleting) return;
    setDeletingLoading(true);
    try {
      const resp = await api.delete(`/reports/${deleting.id}`);
      if (resp?.data?.status) {
        setReports(prev => prev.filter(r => r.id !== deleting.id));
        setSelectedIds(prev => {
          const next = new Set(prev);
          next.delete(deleting.id);
          return next;
        });
        setMessage({
          text: "Laporan berhasil dihapus.",
          type: "success"
        });
      } else {
        setMessage({
          text: "Gagal menghapus laporan.",
          type: "error"
        });
      }
    } catch (err) {
      console.error("delete error:", err);
      setMessage({
        text: err?.response?.data?.message || "Terjadi error saat menghapus.",
        type: "error"
      });
    } finally {
      setDeletingLoading(false);
      setDeleting(null);
    }
  }

  // Bulk select helpers
  function toggleSelect(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function isAllPageSelected(paginated) {
    if (!paginated.length) return false;
    return paginated.every((r) => selectedIds.has(r.id));
  }

  function toggleSelectAllOnPage(paginated) {
    if (isAllPageSelected(paginated)) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((r) => next.delete(r.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((r) => next.add(r.id));
        return next;
      });
    }
  }

  // Bulk delete
  async function doBulkDelete() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    setDeletingLoading(true);
    try {
      for (const id of ids) {
        try {
          await api.delete(`/reports/${id}`);
        } catch (err) {
          console.warn("bulk delete single failed id:", id, err);
        }
      }
      setReports(prev => prev.filter(r => !ids.includes(r.id)));
      setSelectedIds(new Set());
      setMessage({
        text: `Berhasil menghapus ${ids.length} laporan.`,
        type: "success"
      });
    } catch (err) {
      console.error("bulk delete error:", err);
      setMessage({
        text: "Terjadi error saat menghapus banyak laporan.",
        type: "error"
      });
    } finally {
      setDeletingLoading(false);
    }
  }

  // Logout function
  async function doLogout() {
    setLoadingLogout(true);
    setMessage(null);
    try {
      await api.post("/logout");
      Cookies.remove("token");
      Cookies.remove("user_role");
      Cookies.remove("user_name");
      setMessage({
        text: "Logout berhasil — mengalihkan ke login...",
        type: "success"
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
    } catch (err) {
      console.error("logout error:", err);
      setMessage({
        text: "Gagal logout — coba lagi.",
        type: "error"
      });
    } finally {
      setLoadingLogout(false);
      setShowLogoutModal(false);
    }
  }

  // Helper functions
  const getStatusColor = (status) => {
    switch (status) {
      case "baru": return "bg-blue-100 text-blue-700";
      case "proses": return "bg-yellow-100 text-yellow-700";
      case "selesai": return "bg-green-100 text-green-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const formatShortDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Statistics
  const stats = {
    total: reports.length,
    baru: reports.filter(r => r.status === 'baru').length,
    proses: reports.filter(r => r.status === 'proses').length,
    selesai: reports.filter(r => r.status === 'selesai').length,
    today: reports.filter(r => {
      const reportDate = new Date(r.created_at);
      const today = new Date();
      return reportDate.toDateString() === today.toDateString();
    }).length
  };

  // Render page numbers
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
          className={`px-3 py-1 rounded-md text-sm ${1 === currentPage ? "bg-blue-100 text-blue-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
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
          className={`px-3 py-1 rounded-md text-sm ${i === currentPage ? "bg-blue-100 text-blue-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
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
          className={`px-3 py-1 rounded-md text-sm ${totalPages === currentPage ? "bg-blue-100 text-blue-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex">
        <Sidebar 
          sidebarOpen={sidebarOpen} 
          onLogout={() => setShowLogoutModal(true)}
          collapsed={sidebarCollapsed}
          onCollapseChange={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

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
                    <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                      <DocumentTextIcon className="w-6 h-6" />
                    </div>
                    <span>Kelola Laporan</span>
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">Kelola semua laporan dari pengguna.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {/* Search */}
                  <div className="relative flex-1">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari laporan, pengguna, lokasi..."
                      className="pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>

                  <button
                    onClick={fetchData}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-medium shadow-md hover:shadow-lg transition-all"
                  >
                    <ArrowPathIcon className="w-4 h-4" />
                    Refresh
                  </button>
                </div>
              </div>

              {/* Message */}
              {message && (
                <div className="mb-4">
                  <div className={`inline-flex items-center gap-3 px-4 py-3 rounded-xl border text-sm shadow-sm ${
                    message.type === 'success' 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-200' 
                      : 'bg-gradient-to-r from-rose-50 to-red-50 text-rose-700 border-rose-200'
                  }`}>
                    {message.type === 'success' ? (
                      <CheckCircleIcon className="w-5 h-5" />
                    ) : (
                      <ExclamationTriangleIcon className="w-5 h-5" />
                    )}
                    <span>{message.text}</span>
                    <button
                      className="ml-3 text-slate-400 hover:text-slate-600"
                      onClick={() => setMessage(null)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Total Laporan</p>
                      <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <DocumentTextIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Baru</p>
                      <p className="text-2xl font-bold text-slate-800">{stats.baru}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <ClockIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Diproses</p>
                      <p className="text-2xl font-bold text-slate-800">{stats.proses}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-yellow-50 text-yellow-600">
                      <ArrowsUpDownIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Selesai</p>
                      <p className="text-2xl font-bold text-slate-800">{stats.selesai}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-green-50 text-green-600">
                      <CheckCircleIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Hari Ini</p>
                      <p className="text-2xl font-bold text-slate-800">{stats.today}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                      <CalendarIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2">Status</label>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Semua Status</option>
                      <option value="baru">Baru</option>
                      <option value="proses">Diproses</option>
                      <option value="selesai">Selesai</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2">Kategori</label>
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Semua Kategori</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2">Tanggal</label>
                    <select
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Semua Tanggal</option>
                      <option value="today">Hari Ini</option>
                      <option value="week">Minggu Ini</option>
                      <option value="month">Bulan Ini</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        setSearch("");
                        setFilterStatus("");
                        setFilterCategory("");
                        setFilterDate("");
                      }}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium"
                    >
                      Reset Filter
                    </button>
                  </div>
                </div>
              </div>

              {/* Table area */}
              <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">Daftar Laporan</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Menampilkan {paginated.length} dari {filteredReports.length} laporan
                    </p>
                  </div>
                  
                  <div className="mt-2 md:mt-0 flex items-center gap-2">
                    {selectedIds.size > 0 && (
                      <button
                        onClick={doBulkDelete}
                        disabled={deletingLoading}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white text-sm disabled:opacity-50"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Hapus Terpilih ({selectedIds.size})
                        {deletingLoading && (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                      <p className="text-sm text-slate-500">Memuat data laporan...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                              <input
                                type="checkbox"
                                checked={isAllPageSelected(paginated)}
                                onChange={() => toggleSelectAllOnPage(paginated)}
                                className="w-4 h-4"
                                aria-label="Select all on page"
                              />
                            </th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">No.</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Judul & Pengguna</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Kategori</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Tanggal</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginated.length === 0 ? (
                            <tr>
                              <td colSpan="7" className="py-12 text-center">
                                <div className="flex flex-col items-center justify-center">
                                  <DocumentTextIcon className="w-16 h-16 text-slate-300 mb-4" />
                                  <p className="text-sm text-slate-500">Tidak ada laporan yang ditemukan.</p>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            paginated.map((report, idx) => (
                              <tr key={report.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-4">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.has(report.id)}
                                    onChange={() => toggleSelect(report.id)}
                                    className="w-4 h-4"
                                    aria-label={`Select report ${report.title}`}
                                  />
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-600 font-medium">
                                  {startIndex + idx + 1}
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                                      <DocumentTextIcon className="w-4 h-4" />
                                    </div>
                                    <div>
                                      <div className="font-medium text-slate-800">{report.title}</div>
                                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                        <UserCircleIcon className="w-3 h-3" />
                                        {report.user?.name || 'Tidak diketahui'}
                                      </div>
                                      {report.location && (
                                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                          <MapPinIcon className="w-3 h-3" />
                                          {report.location}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs">
                                    <TagIcon className="w-3 h-3" />
                                    {report.category?.name || 'Tidak ada'}
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                                    <span className="capitalize">{report.status}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-500">
                                  <div className="flex flex-col">
                                    <span>{formatShortDate(report.created_at)}</span>
                                    <span className="text-xs text-slate-400">ID: {report.id}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => openViewDetails(report)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm transition-colors"
                                      title="Lihat Detail"
                                    >
                                      <EyeIcon className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => openChangeStatus(report)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 text-blue-700 text-sm transition-colors"
                                      title="Ubah Status"
                                    >
                                      <PencilSquareIcon className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => confirmDelete(report)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 text-sm transition-colors"
                                      title="Hapus Laporan"
                                    >
                                      <TrashIcon className="w-4 h-4" />
                                    </button>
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
                          <strong className="text-slate-800">{totalItems}</strong> laporan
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

      {/* View Details Modal */}
      {viewingReport && (
        <ReportDetailModal
          report={viewingReport}
          responses={responses}
          loadingResponses={loadingResponses}
          newResponse={newResponse}
          setNewResponse={setNewResponse}
          onSubmitResponse={submitResponse}
          onClose={() => {
            setViewingReport(null);
            setResponses([]);
            setNewResponse("");
          }}
        />
      )}

      {/* Change Status Modal */}
      {changingStatus && (
        <ChangeStatusModal
          report={changingStatus}
          currentStatus={newStatus}
          setCurrentStatus={setNewStatus}
          loading={changingStatusLoading}
          onCancel={() => {
            setChangingStatus(null);
            setNewStatus("");
          }}
          onSubmit={submitStatusChange}
        />
      )}

      {/* Delete Confirm */}
      {deleting && (
        <ModalConfirm
          title="Hapus Laporan"
          description={`Yakin ingin menghapus laporan "${deleting.title}"? Aksi ini tidak dapat dibatalkan.`}
          confirmLabel={deletingLoading ? "Menghapus..." : "Ya, Hapus"}
          onCancel={() => setDeleting(null)}
          onConfirm={doDelete}
          loading={deletingLoading}
          type="delete"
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
          type="logout"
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
      `}</style>
    </div>
  );
}

/* --------------------------
   Report Detail Modal Component
   -------------------------- */
function ReportDetailModal({
  report,
  responses = [],
  loadingResponses = false,
  newResponse,
  setNewResponse,
  onSubmitResponse,
  onClose
}) {
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "baru": return "bg-blue-100 text-blue-700 border border-blue-200";
      case "proses": return "bg-yellow-100 text-yellow-700 border border-yellow-200";
      case "selesai": return "bg-green-100 text-green-700 border border-green-200";
      default: return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-slate-800">Detail Laporan</h3>
              <p className="text-sm text-slate-500 mt-1">Informasi lengkap laporan dan tanggapan</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Report Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Report Header */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                <h4 className="text-lg font-bold text-slate-800 mb-2">{report.title}</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(report.status)}`}>
                    <span className="capitalize">{report.status}</span>
                  </div>
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm">
                    <TagIcon className="w-3 h-3" />
                    {report.category?.name || 'Tidak ada'}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <UserCircleIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-slate-700">Pelapor</div>
                      <div className="text-sm text-slate-600">{report.user?.name || 'Tidak diketahui'}</div>
                    </div>
                  </div>
                  
                  {report.location && (
                    <div className="flex items-start gap-3">
                      <MapPinIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium text-slate-700">Lokasi</div>
                        <div className="text-sm text-slate-600">{report.location}</div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start gap-3">
                    <CalendarIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-slate-700">Dibuat</div>
                      <div className="text-sm text-slate-600">{formatDate(report.created_at)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h5 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Deskripsi</h5>
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                  <p className="text-slate-700 whitespace-pre-line">{report.description}</p>
                </div>
              </div>

              {/* Image */}
              {report.image && (
                <div>
                  <h5 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Foto Bukti</h5>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <img
                      src={`${process.env.REACT_APP_API_URL}/storage/${report.image}`}
                      alt="Bukti laporan"
                      className="w-full h-64 object-cover"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/600x300?text=Gambar+Tidak+Tersedia";
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Responses */}
            <div className="space-y-6">
              {/* Add Response */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h5 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Kirim Tanggapan</h5>
                <form onSubmit={onSubmitResponse}>
                  <textarea
                    value={newResponse}
                    onChange={(e) => setNewResponse(e.target.value)}
                    rows="4"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Tulis tanggapan untuk laporan ini..."
                    required
                  />
                  <button
                    type="submit"
                    className="mt-3 w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white text-sm font-medium"
                  >
                    Kirim Tanggapan
                  </button>
                </form>
              </div>

              {/* Responses List */}
              <div>
                <h5 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide flex items-center gap-2">
                  <ChatBubbleLeftRightIcon className="w-4 h-4" />
                  Tanggapan ({responses.length})
                </h5>
                
                {loadingResponses ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                    <p className="text-sm text-slate-500">Memuat tanggapan...</p>
                  </div>
                ) : responses.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {responses.map((response, idx) => (
                      <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="flex items-start gap-3">
                          <UserCircleIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <div className="font-medium text-slate-800">Petugas</div>
                                <div className="text-xs text-slate-500">{formatDate(response.created_at)}</div>
                              </div>
                              <div className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                                Respon
                              </div>
                            </div>
                            <p className="text-sm text-slate-700">{response.message}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
                    <ChatBubbleLeftRightIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-500">Belum ada tanggapan</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6 pt-6 border-t border-slate-200">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------
   Change Status Modal Component
   -------------------------- */
function ChangeStatusModal({
  report,
  currentStatus,
  setCurrentStatus,
  loading = false,
  onCancel,
  onSubmit
}) {
  const statusOptions = [
    { value: 'baru', label: 'Baru', color: 'bg-blue-100 text-blue-700' },
    { value: 'proses', label: 'Diproses', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'selesai', label: 'Selesai', color: 'bg-green-100 text-green-700' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Ubah Status Laporan</h3>
            <p className="text-sm text-slate-500 mt-1">"{report.title}"</p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-medium text-slate-700 mb-3">Pilih Status Baru</label>
          <div className="grid grid-cols-3 gap-3">
            {statusOptions.map(option => (
              <button
                key={option.value}
                type="button"
                onClick={() => setCurrentStatus(option.value)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  currentStatus === option.value 
                    ? `${option.color} border-blue-500` 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-medium capitalize">{option.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <button 
            type="button" 
            onClick={onCancel} 
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
          >
            Batal
          </button>
          <button 
            type="button"
            onClick={onSubmit}
            disabled={loading}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Menyimpan...
              </span>
            ) : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------
   ModalConfirm Component (reuse from CategoryDashboard)
   -------------------------- */
function ModalConfirm({ title, description, confirmLabel = "Yes", onCancel, onConfirm, loading = false, type = "delete" }) {
  
  const getIcon = () => {
    switch (type) {
      case 'delete':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        );
      case 'logout':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
    }
  };

  const getIconColor = () => {
    switch (type) {
      case 'delete':
        return 'bg-rose-50 text-rose-600';
      case 'logout':
        return 'bg-amber-50 text-amber-600';
      default:
        return 'bg-blue-50 text-blue-600';
    }
  };

  const getButtonColor = () => {
    switch (type) {
      case 'delete':
        return 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700';
      case 'logout':
        return 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700';
      default:
        return 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2 rounded-lg ${getIconColor()}`}>
            {getIcon()}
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
            className={`px-5 py-2.5 rounded-lg ${getButtonColor()} text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed`}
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