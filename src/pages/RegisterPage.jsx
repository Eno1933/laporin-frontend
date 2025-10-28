import { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(form);
    // TODO: Tambahkan logika register ke API Laravel
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200">
      <div className="bg-white/80 backdrop-blur-md shadow-lg rounded-2xl px-8 py-10 w-[400px]">
        <h2 className="text-3xl font-semibold text-gray-800 text-center mb-8">
          Daftar Akun Laporin
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              name="name"
              placeholder="masukkan nama lengkap anda"
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="masukkan email anda"
              value={form.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Kata Sandi
            </label>
            <input
              type="password"
              name="password"
              placeholder="minimal 6 karakter"
              value={form.password}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Konfirmasi Kata Sandi
            </label>
            <input
              type="password"
              name="password_confirmation"
              placeholder="ulangi kata sandi anda"
              value={form.password_confirmation}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition"
          >
            Daftar
          </button>
        </form>

        <p className="text-sm text-gray-600 text-center mt-6">
          Sudah punya akun?{" "}
          <a
            href="/login"
            className="text-blue-600 font-medium hover:underline"
          >
            Masuk di sini
          </a>
        </p>
      </div>
    </div>
  );
}
