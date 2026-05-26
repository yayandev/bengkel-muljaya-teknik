"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Wrench,
  Calendar,
  Camera,
  MessageSquare,
  Sparkles,
  Phone,
  Clock,
  MapPin,
  CheckCircle,
  AlertTriangle,
  Car,
  ChevronRight,
  User,
  Check,
  X,
  Sliders,
  History,
  Droplet,
  Eye,
  Send,
  Loader2,
} from "lucide-react";

// Types for Reservations
interface Booking {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceType: string;
  bookingDate: string;
  bookingTime: string;
  carBrand: string;
  carModel: string;
  carPlate: string;
  symptoms: string;
  status: "Diproses" | "Disetujui" | "Selesai";
  createdAt: string;
}

// AI Diagnostic Result Interface
interface DiagnosticResult {
  possibleCauses: Array<{
    cause: string;
    severity: "Ringan" | "Sedang" | "Serius";
    explanation: string;
  }>;
  recommendation: string;
  estimatedUrgency: string;
  mulJayaAction: string;
  whatsappMessage: string;
}

const mechanicTips = [
  "Menganalisis karakteristik bunyi mesin...",
  "Memeriksa pola getaran komponen penggerak...",
  "Mengevaluasi gejala kelistrikan & sistem pengapian...",
  "Simulasi tekanan hidrolik & sirkulasi oli...",
  "Sinkronisasi database sensor komparatif OBD-II...",
];

export default function Home() {
  // Navigation active state for indicator highlighting
  const [activeTab, setActiveTab] = useState<string>("beranda");

  // Booking states
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Form states
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceType, setServiceType] = useState(
    "Tune Up & Pembersihan Karburator/Injeksi"
  );
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("09:00");
  const [carBrand, setCarBrand] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carPlate, setCarPlate] = useState("");
  const [symptoms, setSymptoms] = useState("");

  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  // AI Troubleshooter states
  const [aiInput, setAiInput] = useState("");
  const [carBrandAi, setCarBrandAi] = useState("");
  const [carModelAi, setCarModelAi] = useState("");
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] =
    useState<DiagnosticResult | null>(null);
  const [diagnosticError, setDiagnosticError] = useState<string | null>(null);
  const [aiTipIndex, setAiTipIndex] = useState(0);

  // Quick Consultation text
  const [quickConsultMsg, setQuickConsultMsg] = useState("");

  // Refs for smooth scroll targetting
  const servicesRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);
  const bookingRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  // Load bookings from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("mul_jaya_bookings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const timer = setTimeout(() => {
          setBookings(parsed);
        }, 0);
        return () => clearTimeout(timer);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Interval for changing AI Diagnosing messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isDiagnosing) {
      interval = setInterval(() => {
        setAiTipIndex((prev) => (prev + 1) % mechanicTips.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isDiagnosing]);

  // Handle Form Submission
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !customerName ||
      !customerPhone ||
      !bookingDate ||
      !carBrand ||
      !carModel
    ) {
      alert(
        "Harap lengkapi data wajib (Nama, Nomor WA, Tanggal, Merek & Model Mobil)!"
      );
      return;
    }

    const newBooking: Booking = {
      id: "MJT-" + Math.floor(100000 + Math.random() * 900000),
      customerName,
      customerPhone,
      serviceType,
      bookingDate,
      bookingTime,
      carBrand,
      carModel,
      carPlate,
      symptoms,
      status: "Diproses",
      createdAt: new Date().toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const updated = [newBooking, ...bookings];
    setBookings(updated);
    localStorage.setItem("mul_jaya_bookings", JSON.stringify(updated));

    setBookingSuccess(newBooking.id);

    // Auto clear form
    setSymptoms("");
    setCarPlate("");
  };

  // Remove Booking
  const handleCancelBooking = (id: string) => {
    if (confirm("Apakah Anda yakin ingin membatalkan jadwal reservasi ini?")) {
      const filtered = bookings.filter((b) => b.id !== id);
      setBookings(filtered);
      localStorage.setItem("mul_jaya_bookings", JSON.stringify(filtered));
    }
  };

  // Run AI Diagnostic Triage via our secure API route
  const handleRunAiDiagnostic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    setIsDiagnosing(true);
    setDiagnosticResult(null);
    setDiagnosticError(null);
    setAiTipIndex(0);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: aiInput,
          carMaker: carBrandAi,
          carModel: carModelAi,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal mendapatkan hasil diagnosa.");
      }

      setDiagnosticResult(data);
    } catch (err: any) {
      console.error(err);
      setDiagnosticError(
        err.message || "Koneksi terputus. Silakan ajukan konsultasi langsung."
      );
    } finally {
      setIsDiagnosing(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case "Serius":
        return "bg-red-50 text-red-700 border border-red-200";
      case "Sedang":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      default:
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    }
  };

  // Trigger scroll helper
  const scrollTo = (
    ref: React.RefObject<HTMLDivElement | null>,
    tabName: string
  ) => {
    setActiveTab(tabName);
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectServiceAndBook = (serviceName: string) => {
    setServiceType(serviceName);
    scrollTo(bookingRef, "reservasi");
  };

  // Format booking details into formatted WA link
  const buildWaBookingUrl = (booking: Booking) => {
    const text = `Halo Bengkel Mul Jaya Teknik Pandeglang, saya ingin mengonfirmasi Pemesanan Servis Mobil secara Online.

📋 DETAIL TIKET RESERVASI:
- ID Tiket: ${booking.id}
- Nama: ${booking.customerName}
- No. WhatsApp: ${booking.customerPhone}
- Layanan: ${booking.serviceType}
- Rencana Jadwal: ${booking.bookingDate} - pukul ${booking.bookingTime} WIB

🚘 DATA KENDARAAN:
- Mobil: ${booking.carBrand} ${booking.carModel}
- No. Polisi: ${booking.carPlate || "-"}
- Keluhan Tambahan: ${booking.symptoms || "Tidak ada"}

Mohon verifikasi konfirmasi jadwal servis saya. Terima kasih!`;

    return `https://wa.me/6283806655323?text=${encodeURIComponent(text)}`;
  };

  const services = [
    {
      title: "Ganti Oli & Cek Cairan",
      desc: "Penggantian oli mesin sesuai spesifikasi SAE mobil Anda disertai pembersihan filter udara untuk performa responsif.",
      price: "-",
      duration: "Estimasi 20-30 Menit",
      icon: <Droplet className="w-5 h-5 text-amber-600" />,
    },
    {
      title: "Tune Up & Servis Ringan",
      desc: "Pembersihan kerak ruang bakar karburator/injeksi, penggantian busi, dan kalibrasi sensor agar tarikan mesin kembali bertenaga.",
      price: "-",
      duration: "Estimasi 45-60 Menit",
      icon: <Wrench className="w-5 h-5 text-amber-600" />,
    },
    {
      title: "Servis Rem & Keselamatan",
      desc: "Pengecekan ketebalan kampas rem, pembersihan piringan cakram, pengurasan minyak rem, dan perawatan silinder rem utama.",
      price: "-",
      duration: "Estimasi 30-40 Menit",
      icon: <Sliders className="w-5 h-5 text-amber-600" />,
    },
    {
      title: "Kaki-Kaki & Sistem Suspensi",
      desc: "Solusi bunyi gluduk-gluduk. Pengetesan shock absorber, tierod, balljoint, bushing suspensi, hingga penggantikan suku cadang lengkap.",
      price: "-",
      duration: "Estimasi 1-2 Jam",
      icon: <Sliders className="w-5 h-5 text-amber-600" />,
    },
    {
      title: "Kelistrikan & Servis AC",
      desc: "Diagnosis sekring putus, kelistrikan lampu, pengisian aki (alternator), pembersihan evaporator AC, hingga pengisian freon dingin optimal.",
      price: "-",
      duration: "Estimasi 1 Jam",
      icon: <Sparkles className="w-5 h-5 text-amber-600" />,
    },
    {
      title: "Overhaul / Semi-Turun Mesin",
      desc: "Perbaikan kompresi drop, ganti paking silinder kop akibat overheat, hingga kalibrasi noken as/klep untuk restorasi performa total.",
      price: "Estimasi Fisik",
      duration: "2-3 Hari Kerja",
      icon: <Wrench className="w-5 h-5 text-amber-600" />,
    },
  ];

  return (
    <div className="min-h-screen text-stone-900 flex flex-col selection:bg-amber-600 selection:text-white">
      <a
        href="https://wa.me/6283806655323?text=Halo%20Bengkel%20Mul%20Jaya%20Teknik%2C%20saya%20ingin%20konsultasi%20servis%20mobil."
        target="_blank"
        rel="noreferrer"
        aria-label="Konsultasi via WhatsApp"
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-900/25 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 active:scale-95 sm:h-auto sm:w-auto sm:gap-2 sm:rounded-2xl sm:px-5 sm:py-3"
      >
        <Phone className="h-6 w-6 fill-white sm:h-5 sm:w-5" />
        <span className="hidden text-sm font-bold sm:inline">
          Konsultasi WA
        </span>
      </a>

      {/* Dynamic Header */}
      <nav
        id="header-nav"
        className="sticky top-0 z-50 bg-[#FAF9F5]/90 backdrop-blur-md border-b border-stone-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Brand Logo & Name */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <div className="bg-stone-900 text-amber-500 p-2.5 rounded-xl shadow-lg border border-stone-700">
                <Wrench className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <span className="font-display text-xl font-bold tracking-tight text-stone-900 block leading-tight">
                  MUL JAYA TEKNIK
                </span>
                <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-widest block font-mono">
                  BENGKEL MOBIL PROFESSIONAL
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                  activeTab === "beranda"
                    ? "text-amber-700 bg-amber-50/70"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/50"
                }`}
              >
                Beranda
              </button>
              <button
                onClick={() => scrollTo(servicesRef, "layanan")}
                className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                  activeTab === "layanan"
                    ? "text-amber-700 bg-amber-50/70"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/50"
                }`}
              >
                Layanan
              </button>
              <button
                onClick={() => scrollTo(aiRef, "diagnostik")}
                className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg flex items-center space-x-1.5 ${
                  activeTab === "diagnostik"
                    ? "text-amber-700 bg-amber-50/70"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/50"
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
                <span>Asisten AI</span>
              </button>
              <button
                onClick={() => scrollTo(bookingRef, "reservasi")}
                className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                  activeTab === "reservasi"
                    ? "text-amber-700 bg-amber-50/70"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/50"
                }`}
              >
                Reservasi Kami
              </button>
              <button
                onClick={() => scrollTo(galleryRef, "galeri")}
                className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                  activeTab === "galeri"
                    ? "text-amber-700 bg-amber-50/70"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/50"
                }`}
              >
                Galeri Bengkel
              </button>
            </div>

            {/* Practical Quick Call & CTAs */}
            <div className="flex items-center space-x-2">
              <a
                href="https://wa.me/6283806655323"
                target="_blank"
                rel="noreferrer"
                id="cta-whatsapp-header"
                className="hidden lg:flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-md active:scale-95"
              >
                <Phone className="w-4 h-4 fill-white" />
                <span>Konsultasi WA</span>
              </a>
              <button
                onClick={() => scrollTo(bookingRef, "reservasi")}
                id="cta-booking-header"
                className="bg-stone-900 hover:bg-stone-800 text-stone-100 hover:text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md hover:shadow-stone-900/10 active:scale-95"
              >
                Booking Servis
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Display Board */}
      <section
        id="hero-section"
        className="relative bg-[#111315] text-[#E7E9EC] overflow-hidden py-16 md:py-24 border-b border-stone-800"
      >
        <div className="absolute inset-0 opacity-15">
          <img
            src="https://lh3.googleusercontent.com/gps-cs-s/APNQkAEQCRqWbEBb0TozOQXE_pZyYOwQCBB6oJeSxhhkeZLh2GuYfdg-n3Eq59rizvlOPO218jLGJOTs41nmVIAAhoo8Z6QYw0VcVMpzvF3PT0uerPYh074UXWp0-XNY9sxS3ZfsEL8QJz06Bk8=w203-h114-k-no"
            alt="Bengkel Mul Jaya Teknik"
            className="w-full h-full object-cover filter grayscale scale-102 blur-[1px]"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-600/10 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero text branding */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            <div className="inline-flex items-center space-x-2 bg-stone-800/80 border border-stone-700/60 px-3.5 py-1.5 rounded-full text-xs font-medium text-amber-500 w-fit self-start uppercase tracking-wider font-mono">
              <MapPin className="w-3.5 h-3.5" />
              <span>Pandeglang, Banten (Dekat RT.01 Kaungcaang)</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-stone-50">
                Solusi Perbaikan Mobil <br />
                <span className="text-amber-500 underline decoration-stone-700 underline-offset-8">
                  Jujur, Transparan & Handal
                </span>
              </h1>
              <p className="text-stone-400 text-base sm:text-lg max-w-2xl leading-relaxed">
                Kami memahami betapa berharganya waktu dan kendaraan Anda.
                Bengkel Mobil{" "}
                <span className="text-stone-200 font-semibold">
                  Mul Jaya Teknik
                </span>{" "}
                menawarkan perbaikan mekanis presisi, servis kelistrikan, AC
                dingin maksimal, serta diagnosis modern dengan dukungan AI untuk
                keamanan keluarga Anda.
              </p>
            </div>

            {/* Badges / key metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4">
              <div className="bg-stone-850 p-4 rounded-xl border border-stone-800">
                <span className="font-display text-2xl font-bold text-amber-500 block">
                  4.7 / 5★
                </span>
                <span className="text-xs text-stone-400">
                  Peringkat Google Maps Resmi
                </span>
              </div>
              <div className="bg-stone-850 p-4 rounded-xl border border-stone-800">
                <span className="font-display text-2xl font-bold text-stone-200 block">
                  Veteran
                </span>
                <span className="text-xs text-stone-400">
                  Mekanik Berpengalaman Luas
                </span>
              </div>
              <div className="bg-stone-850 p-4 rounded-xl border border-stone-800 col-span-2 sm:col-span-1">
                <span className="font-display text-2xl font-bold text-stone-200 block">
                  Real-time
                </span>
                <span className="text-xs text-stone-400">
                  Integrasi WhatsApp Responsif
                </span>
              </div>
            </div>

            {/* Direct buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                onClick={() => scrollTo(bookingRef, "reservasi")}
                id="hero-reserve-button"
                className="bg-amber-500 hover:bg-amber-400 text-stone-900 px-8 py-4 rounded-xl font-bold text-base transition-all shadow-lg active:scale-98 flex items-center justify-center space-x-2"
              >
                <Calendar className="w-5 h-5" />
                <span>Buat Jadwal Reservasi Sekarang</span>
              </button>
              <button
                onClick={() => scrollTo(aiRef, "diagnostik")}
                id="hero-ai-button"
                className="bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 hover:text-white px-8 py-4 rounded-xl font-bold text-base transition-all active:scale-98 flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Tanya Asisten AI Mekanik</span>
              </button>
            </div>
          </div>

          {/* Right Hero Image Card Frame */}
          <div className="lg:col-span-5 relative mt-6 lg:mt-0">
            <div className="absolute inset-0 bg-amber-500 rounded-3xl rotate-2 blur-[12px] opacity-10" />
            <div className="relative bg-stone-900 border border-stone-700/80 p-3 rounded-3xl shadow-2xl">
              <div className="relative aspect-video sm:aspect-[4/3] rounded-2xl overflow-hidden shadow-inner">
                <img
                  src="https://lh3.googleusercontent.com/gps-cs-s/APNQkAEQCRqWbEBb0TozOQXE_pZyYOwQCBB6oJeSxhhkeZLh2GuYfdg-n3Eq59rizvlOPO218jLGJOTs41nmVIAAhoo8Z6QYw0VcVMpzvF3PT0uerPYh074UXWp0-XNY9sxS3ZfsEL8QJz06Bk8=w203-h114-k-no"
                  alt="Area Kerja Bengkel Mul Jaya Teknik"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-stone-950/90 to-transparent p-5">
                  <span className="text-xs font-bold text-amber-500 uppercase tracking-wider font-mono">
                    Area Utama Bengkel
                  </span>
                  <p className="text-sm font-medium text-stone-200 mt-1">
                    Peralat lengkap, penanganan profesional oleh tim ahli.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section
        ref={servicesRef}
        id="layanan-section"
        className="py-20 bg-[#FAF9F5] border-b border-stone-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header titles */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest font-mono">
              DAFTAR KEAHLIAN LAYANAN
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-stone-900 mt-2 tracking-tight">
              Pilihan Servis Mobil yang Presisi & Bergaransi
            </h2>
            <div className="w-16 h-1.5 bg-amber-500 mx-auto mt-4 rounded-full" />
            <p className="text-stone-600 mt-4">
              Semua dikerjakan menggunakan peralatan terstandarisasi, penanganan
              yang jujur tanpa melebih-lebihkan penggantian komponen cadangan.
            </p>
          </div>

          {/* Grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((svc, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 hover:border-amber-400 hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl w-fit group-hover:bg-amber-500 group-hover:text-white transition-colors">
                    {svc.icon}
                  </div>
                  <h3 className="font-display text-lg font-bold text-stone-900 mt-5 group-hover:text-amber-800 transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-stone-600 text-sm mt-3.5 leading-relaxed">
                    {svc.desc}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-400 block font-mono">
                      {svc.duration}
                    </span>
                    <span className="text-stone-900 font-bold font-display text-base block mt-0.5">
                      {svc.price}
                    </span>
                  </div>
                  <button
                    onClick={() => selectServiceAndBook(svc.title)}
                    className="flex items-center space-x-1.5 text-xs font-extrabold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-3.5 py-2.5 rounded-lg transition-colors border border-amber-200/50"
                  >
                    <span>Pilih & Book</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Promotion Banner */}
          <div className="mt-16 bg-gradient-to-r from-stone-900 to-stone-850 p-8 rounded-2xl border border-stone-800 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 rounded-full blur-[90px] opacity-10 pointer-events-none" />
            <div className="flex items-center space-x-4">
              <div className="bg-amber-500 text-stone-900 rounded-xl p-3.5 hidden sm:block">
                <Wrench className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest font-mono">
                  BUTUH ESTIMASI HARGA FISIK?
                </span>
                <h4 className="font-display text-lg sm:text-xl font-bold text-stone-50 mt-1">
                  Punya Masalah Khusus Atau Mau Konsultasi Suku Cadang Terlebih
                  Dahulu?
                </h4>
                <p className="text-stone-400 text-sm mt-1 max-w-xl">
                  Hubungi kami via chat WhatsApp. Anda bisa mengirimkan foto
                  keluhan, rekaman bunyi mobil, foto STNK, atau list part yang
                  ingin dibeli.
                </p>
              </div>
            </div>
            <a
              href="https://wa.me/6283806655323?text=Halo%20Mekanik%20Mul%20Jaya%20Teknik%2C%20saya%20ingin%20konsultasi%20masalah%20mobil%20saya."
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-stone-50 px-6.5 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-emerald-950/20 active:scale-95 transition-all text-center shrink-0 w-full lg:w-auto"
            >
              Mulai Konsultasi Online via WA
            </a>
          </div>
        </div>
      </section>

      {/* AI Diagnostic Triage (Troubleshooter Assistant) */}
      <section
        ref={aiRef}
        id="ai-section"
        className="py-20 bg-[#111315] text-[#E7E9EC] border-b border-stone-800 relative"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(243,112,33,0.06),transparent_60%)] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Header titles */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-500 tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>DIAGNOSA INTERAKTIF (POWERED BY GEMINI)</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-100 mt-3 leading-tight tracking-tight">
              Asisten Diagnostik Mobil AI Mul Jaya
            </h2>
            <p className="text-stone-400 text-sm sm:text-base mt-2.5 max-w-xl mx-auto">
              Tulis keluhan mobil Anda (misal: gas brebet, setir getar, suspensi
              bunyi, rem bunyi mencicit) di bawah ini. AI Kepala Mekanik kami
              akan melakukan analisis rintangan awal yang spesifik.
            </p>
          </div>

          {/* Form and display */}
          <div className="bg-stone-900 border border-stone-850 rounded-2xl shadow-2xl p-6 sm:p-8 relative">
            <div className="absolute top-4 right-4 bg-stone-850 text-[10px] font-mono px-3 py-1 rounded-md text-stone-500">
              Mekanik-Virtual v1.2
            </div>

            <form onSubmit={handleRunAiDiagnostic} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1.5 uppercase tracking-wide">
                    Merek Mobil
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Toyota, Honda, Isuzu"
                    value={carBrandAi}
                    onChange={(e) => setCarBrandAi(e.target.value)}
                    className="w-full bg-stone-850 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1.5 uppercase tracking-wide">
                    Tipe / Seri Mobil
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Avanza, Jazz, Phanter"
                    value={carModelAi}
                    onChange={(e) => setCarModelAi(e.target.value)}
                    className="w-full bg-stone-850 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-400 mb-1.5 uppercase tracking-wide">
                  Jelaskan Gejala / Keluhan Secara Detail
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Setir terasa bergetar keras kalau mobil lari di atas 80km/jam. Terus ada suara gluduk-gluduk di roda sebelah kiri depan pas lewat jalan rusak..."
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  className="w-full bg-stone-850 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-600"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 gap-4">
                <span className="text-[11px] text-stone-500 font-medium max-w-md">
                  💡 *Diagnosa ini hanyalah analisis awal alternatif. Mobil Anda
                  tetap disarankan untuk diperiksa langsung menggunakan Scanner
                  OBD-II fisik di bengkel kami.*
                </span>
                <button
                  type="submit"
                  disabled={isDiagnosing || !aiInput.trim()}
                  className="bg-amber-500 hover:bg-amber-400 disabled:bg-stone-800 text-stone-900 disabled:text-stone-600 px-6.5 py-3.5 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95 shrink-0 flex items-center justify-center space-x-2"
                >
                  {isDiagnosing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-stone-900" />
                      <span>Analisis Masalah...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-stone-900" />
                      <span>Mulai Analisis Mandiri</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <AnimatePresence mode="wait">
              {/* Diagnostics Loading Stage */}
              {isDiagnosing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-8 pt-8 border-t border-stone-850 flex flex-col items-center justify-center py-6"
                >
                  <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-4" />
                  <span className="text-sm font-mono text-amber-500 font-semibold uppercase tracking-widest animate-pulse h-6">
                    {mechanicTips[aiTipIndex]}
                  </span>
                  <p className="text-stone-500 text-xs mt-2 text-center max-w-sm">
                    Kecerdasan AI kami sedang membandingkan keluhan dengan modul
                    mekanikal otomotif dan menyusun laporan pra-servis Anda.
                  </p>
                </motion.div>
              )}

              {/* Diagnostic Failure Stage */}
              {diagnosticError && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-5 bg-red-950/20 border border-red-900/50 rounded-xl flex items-start space-x-3"
                >
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-stone-200 text-sm">
                      Gagal Menyelesaikan Diagnosa Mandiri
                    </h4>
                    <p className="text-stone-400 text-xs mt-1">
                      {diagnosticError}
                    </p>
                    <a
                      href="https://wa.me/6283806655323"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white mt-3 text-xs font-bold px-4 py-2 rounded-lg"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Konsultasi WA Manual Saja</span>
                    </a>
                  </div>
                </motion.div>
              )}

              {/* Diagnostic Success Result Display */}
              {diagnosticResult && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 pt-8 border-t border-stone-850 space-y-6"
                >
                  <div className="flex border-b border-stone-850 pb-4 items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-[#F37021]">
                        HASIL DIAGNOSA SEMENTARA
                      </span>
                      <h3 className="font-display text-xl font-bold text-stone-100 mt-1">
                        Laporan Masalah Kendaraan
                      </h3>
                    </div>
                    <div className="bg-stone-850 text-stone-300 font-mono text-xs px-3 py-1.5 rounded-lg border border-stone-800">
                      Urgensi:{" "}
                      <span className="text-amber-500 font-bold">
                        {diagnosticResult.estimatedUrgency}
                      </span>
                    </div>
                  </div>

                  {/* Components detailed */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase text-stone-400 tracking-wide">
                      Estimasi Komponen Terkait
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {diagnosticResult.possibleCauses.map((cause, cIdx) => (
                        <div
                          key={cIdx}
                          className="bg-stone-850/60 border border-stone-800 rounded-xl p-4 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <span className="font-bold text-stone-200 text-sm leading-tight">
                                {cause.cause}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getSeverityBadge(
                                  cause.severity
                                )}`}
                              >
                                {cause.severity}
                              </span>
                            </div>
                            <p className="text-stone-400 text-xs mt-2.5 leading-relaxed">
                              {cause.explanation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Advice details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="bg-[#1A110D]/40 border border-amber-950/20 rounded-xl p-4">
                      <h4 className="text-xs font-bold uppercase text-amber-500 tracking-wide font-mono">
                        ⚠️ Rekomendasi Tindakan Segera
                      </h4>
                      <p className="text-stone-300 text-xs mt-2 leading-relaxed">
                        {diagnosticResult.recommendation}
                      </p>
                    </div>
                    <div className="bg-stone-850/40 border border-stone-800 rounded-xl p-4">
                      <h4 className="text-xs font-bold uppercase text-stone-300 tracking-wide font-mono">
                        🛠️ Langkah Tim Mul Jaya Teknik
                      </h4>
                      <p className="text-stone-400 text-xs mt-2 leading-relaxed">
                        {diagnosticResult.mulJayaAction}
                      </p>
                    </div>
                  </div>

                  {/* Deep link Whatsapp action */}
                  <div className="bg-stone-850 border border-stone-800 p-5 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h5 className="font-bold text-sm text-stone-200">
                        Kirim Tiket Diagnosa Ini Ke Mekanik Mul Jaya
                      </h5>
                      <p className="text-stone-400 text-[11px]">
                        Dapatkan verifikasi harga pengerjaan, list diskon suku
                        cadang, dan booking slot prioritas.
                      </p>
                    </div>
                    <a
                      href={`https://wa.me/6283806655323?text=${encodeURIComponent(
                        diagnosticResult.whatsappMessage +
                          "\n\n(Laporan dibuat otomatis oleh AI Mounter web Mul Jaya Teknik)"
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5.5 py-3 rounded-lg text-xs tracking-wide transition-colors shrink-0 active:scale-95 flex items-center justify-center space-x-2 w-full sm:w-auto"
                    >
                      <MessageSquare className="w-4 h-4 fill-white" />
                      <span>Hubungi WA & Booking Servis</span>
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Online Reservation Dashboard & Form */}
      <section
        ref={bookingRef}
        id="booking-section"
        className="py-20 bg-stone-100/50 border-b border-stone-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Local booking status (if any exists) */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-widest font-mono">
                  MANAJEMEN GANG RESERVASI
                </span>
                <h2 className="font-display text-3xl font-black text-stone-900 mt-1 tracking-tight leading-tight">
                  Status Pemesanan Jadwal Anda
                </h2>
                <p className="text-stone-600 mt-3 text-sm leading-relaxed">
                  Kami mengoperasikan penjadwalan transparan untuk memastikan
                  mobil masuk langsung masuk slot pengerjaan tanpa antre
                  panjang. Semua data tersimpan aman secara lokal di perangkat
                  Anda.
                </p>
              </div>

              {/* Saved books lists counter */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-stone-100">
                  <div className="flex items-center space-x-2">
                    <History className="w-5 h-5 text-stone-500" />
                    <span className="font-bold text-sm text-stone-800">
                      Daftar Reservasi Aktif
                    </span>
                  </div>
                  <span className="bg-stone-100 text-stone-600 font-bold text-xs px-2.5 py-1 rounded-full">
                    {bookings.length} Tiket
                  </span>
                </div>

                {bookings.length === 0 ? (
                  <div className="py-8 text-center">
                    <Calendar className="w-10 h-10 text-stone-300 mx-auto mb-2.5" />
                    <p className="text-stone-400 text-xs">
                      Belum ada pemesanan jadwal terdaftar.
                    </p>
                    <p className="text-stone-500 text-[11px] mt-1">
                      Silakan isi formulir di sebelah kanan untuk menjadwalkan
                      servis.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                    {bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="bg-[#FAF9F5]/70 border border-stone-200 rounded-xl p-4 space-y-3 relative overflow-hidden"
                      >
                        {/* Ticket metadata header */}
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-mono text-xs font-bold text-amber-600 tracking-wider">
                              {booking.id}
                            </span>
                            <span className="text-[10px] text-stone-400 block mt-0.5 font-mono">
                              {booking.createdAt}
                            </span>
                          </div>
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {booking.status}
                          </span>
                        </div>

                        {/* Customer & Car indicators */}
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs text-stone-700 pt-1 border-t border-stone-200/50">
                          <div>
                            <span className="text-stone-400 text-[10px] uppercase block tracking-wider font-mono">
                              Pelanggan
                            </span>
                            <span className="font-bold truncate text-stone-800 block text-xs mt-0.5">
                              {booking.customerName}
                            </span>
                          </div>
                          <div>
                            <span className="text-stone-400 text-[10px] uppercase block tracking-wider font-mono">
                              Mobil
                            </span>
                            <span className="font-extrabold text-stone-800 block text-xs mt-0.5 truncate">
                              {booking.carBrand} {booking.carModel}
                            </span>
                          </div>
                          <div className="col-span-2 pt-1">
                            <span className="text-stone-400 text-[10px] uppercase block tracking-wider font-mono">
                              Layanan
                            </span>
                            <span className="font-semibold text-stone-800 block text-xs mt-0.5 leading-tight">
                              {booking.serviceType}
                            </span>
                          </div>
                          <div className="pt-1.5 col-span-2 flex items-center space-x-1.5 text-stone-800">
                            <Clock className="w-3.5 h-3.5 text-amber-600 stroke-[2.5]" />
                            <span className="font-bold font-mono text-xs text-amber-800">
                              {booking.bookingDate} - pukul{" "}
                              {booking.bookingTime} WIB
                            </span>
                          </div>
                        </div>

                        {/* Booking actions */}
                        <div className="flex justify-between items-center pt-3 border-t border-stone-200/50 gap-2">
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="text-stone-400 hover:text-red-600 hover:bg-stone-100 p-2 rounded-lg transition-colors text-xs flex items-center space-x-1 font-bold"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Batalkan</span>
                          </button>
                          <a
                            href={buildWaBookingUrl(booking)}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-2 shadow-sm transition-colors"
                          >
                            <Send className="w-3 h-3 fill-white" />
                            <span>Kirim ke WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Reservation Interactive Form */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8 relative">
              <div className="mb-6">
                <div className="flex items-center space-x-2 text-amber-600">
                  <Calendar className="w-5 h-5 stroke-[2.5]" />
                  <span className="font-display font-black text-xl text-stone-900">
                    Formulir Booking Servis Online
                  </span>
                </div>
                <p className="text-stone-500 text-xs mt-1.5 leading-relaxed">
                  Silakan isi lengkap data kendaraan dan waktu untuk menjamin
                  ketersediaan sparepart dan slot mekanik di hari kedatangan
                  Anda.
                </p>
              </div>

              {bookingSuccess && (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-start space-x-3 shadow-inner">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-sm">
                      Reservasi Terdaftar Sukses!
                    </h4>
                    <p className="text-emerald-700 text-xs mt-1">
                      Pemesanan Anda telah tercatat dengan ID tiket{" "}
                      <span className="font-mono font-bold text-emerald-800">
                        {bookingSuccess}
                      </span>
                      . Harap klik tombol &quot;Kirim ke WhatsApp&quot; pada
                      tiket Anda agar mekanik kami mengonfirmasi jadwal
                      langsung.
                    </p>
                    <button
                      onClick={() => setBookingSuccess(null)}
                      className="text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-md mt-2.5 hover:bg-emerald-100 transition-colors bg-white shadow-sm"
                    >
                      Mengerti / Keluar Notif
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateBooking} className="space-y-4">
                {/* Section header: customer data */}
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest block font-mono">
                  1. INFORMASI PELANGGAN
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      Nama Lengkap*
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Pak Yayan"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 text-stone-850"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      No. WhatsApp Aktif*
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                        <Phone className="w-4 h-4" />
                      </span>
                      <input
                        type="tel"
                        required
                        placeholder="Contoh: 083806655323"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 text-stone-850"
                      />
                    </div>
                  </div>
                </div>

                {/* Section header: Car details */}
                <div className="pt-3 border-t border-stone-100">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest block font-mono">
                    2. DETAIL KENDARAAN
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      Merek Kendaraan*
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Isuzu, Toyota"
                      value={carBrand}
                      onChange={(e) => setCarBrand(e.target.value)}
                      className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 text-stone-850"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      Model / Seri*
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Panther, Avanza"
                      value={carModel}
                      onChange={(e) => setCarModel(e.target.value)}
                      className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 text-stone-850"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      Nomor Polisi (Nopol)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: A 1234 BCD"
                      value={carPlate}
                      onChange={(e) => setCarPlate(e.target.value)}
                      className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 text-stone-850"
                    />
                  </div>
                </div>

                {/* Section header: Schedule & layout */}
                <div className="pt-3 border-t border-stone-100">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest block font-mono">
                    3. DETAIL SERVICE & JADWAL
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                    Pilih Jenis Servis Utama*
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all text-stone-850"
                  >
                    <option value="Ganti Oli & Cek Cairan">
                      Ganti Oli Mesin / Filter Oli
                    </option>
                    <option value="Tune Up & Pembersihan Karburator/Injeksi">
                      Tune Up / Membersihkan Karburator atau Injeksi
                    </option>
                    <option value="Servis Rem & Keamanan">
                      Servis Rem (Cakram, Kampas, Minyak Rem)
                    </option>
                    <option value="Kaki-Kaki & Suspensi">
                      Kaki-Kaki & Sistem Suspensi (Terdengar Bunyi atau Limbung)
                    </option>
                    <option value="Kelistrikan & Servis AC">
                      Sistem Kelistrikan Dinamo / Servis AC Kurang Dingin
                    </option>
                    <option value="Semi-Turun Mesin (Overhaul)">
                      Restore Performa Mesin Ringkas / Turun Mesin (Overhaul)
                    </option>
                    <option value="Pengecekan Umum / General Checkup">
                      Pengecekan Menyeluruh Sebelum Perjalanan Jauh
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      Pilih Rencana Tanggal Kedatangan*
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all text-stone-850 font-mono"
                    />
                    <span className="text-[10px] text-amber-600 font-medium mt-1 block">
                      *Bengkel Mul Jaya libur di hari Minggu. Jam buka: Sen -
                      Sab, 09.00 - 17.00.
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                      Pilih Rencana Waktu / Jam*
                    </label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all text-stone-850 font-mono"
                    >
                      <option value="09:00">09:00 WIB (Pagi)</option>
                      <option value="10:00">10:00 WIB</option>
                      <option value="11:00">11:00 WIB</option>
                      <option value="13:00">
                        13:00 WIB (Siang - Istirahat Selesai)
                      </option>
                      <option value="14:00">14:00 WIB</option>
                      <option value="15:00">15:00 WIB</option>
                      <option value="16:00">16:00 WIB (Sore)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
                    Catatan Gejala / Tambahan Kebutuhan Suku Cadang
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: sekalian ganti bohlam lampu sein kiri belakang yang mati."
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    className="w-full bg-[#FAF9F5] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 text-stone-850"
                  />
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-2 text-stone-500">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span className="text-[11px] font-semibold">
                      Bebas biaya pendaftaran reservasi online
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="bg-stone-900 hover:bg-stone-850 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 w-full sm:w-auto text-center"
                  >
                    Konfirmasi &amp; Daftarkan Tiket
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Real Workshop Gallery Showcase */}
      <section
        ref={galleryRef}
        id="gallery-section"
        className="py-20 bg-white border-b border-stone-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section banner */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest font-mono">
              DOKUMENTASI ASLI TIM MEKANIK
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-stone-900 mt-2 tracking-tight">
              Galeri Foto Asli Bengkel Mul Jaya Teknik
            </h2>
            <div className="w-16 h-1.5 bg-amber-500 mx-auto mt-4 rounded-full" />
            <p className="text-stone-600 mt-4 text-sm sm:text-base">
              Aktivitas nyata di workshop kami. Kami merawat dan mendiagnosis
              masalah otomotif pelanggan secara cermat, jujur, menggunakan
              peralatan yang memadai.
            </p>
          </div>

          {/* Picture Grid Frame */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group space-y-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-stone-200 bg-stone-100">
                <img
                  src="https://lh3.googleusercontent.com/gps-cs-s/APNQkAEQCRqWbEBb0TozOQXE_pZyYOwQCBB6oJeSxhhkeZLh2GuYfdg-n3Eq59rizvlOPO218jLGJOTs41nmVIAAhoo8Z6QYw0VcVMpzvF3PT0uerPYh074UXWp0-XNY9sxS3ZfsEL8QJz06Bk8=w203-h114-k-no"
                  alt="Sirkulasi Kerja Mobil Mul Jaya Teknik"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-3 left-3 bg-stone-900/85 backdrop-blur-md text-[#F37021] text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                  Area Kerja
                </span>
              </div>
              <div>
                <h4 className="font-display font-extrabold text-stone-900 leading-tight">
                  Sirkulasi &amp; Stall Kerja Lega
                </h4>
                <p className="text-stone-500 text-xs mt-1 leading-relaxed">
                  Ruang servis yang dirancang leluasa memungkinkan pengerjaan
                  mobil terorganisir dengan rapi guna menjaga hasil akhir prima.
                </p>
              </div>
            </div>

            <div className="group space-y-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-stone-200 bg-stone-100">
                <img
                  src="https://lh3.googleusercontent.com/gps-cs-s/APNQkAHwKGkhRgEYmgDJ4LLrXPj3RcSrF_mm3evE95lW-DrZmalhkgkF11QuwggS1TgYx67rCc94r3iTW7VvTrOSz1Va8UcPvrIQc1UPbkVfxKtniJkeyujjokK76u3h1rvpJ9RV3-u1jfFMrpT8=w203-h451-k-no"
                  alt="Servis Tune-Up & Pembersihan Mesin"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-3 left-3 bg-stone-900/85 backdrop-blur-md text-[#F37021] text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                  Pengerjaan Mesin
                </span>
              </div>
              <div>
                <h4 className="font-display font-extrabold text-stone-900 leading-tight">
                  Servis Tune Up &amp; Ruang Bakar
                </h4>
                <p className="text-stone-500 text-xs mt-1 leading-relaxed">
                  Pembersihan menyeluruh karbon mesin, injector, sistem throttle
                  body, untuk mengembalikan tenaga aseli mesin mobil Anda.
                </p>
              </div>
            </div>

            <div className="group space-y-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-stone-200 bg-stone-100">
                <img
                  src="https://lh3.googleusercontent.com/gps-cs-s/APNQkAFIZZDTzqdULsuspKvf3phJ9YDHf1tBHJSjdgWYM22VImQNhNQJiY4Rn4nWw0g2ldSVMv8mBYJ01vAydOtEmZmkZOZ5rQoZ0tM5kLps9dcsVQ6hdVyP9IGf1t2a5bsNcO3zu7fJRZOlIks=w203-h451-k-no"
                  alt="Pemeriksaan Silinder kaki-kaki & Suspensi"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-3 left-3 bg-stone-900/85 backdrop-blur-md text-[#F37021] text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                  Sasis &amp; Rem
                </span>
              </div>
              <div>
                <h4 className="font-display font-extrabold text-stone-900 leading-tight">
                  Inspeksi Sasis, Rem &amp; Kaki-Kaki
                </h4>
                <p className="text-stone-500 text-xs mt-1 leading-relaxed">
                  Tim mekanik kami membongkar dan merapikan joint-joint, damper,
                  shock absorber, serta caliper rem demi kestabilan maksimal di
                  aspal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer detailing: Map contacts & opening hours */}
      <footer
        ref={contactRef}
        id="contact-section"
        className="bg-[#111315] text-[#E7E9EC] pt-20 pb-12 border-t border-stone-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-stone-800">
          {/* Column 1: branding & hours */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="bg-stone-800 text-amber-500 p-2 rounded-xl border border-stone-700">
                <Wrench className="w-5 h-5 stroke-[2]" />
              </div>
              <span className="font-display text-lg font-black tracking-tight text-stone-100">
                MUL JAYA TEKNIK
              </span>
            </div>
            <p className="text-stone-400 text-xs leading-relaxed max-w-sm">
              Kami berdiri untuk membuktikan bahwa bengkel mobil di Kabupaten
              Pandeglang dapat menghadirkan kejujuran penuh, harga suku cadang
              transparan, dan pengerjaan berstandar tinggi.
            </p>

            {/* Timings */}
            <div className="space-y-3 bg-stone-850 p-4 rounded-xl border border-stone-800">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-semibold flex items-center space-x-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5 text-[#F37021]" />
                  <span>Senin - Sabtu:</span>
                </span>
                <span className="text-stone-200 font-bold font-mono">
                  09:00 - 17:00 WIB
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-400 font-semibold flex items-center space-x-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5 text-stone-500" />
                  <span>Minggu:</span>
                </span>
                <span className="text-red-500 font-extrabold uppercase font-mono tracking-wider">
                  TUTUP / LIBUR
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Specific locations & Google Map redirect links as per guidelines */}
          <div className="lg:col-span-4 space-y-6">
            <h4 className="font-display font-extrabold text-sm text-stone-200 uppercase tracking-widest border-b border-stone-800 pb-2">
              Lokasi Bengkel Mul Jaya
            </h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <span className="text-stone-400 block font-semibold uppercase font-mono tracking-wide">
                    Alamat Lengkap
                  </span>
                  <p className="text-stone-200 mt-1 leading-relaxed">
                    RT.01/RW.03, Kaungcaang, Kec. Cadasari, Kabupaten
                    Pandeglang, Banten 42251
                  </p>
                  <p className="text-[#F37021] mt-1 text-[11px] font-medium font-mono">
                    (P4WW+7Q Kaungcaang, Kab. Pandeglang)
                  </p>
                </div>
              </div>

              {/* Direct Maps Trigger */}
              <div className="pt-2">
                <a
                  href="https://maps.app.goo.gl/4txfFjsQNK9fXwEE8"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-stone-800 hover:bg-stone-750 border border-stone-700 hover:border-amber-500 text-stone-200 hover:text-white font-extrabold px-5 py-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 w-full active:scale-95 shadow-sm"
                >
                  <Eye className="w-4 h-4 text-amber-500" />
                  <span>Buka di Google Maps Resmi</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 3: Quick custom WA message consultancy */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="font-display font-extrabold text-sm text-stone-200 uppercase tracking-widest border-b border-stone-800 pb-2">
              Kirim Pesan Konsultasi Cepat
            </h4>
            <p className="text-stone-400 text-xs">
              Ketik pertanyaan singkat Anda untuk dikirim secara instan ke admin
              bengkel via WhatsApp:
            </p>
            <div className="space-y-3">
              <textarea
                rows={2}
                placeholder="Contoh: Halo Mul Jaya, apakah bisa melayani uji kompresi Isuzu Panther tahun 2005?"
                value={quickConsultMsg}
                onChange={(e) => setQuickConsultMsg(e.target.value)}
                className="w-full bg-stone-850 border border-stone-800 rounded-xl px-4 py-3 text-stone-150 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-stone-600"
              />
              <a
                href={
                  quickConsultMsg.trim()
                    ? `https://wa.me/6283806655323?text=${encodeURIComponent(
                        quickConsultMsg.trim()
                      )}`
                    : "https://wa.me/6283806655323?text=Halo%2520Bengkel%2520Mul%2520Jaya%2520Teknik"
                }
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-3.5 rounded-xl transition-all block text-center active:scale-95"
              >
                Kirim via WhatsApp Chat
              </a>
            </div>
          </div>
        </div>

        {/* Legal notice section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-stone-500 gap-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <span>
              © 2026 Bengkel Mobil Mul Jaya Teknik Pandeglang. All rights
              reserved.
            </span>
            <span className="hidden md:block text-stone-800">|</span>
            <span className="text-[11px] text-amber-600 font-mono font-bold tracking-wider">
              TIDAK DIAFILIASI LANGSUNG DENGAN APAPUN KECUALI JASA SERVIS
              TERBAIK
            </span>
          </div>
          <div className="flex items-center space-x-6">
            <span className="font-mono text-stone-600">Terdaftar Cadasari</span>
            <span className="font-mono text-stone-600">Banten Indonesia</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
