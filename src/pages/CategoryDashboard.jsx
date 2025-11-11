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
  ChartBarIcon,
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

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // search / UI
  const [search, setSearch] = useState("");

  // pagination
  const PER_PAGE = 10; // fixed per page
  const [currentPage, setCurrentPage] = useState(1);

  // Form modal (create / edit)
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [editing, setEditing] = useState(null); // category object when editing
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
      setMessage("Gagal memuat kategori. Cek koneksi API.");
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
          setMessage("Kategori berhasil diperbarui.");
          setShowForm(false);
        } else {
          setMessage("Gagal memperbarui kategori.");
        }
      } else {
        const resp = await api.post("/categories", { name: formName });
        if (resp?.data?.status) {
          setCategories((prev) => [resp.data.data, ...prev]);
          setMessage("Kategori berhasil ditambahkan.");
          setShowForm(false);
        } else {
          setMessage("Gagal menambahkan kategori.");
        }
      }
    } catch (err) {
      if (err?.response?.status === 422 && err.response.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else if (err?.response?.data?.message) {
        setMessage(err.response.data.message);
      } else {
        setMessage("Terjadi error saat menyimpan kategori.");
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
        setMessage("Kategori berhasil dihapus.");
      } else {
        setMessage("Gagal menghapus kategori.");
      }
    } catch (err) {
      console.error("delete error:", err);
      setMessage(err?.response?.data?.message || "Terjadi error saat menghapus.");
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
      setMessage(`Berhasil menghapus ${deletingMultiple.length} kategori.`);
    } catch (err) {
      console.error("bulk delete error:", err);
      setMessage("Terjadi error saat menghapus banyak kategori.");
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

  // helper to render page numbers (simple)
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex">
        {/* pass onLogout to show logout modal */}
        <Sidebar sidebarOpen={sidebarOpen} onLogout={() => setShowLogoutModal(true)} />

        <div className="flex-1 md:pl-64">
          <TopBar onToggle={() => setSidebarOpen((s) => !s)} adminName={adminName} />

          <main className="p-6">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold flex items-center gap-3">
                    <ChartBarIcon className="w-6 h-6 text-slate-700" />
                    Kelola Kategori
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">Tambahkan, edit, atau hapus kategori produk/layanan.</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari kategori..."
                      className="pl-10 pr-3 py-2 rounded-lg border bg-white text-sm w-64 focus:outline-none"
                    />
                    <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>

                  <button
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Tambah Kategori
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
                  <h3 className="text-lg font-medium">Daftar Kategori</h3>

                  <div className="flex items-center gap-2">
                    {selectedIds.size > 0 && (
                      <button
                        onClick={confirmBulkDelete}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Hapus Terpilih ({selectedIds.size})
                      </button>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="text-sm text-slate-500">Memuat kategori...</div>
                ) : (
                  <>
                    <div className="flow-root">
                      <ul className="-my-2 divide-y divide-slate-100">
                        {paginated.length === 0 ? (
                          <li className="py-6 text-sm text-slate-500">Tidak ada kategori.</li>
                        ) : (
                          <>
                            {/* Select all checkbox row */}
                            <li className="py-2 flex items-center justify-between border-b">
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={isAllPageSelected(paginated)}
                                  onChange={() => toggleSelectAllOnPage(paginated)}
                                  className="w-4 h-4"
                                  aria-label="Select all on page"
                                />
                                <span className="text-sm text-slate-500">Pilih semua pada halaman</span>
                              </div>
                            </li>

                            {paginated.map((cat, idx) => (
                              <li key={cat.id} className="py-3 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.has(cat.id)}
                                    onChange={() => toggleSelect(cat.id)}
                                    className="w-4 h-4"
                                    aria-label={`Select category ${cat.name}`}
                                  />
                                  <div className="font-medium text-slate-800 flex items-center gap-3">
                                    <span className="text-slate-400 text-sm w-6">{startIndex + idx + 1}.</span>
                                    <span>{cat.name}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => openEdit(cat)}
                                    className="px-3 py-1 rounded-lg border hover:shadow-sm text-slate-600 flex items-center gap-2"
                                  >
                                    <PencilSquareIcon className="w-4 h-4" /> Edit
                                  </button>
                                  <button
                                    onClick={() => confirmDelete(cat)}
                                    className="px-3 py-1 rounded-lg border text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                                  >
                                    <TrashIcon className="w-4 h-4" /> Hapus
                                  </button>
                                </div>
                              </li>
                            ))}
                          </>
                        )}
                      </ul>
                    </div>

                    {/* Pagination controls */}
                    {totalPages > 1 && (
                      <div className="mt-4 flex items-center justify-between">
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
   ModalForm Component
   -------------------------- */
function ModalForm({ title, name, setName, errors = {}, loading = false, onCancel, onSubmit }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-4">Masukkan nama kategori.</p>

        <div className="mb-4">
          <label className="block text-xs text-slate-600 mb-1">Nama Kategori</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full px-3 py-2 rounded-lg border text-sm ${errors.name ? "border-rose-400" : ""}`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{Array.isArray(errors.name) ? errors.name.join(" ") : errors.name}</p>
          )}
        </div>

        <div className="flex justify-end gap-3">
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
