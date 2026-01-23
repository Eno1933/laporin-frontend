import React, { useState, useEffect, useCallback } from "react";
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
  ArrowTrendingUpIcon,
  ChevronUpIcon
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
  const [activeSection, setActiveSection] = useState("beranda");
  const [showScrollToTop, setShowScrollToTop] = useState(false);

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

  // Track active section untuk navbar
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["beranda", "fitur", "cara-kerja", "laporan"];
      const scrollPosition = window.scrollY + 100;

      // Cek apakah scroll posisi cukup tinggi untuk tombol scroll-to-top
      setShowScrollToTop(window.scrollY > 300);

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = useCallback((id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    setActiveSection("beranda");
  }, []);

  const features = [
    {
      icon: <DocumentTextIcon className="w-8 h-8" />,
      title: "Formulir Cerdas",
      desc: "Formulir pintar yang mudah diisi dengan panduan langkah demi langkah",
      color: "blue"
    },
    {
      icon: <MapPinIcon className="w-8 h-8" />,
      title: "Pinpoint Lokasi",
      desc: "Tandai lokasi tepat di peta dengan teknologi GPS yang akurat",
      color: "blue"
    },
    {
      icon: <ArrowPathIcon className="w-8 h-8" />,
      title: "Tracking Real-time",
      desc: "Pantau status laporan secara live dengan notifikasi otomatis",
      color: "blue"
    },
    {
      icon: <ShieldCheckIcon className="w-8 h-8" />,
      title: "Privasi Terjamin",
      desc: "Enkripsi end-to-end untuk melindungi data dan identitas Anda",
      color: "blue"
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
      color: "blue"
    },
    { 
      id: 3, 
      category: "Pelayanan Publik", 
      title: "Penerangan Jalan Umum Mati", 
      location: "Perumahan Taman Asri", 
      status: "Selesai", 
      date: "1 minggu lalu",
      progress: 100,
      color: "blue"
    },
    { 
      id: 4, 
      category: "Keamanan", 
      title: "Rambu Lalu Lintas Rusak", 
      location: "Perempatan Simpang Lima", 
      status: "Dalam Proses", 
      date: "3 hari lalu",
      progress: 40,
      color: "blue"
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

  const navItems = [
    { id: "beranda", label: "Beranda" },
    { id: "fitur", label: "Fitur" },
    { id: "cara-kerja", label: "Cara Kerja" },
    { id: "laporan", label: "Laporan" }
  ];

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
                        <div class="w-8 h-8 bg-[#0284c7] rounded-lg flex items-center justify-center">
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
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`font-medium transition-colors duration-200 relative group ${
                    activeSection === item.id 
                      ? 'text-[#0284c7] font-semibold' 
                      : 'text-slate-600 hover:text-[#0284c7]'
                  }`}
                >
                  {item.label}
                  <span className={`absolute -bottom-1 left-0 h-0.5 bg-[#0284c7] transition-all duration-300 ${
                    activeSection === item.id ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}></span>
                </button>
              ))}
            </nav>

            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-[#0284c7] transition-colors rounded-lg hover:bg-slate-50"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-6 py-2.5 bg-[#0284c7] text-white rounded-lg font-medium hover:shadow-lg transition-all shadow hover:shadow-blue-200 hover:scale-[1.02] flex items-center space-x-2"
              >
                <span>Daftar Gratis</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Tombol Scroll to Top */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 z-40 p-3 bg-[#0284c7] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 ${
          showScrollToTop 
            ? 'opacity-100 translate-y-0' 
            : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        aria-label="Kembali ke atas"
      >
        <ChevronUpIcon className="w-6 h-6" />
      </button>

      {/* Hero Section - Sederhana tanpa ilustrasi */}
      <section id="beranda" className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-72 h-72 bg-blue-100 rounded-full blur-3xl opacity-30"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-20"></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-[#0284c7] text-sm font-medium mb-6 border border-blue-100">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Solusi Pengaduan Modern
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Suara Anda
              <span className="block text-[#0284c7]">
                Semakin Bermakna
              </span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-3xl mx-auto">
              Platform pengaduan masyarakat digital yang menghubungkan warga dengan pemerintah. Sampaikan keluhan Anda dengan mudah, pantau proses secara transparan, dan saksikan perubahan nyata di lingkungan sekitar.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                to="/register"
                className="px-8 py-4 bg-[#0284c7] text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center justify-center space-x-3 hover:scale-[1.02] group shadow-lg"
              >
                <span>Mulai Melapor Sekarang</span>
                <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => scrollToSection('fitur')}
                className="px-8 py-4 border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 hover:border-blue-200 transition-all hover:shadow-md"
              >
                Pelajari Lebih Lanjut
              </button>
            </div>

            {/* Benefit Points */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {benefits.map((benefit, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                      <div className="text-[#0284c7]">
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
              color: "blue",
              suffix: "+"
            },
            { 
              value: stats.resolved, 
              label: "Terselesaikan", 
              icon: <CheckCircleIcon className="w-6 h-6" />,
              color: "blue",
              suffix: "+"
            },
            { 
              value: stats.activeUsers, 
              label: "Pengguna Aktif", 
              icon: <UserGroupIcon className="w-6 h-6" />,
              color: "blue",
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
                <div className={`p-3 rounded-lg bg-blue-50 text-[#0284c7]`}>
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
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-[#0284c7] text-sm font-medium mb-4 border border-blue-100">
              <CheckCircleIcon className="w-4 h-4 mr-2" />
              Fitur Unggulan
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Semua yang Anda Butuhkan dalam<span className="text-[#0284c7]"> Satu Platform</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Platform lengkap dengan teknologi terkini untuk pengaduan yang efektif dan transparan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="group">
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                  <div className="p-4 rounded-xl bg-[#0284c7] w-fit mb-6 transform group-hover:scale-110 transition-transform duration-300">
                    <div className="text-white">{feature.icon}</div>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed mb-6">{feature.desc}</p>
                  <div className="flex items-center text-sm text-slate-500">
                    <div className="w-2 h-2 rounded-full mr-2 bg-[#0284c7]"></div>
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
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-[#0284c7] text-sm font-medium mb-4 border border-blue-100">
              <ArrowPathIcon className="w-4 h-4 mr-2" />
              Langkah Mudah
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Hanya<span className="text-[#0284c7]"> 4 Langkah</span> Sederhana
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Proses pengaduan yang mudah dipahami dan diikuti oleh semua kalangan
            </p>
          </div>

          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-12 left-0 right-0 h-0.5 bg-slate-100 hidden lg:block">
              <div 
                className="h-full bg-[#0284c7] transition-all duration-1000"
                style={{ width: `${(activeStep + 1) * 25}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative">
                  <div 
                    className={`bg-white p-6 rounded-2xl shadow-lg border-2 h-full transition-all duration-300 ${
                      activeStep === index 
                        ? 'border-[#0284c7] shadow-blue-100 transform -translate-y-2' 
                        : 'border-slate-100 hover:border-blue-200'
                    }`}
                  >
                    <div className="flex items-center mb-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 transition-all duration-300 ${
                        activeStep === index
                          ? 'bg-[#0284c7] text-white shadow-lg'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        <span className="font-bold text-lg">{step.number}</span>
                      </div>
                      <div className={`p-3 rounded-lg ${
                        activeStep === index ? 'bg-blue-50 text-[#0284c7]' : 'bg-slate-100 text-slate-600'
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
              className="mt-4 lg:mt-0 px-6 py-3 bg-[#0284c7] text-white rounded-lg font-medium hover:shadow-lg transition-all shadow hover:shadow-blue-200 flex items-center space-x-2 group"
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
                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-50 text-[#0284c7] border border-blue-200">
                      {report.category}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900 mt-3">{report.title}</h3>
                  </div>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    report.status === "Selesai" 
                      ? "bg-green-100 text-green-700" 
                      : "bg-blue-100 text-[#0284c7]"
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
                          ? "bg-green-400" 
                          : "bg-[#0284c7]"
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
                  <Link to="/login" className="text-[#0284c7] hover:text-blue-800 font-medium group flex items-center">
                    Lihat Detail
                    <ArrowRightIcon className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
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
                        <div class="w-10 h-10 bg-[#0284c7] rounded-lg flex items-center justify-center">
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
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => scrollToSection(item.id)}
                      className={`text-left transition-colors ${
                        activeSection === item.id 
                          ? 'text-white underline' 
                          : 'text-slate-400 hover:text-white hover:underline'
                      }`}
                    >
                      {item.label}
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
                    className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-l-lg w-full focus:outline-none focus:ring-2 focus:ring-[#0284c7] placeholder-slate-500 text-white"
                  />
                  <button className="px-4 py-3 bg-[#0284c7] hover:bg-blue-700 rounded-r-lg transition-colors">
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