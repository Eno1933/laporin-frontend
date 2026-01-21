// src/pages/CategoryDashboard.jsx
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  TagIcon,
  FunnelIcon,
  ArrowsUpDownIcon,
  CalendarIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

/**
 * CategoryDashboard
 * - List, create, update, delete categories
 * - Modal for create/edit, modal confirm for delete
 * - Bulk select + bulk delete added
 * - Message auto-hide after few seconds
 * - Logout confirmation modal triggered from Sidebar
 */

export default function CategoryDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar_collapsed');
    return saved === 'true';
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // search / UI
  const [search, setSearch] = useState("");

  // pagination
  const PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // Form modal (create / edit)
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [formName, setFormName] = useState("");

  // Delete confirmation (single)
  const [deleting, setDeleting] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  // Bulk delete
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [deletingMultiple, setDeletingMultiple] = useState(null);
  const [deletingMultipleLoading, setDeletingMultipleLoading] = useState(false);

  // Logout modal & loading
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  const adminName = Cookies.get("user_name") || "Admin";

  // Simpan sidebar collapsed state ke localStorage
  useEffect(() => {
    localStorage.setItem('sidebar_collapsed', sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  useEffect(() => {
    fetchCategories();
  }, []);

  // auto-hide message after 4s
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, [message]);

  useEffect(() => {
    // reset page to 1 when search or total categories change
    setCurrentPage(1);
  }, [search, categories.length]);

  async function fetchCategories() {
    setLoading(true);
    try {
      const resp = await api.get("/categories");
      if (resp?.data?.status) {
        setCategories(resp.data.data || []);
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.error("fetch categories error:", err);
      setCategories([]);
      setMessage({
        text: "Gagal memuat kategori. Cek koneksi API.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  // open create modal
  function openCreate() {
    setEditing(null);
    setFormName("");
    setFormErrors({});
    setShowForm(true);
  }

  // open edit modal
  function openEdit(category) {
    setEditing(category);
    setFormName(category.name || "");
    setFormErrors({});
    setShowForm(true);
  }

  async function submitForm(e) {
    e?.preventDefault();
    setFormLoading(true);
    setFormErrors({});
    try {
      if (editing) {
        const resp = await api.put(`/categories/${editing.id}`, { name: formName });
        if (resp?.data?.status) {
          setCategories((prev) =>
            prev.map((c) => (c.id === editing.id ? resp.data.data : c))
          );
          setMessage({
            text: "Kategori berhasil diperbarui.",
            type: "success"
          });
          setShowForm(false);
        } else {
          setMessage({
            text: "Gagal memperbarui kategori.",
            type: "error"
          });
        }
      } else {
        const resp = await api.post("/categories", { name: formName });
        if (resp?.data?.status) {
          setCategories((prev) => [resp.data.data, ...prev]);
          setMessage({
            text: "Kategori berhasil ditambahkan.",
            type: "success"
          });
          setShowForm(false);
        } else {
          setMessage({
            text: "Gagal menambahkan kategori.",
            type: "error"
          });
        }
      }
    } catch (err) {
      if (err?.response?.status === 422 && err.response.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else if (err?.response?.data?.message) {
        setMessage({
          text: err.response.data.message,
          type: "error"
        });
      } else {
        setMessage({
          text: "Terjadi error saat menyimpan kategori.",
          type: "error"
        });
      }
      console.error("submitForm error:", err);
    } finally {
      setFormLoading(false);
    }
  }

  function confirmDelete(category) {
    setDeleting(category);
  }

  async function doDelete() {
    if (!deleting) return;
    setDeletingLoading(true);
    try {
      const resp = await api.delete(`/categories/${deleting.id}`);
      if (resp?.data?.status) {
        setCategories((prev) => prev.filter((c) => c.id !== deleting.id));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(deleting.id);
          return next;
        });
        setMessage({
          text: "Kategori berhasil dihapus.",
          type: "success"
        });
      } else {
        setMessage({
          text: "Gagal menghapus kategori.",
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
    return paginated.every((c) => selectedIds.has(c.id));
  }

  function toggleSelectAllOnPage(paginated) {
    if (isAllPageSelected(paginated)) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((c) => next.delete(c.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((c) => next.add(c.id));
        return next;
      });
    }
  }

  function confirmBulkDelete() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setDeletingMultiple(ids);
  }

  async function doBulkDelete() {
    if (!deletingMultiple || deletingMultiple.length === 0) return;
    setDeletingMultipleLoading(true);
    try {
      for (const id of deletingMultiple) {
        try {
          await api.delete(`/categories/${id}`);
        } catch (err) {
          console.warn("bulk delete single failed id:", id, err);
        }
      }
      setCategories((prev) => prev.filter((c) => !deletingMultiple.includes(c.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        deletingMultiple.forEach((id) => next.delete(id));
        return next;
      });
      setMessage({
        text: `Berhasil menghapus ${deletingMultiple.length} kategori.`,
        type: "success"
      });
    } catch (err) {
      console.error("bulk delete error:", err);
      setMessage({
        text: "Terjadi error saat menghapus banyak kategori.",
        type: "error"
      });
    } finally {
      setDeletingMultipleLoading(false);
      setDeletingMultiple(null);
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
      setMessage({
        text: "Logout berhasil — mengalihkan ke login...",
        type: "success"
      });
      // small delay so user sees message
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

  // filtered categories by search
  const filtered = categories.filter((c) =>
    c.name?.toLowerCase().includes(search.trim().toLowerCase())
  );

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
                    <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-white">
                      <TagIcon className="w-6 h-6" />
                    </div>
                    <span>Kelola Kategori</span>
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">Tambahkan, edit, atau hapus kategori produk/layanan.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {/* Search */}
                  <div className="relative flex-1">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari kategori..."
                      className="pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm w-full focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                    <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>

                  <button
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-medium shadow-md hover:shadow-lg transition-all"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Tambah Kategori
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
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Total Kategori</p>
                      <p className="text-2xl font-bold text-slate-800">{categories.length}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                      <TagIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Dipilih</p>
                      <p className="text-2xl font-bold text-slate-800">{selectedIds.size}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Hasil Filter</p>
                      <p className="text-2xl font-bold text-slate-800">{filtered.length}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                      <FunnelIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">Halaman</p>
                      <p className="text-2xl font-bold text-slate-800">{currentPage}/{totalPages}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                      <CalendarIcon className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Table area */}
              <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">Daftar Kategori</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Menampilkan {paginated.length} dari {filtered.length} kategori
                    </p>
                  </div>
                  
                  <div className="mt-2 md:mt-0 flex items-center gap-2">
                    <button
                      onClick={fetchCategories}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm"
                    >
                      <ArrowsUpDownIcon className="w-4 h-4" />
                      Refresh
                    </button>
                    
                    {selectedIds.size > 0 && (
                      <button
                        onClick={confirmBulkDelete}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white text-sm"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Hapus Terpilih ({selectedIds.size})
                      </button>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
                      <p className="text-sm text-slate-500">Memuat data kategori...</p>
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
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Nama Kategori</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Dibuat</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Diperbarui</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginated.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="py-12 text-center">
                                <div className="flex flex-col items-center justify-center">
                                  <TagIcon className="w-16 h-16 text-slate-300 mb-4" />
                                  <p className="text-sm text-slate-500">Tidak ada kategori yang ditemukan.</p>
                                  <button
                                    onClick={openCreate}
                                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white text-sm"
                                  >
                                    <PlusIcon className="w-4 h-4" />
                                    Tambah Kategori Pertama
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            paginated.map((category, idx) => (
                              <tr key={category.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-4">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.has(category.id)}
                                    onChange={() => toggleSelect(category.id)}
                                    className="w-4 h-4"
                                    aria-label={`Select category ${category.name}`}
                                  />
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-600 font-medium">
                                  {startIndex + idx + 1}
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-600">
                                      <TagIcon className="w-4 h-4" />
                                    </div>
                                    <div>
                                      <div className="font-medium text-slate-800">{category.name}</div>
                                      <div className="text-xs text-slate-500">ID: {category.id}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-500">
                                  <div className="flex items-center gap-1">
                                    <CalendarIcon className="w-3 h-3" />
                                    {formatDate(category.created_at)}
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-sm text-slate-500">
                                  <div className="flex items-center gap-1">
                                    <CalendarIcon className="w-3 h-3" />
                                    {formatDate(category.updated_at)}
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => openEdit(category)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm transition-colors"
                                      title="Edit Kategori"
                                    >
                                      <PencilSquareIcon className="w-4 h-4" />
                                      <span className="hidden sm:inline">Edit</span>
                                    </button>
                                    <button
                                      onClick={() => confirmDelete(category)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 text-sm transition-colors"
                                      title="Hapus Kategori"
                                    >
                                      <TrashIcon className="w-4 h-4" />
                                      <span className="hidden sm:inline">Hapus</span>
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
                          <strong className="text-slate-800">{totalItems}</strong> kategori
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

      {/* Form Modal (Create / Edit) */}
      {showForm && (
        <ModalForm
          title={editing ? "Edit Kategori" : "Tambah Kategori"}
          name={formName}
          setName={setFormName}
          errors={formErrors}
          loading={formLoading}
          onCancel={() => setShowForm(false)}
          onSubmit={submitForm}
        />
      )}

      {/* Delete confirm (single) */}
      {deleting && (
        <ModalConfirm
          title="Hapus Kategori"
          description={`Yakin ingin menghapus kategori "${deleting.name}"? Aksi ini tidak dapat dibatalkan.`}
          confirmLabel={deletingLoading ? "Menghapus..." : "Ya, Hapus"}
          onCancel={() => setDeleting(null)}
          onConfirm={doDelete}
          loading={deletingLoading}
          type="delete"
        />
      )}

      {/* Delete confirm (bulk) */}
      {deletingMultiple && (
        <ModalConfirm
          title="Hapus Beberapa Kategori"
          description={`Yakin ingin menghapus ${deletingMultiple.length} kategori terpilih? Aksi ini tidak dapat dibatalkan.`}
          confirmLabel={deletingMultipleLoading ? "Menghapus..." : `Hapus (${deletingMultiple.length})`}
          onCancel={() => setDeletingMultiple(null)}
          onConfirm={doBulkDelete}
          loading={deletingMultipleLoading}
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
   ModalForm Component
   -------------------------- */
function ModalForm({ title, name, setName, errors = {}, loading = false, onCancel, onSubmit }) {
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fadeIn">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500 mt-1">Masukkan nama kategori.</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-medium text-slate-700 mb-2">Nama Kategori *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent ${
              errors.name ? "border-rose-400" : "border-slate-300"
            }`}
            placeholder="Masukkan nama kategori"
            autoFocus
          />
          {errors.name && (
            <p className="mt-2 text-xs text-rose-600">{Array.isArray(errors.name) ? errors.name.join(" ") : errors.name}</p>
          )}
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
            type="submit" 
            disabled={loading} 
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
   ModalConfirm Component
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
        return 'bg-sky-50 text-sky-600';
    }
  };

  const getButtonColor = () => {
    switch (type) {
      case 'delete':
        return 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700';
      case 'logout':
        return 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700';
      default:
        return 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700';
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