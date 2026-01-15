import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  DocumentTextIcon, 
  MapPinIcon, 
  ShieldCheckIcon,
  ArrowPathIcon,
  ClockIcon,
  PhoneIcon,
  EnvelopeIcon,
  ArrowRightIcon,
  UsersIcon,
  CheckCircleIcon,
  UserGroupIcon,
  SparklesIcon,
  CloudArrowUpIcon,
  HandThumbUpIcon,
  ArrowTrendingUpIcon
} from "@heroicons/react/24/outline";

export default function LandingPage() {
  const [stats, setStats] = useState({ 
    reports: 0, 
    resolved: 0, 
    activeUsers: 0, 
    avgResponse: 0 
  });
  const [activeStep, setActiveStep] = useState(0);
  const [currentYear] = useState(new Date().getFullYear());

  // Animasi counter untuk stats
  useEffect(() => {
    const targets = { reports: 1254, resolved: 978, activeUsers: 324, avgResponse: 4.2 };
    const duration = 2000;
    const steps = 50;
    const stepDuration = duration / steps;
    
    const interval = setInterval(() => {
      setStats(prev => ({
        reports: prev.reports < targets.reports ? 
          Math.min(prev.reports + Math.ceil(targets.reports / steps), targets.reports) : targets.reports,
        resolved: prev.resolved < targets.resolved ? 
          Math.min(prev.resolved + Math.ceil(targets.resolved / steps), targets.resolved) : targets.resolved,
        activeUsers: prev.activeUsers < targets.activeUsers ? 
          Math.min(prev.activeUsers + Math.ceil(targets.activeUsers / steps), targets.activeUsers) : targets.activeUsers,
        avgResponse: prev.avgResponse < targets.avgResponse ? 
          Math.min(prev.avgResponse + (targets.avgResponse / steps), targets.avgResponse) : targets.avgResponse
      }));
    }, stepDuration);

    return () => clearInterval(interval);
  }, []);

  // Animasi langkah
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: <DocumentTextIcon className="w-8 h-8" />,
      title: "Formulir Cerdas",
      desc: "Formulir pintar yang mudah diisi dengan panduan langkah demi langkah",
      gradient: "from-blue-500 to-cyan-500",
      color: "blue"
    },
    {
      icon: <MapPinIcon className="w-8 h-8" />,
      title: "Pinpoint Lokasi",
      desc: "Tandai lokasi tepat di peta dengan teknologi GPS yang akurat",
      gradient: "from-emerald-500 to-green-500",
      color: "emerald"
    },
    {
      icon: <ArrowPathIcon className="w-8 h-8" />,
      title: "Tracking Real-time",
      desc: "Pantau status laporan secara live dengan notifikasi otomatis",
      gradient: "from-purple-500 to-violet-500",
      color: "purple"
    },
    {
      icon: <ShieldCheckIcon className="w-8 h-8" />,
      title: "Privasi Terjamin",
      desc: "Enkripsi end-to-end untuk melindungi data dan identitas Anda",
      gradient: "from-amber-500 to-orange-500",
      color: "amber"
    }
  ];

  const steps = [
    { 
      number: "01", 
      title: "Registrasi", 
      desc: "Buat akun dengan data diri yang valid untuk mulai menggunakan layanan",
      icon: <UsersIcon className="w-5 h-5" />
    },
    { 
      number: "02", 
      title: "Buat Laporan", 
      desc: "Isi formulir pengaduan dilengkapi dengan foto dan lokasi kejadian",
      icon: <DocumentTextIcon className="w-5 h-5" />
    },
    { 
      number: "03", 
      title: "Proses Verifikasi", 
      desc: "Tim kami akan memverifikasi dan meneruskan ke instansi terkait",
      icon: <CheckCircleIcon className="w-5 h-5" />
    },
    { 
      number: "04", 
      title: "Monitoring", 
      desc: "Pantau perkembangan laporan hingga status selesai",
      icon: <ArrowPathIcon className="w-5 h-5" />
    }
  ];

  const recentReports = [
    { 
      id: 1, 
      category: "Infrastruktur", 
      title: "Perbaikan Jalan Berlubang", 
      location: "Jl. Sudirman, Jakarta", 
      status: "Dalam Proses", 
      date: "2 hari lalu",
      progress: 75,
      color: "blue"
    },
    { 
      id: 2, 
      category: "Lingkungan", 
      title: "Pengangkutan Sampah Terhambat", 
      location: "Kelurahan Merdeka", 
      status: "Selesai", 
      date: "5 hari lalu",
      progress: 100,
      color: "emerald"
    },
    { 
      id: 3, 
      category: "Pelayanan Publik", 
      title: "Penerangan Jalan Umum Mati", 
      location: "Perumahan Taman Asri", 
      status: "Selesai", 
      date: "1 minggu lalu",
      progress: 100,
      color: "green"
    },
    { 
      id: 4, 
      category: "Keamanan", 
      title: "Rambu Lalu Lintas Rusak", 
      location: "Perempatan Simpang Lima", 
      status: "Dalam Proses", 
      date: "3 hari lalu",
      progress: 40,
      color: "amber"
    }
  ];

  const benefits = [
    {
      icon: <CloudArrowUpIcon className="w-6 h-6" />,
      title: "Proses Digital",
      desc: "Semua proses dilakukan secara digital tanpa antrian"
    },
    {
      icon: <ArrowTrendingUpIcon className="w-6 h-6" />,
      title: "Transparansi",
      desc: "Status laporan dapat dipantau secara real-time"
    },
    {
      icon: <HandThumbUpIcon className="w-6 h-6" />,
      title: "Respons Cepat",
      desc: "Waktu respons rata-rata kurang dari 24 jam"
    }
  ];

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-800">
      {/* Header & Navigation */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3">
                {/* Logo di Navbar dengan background putih tanpa shadow */}
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                  <img 
                    src="/logo.png" 
                    alt="Logo Laporin" 
                    className="w-8 h-8 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      // Fallback jika gambar error
                      e.target.parentElement.innerHTML = `
                        <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center">
                          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                          </svg>
                        </div>
                      `;
                    }}
                  />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Laporin</h1>
                  <p className="text-xs text-slate-500">Platform Pengaduan Digital</p>
                </div>
              </div>
            </div>

            <nav className="hidden md:flex space-x-8">
              {['Beranda', 'Fitur', 'Cara Kerja', 'Laporan'].map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item.toLowerCase().replace(' ', '-'))}
                  className="font-medium text-slate-600 hover:text-indigo-600 transition-colors duration-200 relative group"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 group-hover:w-full transition-all duration-300"></span>
                </button>
              ))}
            </nav>

            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-indigo-600 transition-colors rounded-lg hover:bg-slate-50"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg font-medium hover:shadow-lg transition-all shadow hover:shadow-indigo-200 hover:scale-[1.02] flex items-center space-x-2"
              >
                <span>Daftar Gratis</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Sederhana tanpa ilustrasi */}
      <section id="beranda" className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full blur-3xl opacity-30"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tr from-blue-100 to-cyan-100 rounded-full blur-3xl opacity-20"></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 text-sm font-medium mb-6 border border-indigo-100">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Solusi Pengaduan Modern
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Suara Anda
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                Didengar & Ditindaklanjuti
              </span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-3xl mx-auto">
              Platform pengaduan masyarakat digital yang menghubungkan warga dengan pemerintah. Sampaikan keluhan Anda dengan mudah, pantau proses secara transparan, dan saksikan perubahan nyata di lingkungan sekitar.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                to="/register"
                className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center justify-center space-x-3 hover:scale-[1.02] group shadow-lg"
              >
                <span>Mulai Melapor Sekarang</span>
                <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => scrollToSection('fitur')}
                className="px-8 py-4 border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 hover:border-indigo-200 transition-all hover:shadow-md"
              >
                Pelajari Lebih Lanjut
              </button>
            </div>

            {/* Benefit Points */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {benefits.map((benefit, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
                      <div className="text-indigo-600">
                        {benefit.icon}
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-lg mb-1">{benefit.title}</div>
                      <div className="text-slate-600 text-sm">{benefit.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { 
              value: stats.reports, 
              label: "Laporan Masuk", 
              icon: <DocumentTextIcon className="w-6 h-6" />,
              color: "indigo",
              suffix: "+"
            },
            { 
              value: stats.resolved, 
              label: "Terselesaikan", 
              icon: <CheckCircleIcon className="w-6 h-6" />,
              color: "emerald",
              suffix: "+"
            },
            { 
              value: stats.activeUsers, 
              label: "Pengguna Aktif", 
              icon: <UserGroupIcon className="w-6 h-6" />,
              color: "amber",
              suffix: "+"
            },
            { 
              value: stats.avgResponse, 
              label: "Respons Rata-rata", 
              icon: <ClockIcon className="w-6 h-6" />,
              color: "blue",
              suffix: " Jam"
            }
          ].map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  stat.color === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
                  stat.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                  stat.color === 'amber' ? 'bg-amber-50 text-amber-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-slate-900">
                  {stat.value.toLocaleString()}
                  <span className="text-lg">{stat.suffix}</span>
                </div>
              </div>
              <div className="text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <section id="fitur" className="py-20 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 text-sm font-medium mb-4 border border-indigo-100">
              <CheckCircleIcon className="w-4 h-4 mr-2" />
              Fitur Unggulan
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Semua yang Anda Butuhkan dalam<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600"> Satu Platform</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Platform lengkap dengan teknologi terkini untuk pengaduan yang efektif dan transparan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="group">
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                  <div className={`p-4 rounded-xl bg-gradient-to-br ${feature.gradient} w-fit mb-6 transform group-hover:scale-110 transition-transform duration-300`}>
                    <div className="text-white">{feature.icon}</div>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed mb-6">{feature.desc}</p>
                  <div className="flex items-center text-sm text-slate-500">
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      feature.color === 'blue' ? 'bg-blue-500' :
                      feature.color === 'emerald' ? 'bg-emerald-500' :
                      feature.color === 'purple' ? 'bg-purple-500' : 'bg-amber-500'
                    }`}></div>
                    Tersedia 24/7
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="cara-kerja" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 text-sm font-medium mb-4 border border-amber-100">
              <ArrowPathIcon className="w-4 h-4 mr-2" />
              Langkah Mudah
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Hanya<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500"> 4 Langkah</span> Sederhana
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Proses pengaduan yang mudah dipahami dan diikuti oleh semua kalangan
            </p>
          </div>

          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-12 left-0 right-0 h-0.5 bg-slate-100 hidden lg:block">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                style={{ width: `${(activeStep + 1) * 25}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative">
                  <div 
                    className={`bg-white p-6 rounded-2xl shadow-lg border-2 h-full transition-all duration-300 ${
                      activeStep === index 
                        ? 'border-indigo-500 shadow-indigo-100 transform -translate-y-2' 
                        : 'border-slate-100 hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex items-center mb-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 transition-all duration-300 ${
                        activeStep === index
                          ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        <span className="font-bold text-lg">{step.number}</span>
                      </div>
                      <div className={`p-3 rounded-lg ${
                        activeStep === index ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {step.icon}
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-3">{step.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Reports */}
      <section id="laporan" className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Laporan Terbaru</h2>
              <p className="text-slate-600">Pantau perkembangan laporan yang sedang ditangani</p>
            </div>
            <Link
              to="/dashboard"
              className="mt-4 lg:mt-0 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg font-medium hover:shadow-lg transition-all shadow hover:shadow-indigo-200 flex items-center space-x-2 group"
            >
              <span>Lihat Semua Laporan</span>
              <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recentReports.map((report) => (
              <div key={report.id} className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                      report.status === "Selesai" 
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}>
                      {report.category}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900 mt-3">{report.title}</h3>
                  </div>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    report.status === "Selesai" 
                      ? "bg-emerald-100 text-emerald-700" 
                      : "bg-blue-100 text-blue-700"
                  }`}>
                    {report.status}
                  </span>
                </div>
                
                <div className="flex items-center text-sm text-slate-600 mb-4">
                  <MapPinIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>{report.location}</span>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-slate-600 mb-2">
                    <span className="font-medium">Progress</span>
                    <span className="font-semibold">{report.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        report.status === "Selesai" 
                          ? "bg-gradient-to-r from-emerald-400 to-emerald-500" 
                          : "bg-gradient-to-r from-blue-400 to-cyan-500"
                      }`}
                      style={{ width: `${report.progress}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-sm text-slate-500 pt-4 border-t border-slate-100">
                  <div className="flex items-center">
                    <ClockIcon className="w-4 h-4 mr-2" />
                    {report.date}
                  </div>
                  <Link to="/login" className="text-indigo-600 hover:text-indigo-800 font-medium group flex items-center">
                    Lihat Detail
                    <ArrowRightIcon className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-96 bg-gradient-to-r from-indigo-500/10 to-purple-500/10"></div>
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20 shadow-2xl">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Bergabung dengan Komunitas Peduli
            </h2>
            <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
              Jadilah bagian dari perubahan positif di lingkungan Anda. Bersama-sama kita wujudkan pelayanan publik yang lebih baik.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link
                to="/register"
                className="px-8 py-4 bg-white text-indigo-700 rounded-xl font-bold hover:bg-indigo-50 hover:shadow-2xl transition-all flex items-center justify-center space-x-3 hover:scale-[1.02] group"
              >
                <span>Daftar Sekarang - Gratis</span>
                <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-all"
              >
                Masuk ke Akun
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Gratis selamanya", value: "0 Biaya" },
                { label: "Proses cepat", value: "≤ 24 Jam" },
                { label: "Support aktif", value: "7/24 Support" },
                { label: "Data aman", value: "Encrypted" }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-xl font-bold text-white mb-1">{item.value}</div>
                  <div className="text-sm text-indigo-200">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                {/* Logo di Footer dengan background putih */}
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                  <img 
                    src="/logo.png" 
                    alt="Logo Laporin" 
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      // Fallback jika gambar error
                      e.target.parentElement.innerHTML = `
                        <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center">
                          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                          </svg>
                        </div>
                      `;
                    }}
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Laporin</h2>
                  <p className="text-slate-400 text-sm">Pengaduan Digital</p>
                </div>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Platform pengaduan masyarakat modern yang menghubungkan warga dengan pemerintah untuk penanganan yang lebih cepat dan transparan.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-6 text-white">Menu</h3>
              <ul className="space-y-3">
                {['Beranda', 'Fitur', 'Cara Kerja', 'Laporan'].map((item) => (
                  <li key={item}>
                    <button
                      onClick={() => scrollToSection(item.toLowerCase().replace(' ', '-'))}
                      className="text-slate-400 hover:text-white transition-colors text-left hover:underline"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-6 text-white">Dukungan</h3>
              <ul className="space-y-3">
                <li><Link to="#" className="text-slate-400 hover:text-white transition-colors hover:underline">Bantuan</Link></li>
                <li><Link to="#" className="text-slate-400 hover:text-white transition-colors hover:underline">Kebijakan Privasi</Link></li>
                <li><Link to="#" className="text-slate-400 hover:text-white transition-colors hover:underline">Syarat Layanan</Link></li>
                <li><Link to="#" className="text-slate-400 hover:text-white transition-colors hover:underline">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-6 text-white">Kontak</h3>
              <ul className="space-y-4">
                <li className="flex items-center text-slate-400">
                  <PhoneIcon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <span>+62 812 3456 7890</span>
                </li>
                <li className="flex items-center text-slate-400">
                  <EnvelopeIcon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <span>support@laporin.id</span>
                </li>
              </ul>
              
              <div className="mt-6">
                <h4 className="font-medium mb-3 text-white">Newsletter</h4>
                <div className="flex">
                  <input
                    type="email"
                    placeholder="Email Anda"
                    className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-l-lg w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 text-white"
                  />
                  <button className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:bg-indigo-700 rounded-r-lg transition-colors">
                    <ArrowRightIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 text-center">
            <p className="text-slate-500 text-sm">
              © {currentYear} Laporin. Semua hak dilindungi.
            </p>
            <p className="text-slate-600 text-xs mt-2">
              Platform Pengaduan Masyarakat Digital Indonesia
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}