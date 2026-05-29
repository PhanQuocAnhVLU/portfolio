import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Smartphone, 
  Nfc, 
  CreditCard, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Sliders, 
  ChevronRight, 
  Info, 
  Layers, 
  Wifi, 
  Terminal, 
  Lock,
  FileCheck,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface InteractiveLabProps {
  lang: "en" | "vi";
  getAccentClass: (type: "bg" | "text" | "border" | "hoverBg" | "focusRing" | "gradient" | "fill") => string;
}

// Map of standard APDU logs for the terminal simulation
interface APDULog {
  direction: "tx" | "rx" | "system";
  message: string;
  hex?: string;
}

export function InteractiveLab({ lang, getAccentClass }: InteractiveLabProps) {
  // Card Customizer States
  const [cardHolder, setCardHolder] = useState("PHAN ANH");
  const [cardBrand, setCardBrand] = useState<"visa" | "mastercard">("visa");
  const [cardTheme, setCardTheme] = useState<"stealth" | "emerald" | "amber" | "lavender">("stealth");
  const [simMode, setSimMode] = useState<"success" | "error">("success");

  // NFC Scan States
  const [scanStep, setScanStep] = useState<"idle" | "connecting" | "reading" | "decrypting" | "done" | "error">("idle");
  const [scanProgress, setScanProgress] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<APDULog[]>([]);
  const [showLogs, setShowLogs] = useState(false);

  // Sound-like flash representation
  const [flashActive, setFlashActive] = useState(false);

  // Auto scroll logs container
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Cards theme color specifications CSS
  const themeClasses = {
    stealth: {
      bg: "bg-gradient-to-br from-neutral-900 via-neutral-800 to-black text-white border border-neutral-700/50 shadow-xl",
      accent: "text-zinc-400",
      pill: "bg-neutral-800 text-neutral-305 border border-neutral-700",
      overlay: "bg-gradient-to-r from-neutral-200/5 to-white/10"
    },
    emerald: {
      bg: "bg-gradient-to-br from-emerald-950 via-teal-905 to-neutral-900 text-white border border-emerald-800/50 shadow-xl",
      accent: "text-emerald-400",
      pill: "bg-emerald-900/40 text-emerald-300 border border-emerald-800/30",
      overlay: "bg-gradient-to-r from-emerald-400/5 to-teal-400/10"
    },
    amber: {
      bg: "bg-gradient-to-br from-amber-600 via-yellow-750 to-neutral-950 text-white border border-amber-500/50 shadow-xl",
      accent: "text-amber-200",
      pill: "bg-amber-900/40 text-amber-200 border border-amber-800/30",
      overlay: "bg-gradient-to-r from-yellow-400/5 to-amber-550/10"
    },
    lavender: {
      bg: "bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 text-white border border-indigo-805/50 shadow-xl",
      accent: "text-indigo-300",
      pill: "bg-indigo-900/40 text-indigo-200 border border-indigo-800/30",
      overlay: "bg-gradient-to-r from-purple-400/5 to-pink-500/10"
    }
  };

  // Truncate name helper for card UI
  const formattedHolder = cardHolder.toUpperCase().replace(/[^A-Z\s]/g, "").slice(0, 22);

  // Simulate NFC reading APDU handshake logs step-by-step
  const startNFCScan = () => {
    if (scanStep !== "idle" && scanStep !== "done" && scanStep !== "error") return;
    
    // Reset scanner
    setScanStep("connecting");
    setScanProgress(0);
    setFlashActive(false);

    const initialLogs: APDULog[] = [
      { direction: "system", message: lang === "en" ? "Initializing high-frequency NFC reader antenna..." : "Kích hoạt ăng-ten NFC tần số cao 13.56 MHz..." },
      { direction: "tx", message: "RF Field turned relative, polling on ISO/IEC 14443 Type A limits", hex: "13.56MHz CARRIER" }
    ];
    setTerminalLogs(initialLogs);

    // Timeout chain representing standard mobile execution latency
    setTimeout(() => {
      // Step 2: Connection handshake
      setScanStep("reading");
      setScanProgress(30);
      setTerminalLogs(prev => [
        ...prev,
        { direction: "system", message: lang === "en" ? "Contactless EMV smartcard detected!" : "Phát hiện có một thẻ thông minh EMV không tiếp xúc!" },
        { direction: "rx", message: "ATQA: 00 04, SAK: 20 (Chipped Smartcard Verified)", hex: "00 04 20" },
        { direction: "tx", message: "SELECT PPSE (Proximity Payment System Environment)", hex: "00 A4 04 00 0E 32 50 41 59 2E 53 59 53 2E 44 44 46 30 31 00" }
      ]);
    }, 900);

    setTimeout(() => {
      // Step 3: Decrypt selection
      if (simMode === "error") {
        setScanStep("error");
        setTerminalLogs(prev => [
          ...prev,
          { direction: "system", message: lang === "en" ? "CRITICAL: Secure channel select blocked by card chip" : "LỖI CRITICAL: Tiến trình chọn kênh bảo mật bị chặn bởi chip thẻ" },
          { direction: "rx", message: "ISO-7816 Error Word 6A 82 (File Not Found - AID unsupported)", hex: "6A 82" },
          { direction: "system", message: lang === "en" ? "Hardware error: Handshake lost. Target antenna moved or corrupted." : "Lỗi phần cứng: Mất kết nối. Thẻ đã bị dời đi quá sớm hoặc bị xước." }
        ]);
        return;
      }

      setScanStep("decrypting");
      setScanProgress(65);
      const aidHex = cardBrand === "visa" ? "A0 00 00 00 03 10 10" : "A0 00 00 00 04 10 10";
      const aidName = cardBrand === "visa" ? "VISA CREDIT" : "MASTERCARD";
      
      setTerminalLogs(prev => [
        ...prev,
        { direction: "rx", message: `File Selected successfully: Selected standard ${aidName} directory`, hex: "90 00" },
        { direction: "tx", message: `SELECT Application ID (AID)`, hex: `00 A4 04 00 07 ${aidHex} 00` },
        { direction: "system", message: lang === "en" ? "Sending Get Processing Options (GPO) authentication..." : "Gửi yêu cầu Khởi tạo Xử lý Ứng dụng (GPO) bảo mật..." },
        { direction: "tx", message: "80 A8 00 00 02 83 00 00 (Get EMV parameters)", hex: "80 A8 00 00" }
      ]);
    }, 1800);

    setTimeout(() => {
      // Step 4: Finished fully
      if (simMode === "error") return;

      setScanStep("done");
      setScanProgress(100);
      setFlashActive(true); // Mock vibration/sound graphic flash
      
      const cardNumMasked = cardBrand === "visa" 
        ? "4111 22** **** 8892" 
        : "5543 88** **** 9012";

      setTerminalLogs(prev => [
        ...prev,
        { direction: "rx", message: "Decoded AIP (Application Interchange Profile) response data", hex: "77 1E 82 02 70 00" },
        { direction: "system", message: lang === "en" ? "Parsing ISO-7816 card files (SFI records)..." : "Trích xuất tệp thuộc tính thẻ ISO-7816 (SFI records)..." },
        { direction: "tx", message: "READ RECORD SFI 1, Record 1", hex: "00 B2 01 0C 00" },
        { direction: "rx", message: `EMV Track 2 equivalent read out successfully. Target masked PAN: ${cardNumMasked}`, hex: "90 00" },
        { direction: "system", message: lang === "en" ? "EMV metadata decoded on-device - Safe Offline Parsing finished." : "Giải mã thông số siêu dữ liệu EMV offline trực tiếp thành công." }
      ]);
    }, 2800);
  };

  // Scroll to logs terminal bottom representation
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs]);

  // Clean terminal resets
  const resetSimulator = () => {
    setScanStep("idle");
    setScanProgress(0);
    setTerminalLogs([]);
    setFlashActive(false);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-7 space-y-7">
      
      {/* Visual Header & Intro */}
      <div className="border-b border-gray-150 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-700 font-extrabold uppercase py-0.5 px-2 rounded-md border border-indigo-200 block w-max mb-1.5">
              {lang === "en" ? "Core Project Simulation Lab" : "Mô phỏng Dự án Nổi bật - Trực quan"}
            </span>
            <h2 className="text-xl font-black text-gray-950 flex items-center gap-2 tracking-tight">
              <Nfc className="w-5.h-5 text-indigo-600 animate-pulse" />
              <span>
                {lang === "en" ? "Interactive NFC EMV Card Scan Workspace" : "Trực quan Hóa Giải Pháp Quét Thẻ NFC EMV Chipped Mobile App"}
              </span>
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {lang === "en" 
                ? "Interact directly with a live mock container showing how the mobile app interfaces with chipped credit cards via high-frequency NFC." 
                : "Thử nghiệm trực tiếp giao diện mô phỏng cách thức ứng dụng di động giao tiếp với vi mạch bên trong thẻ Visa/Mastercard qua sóng NFC."}
            </p>
          </div>
          
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition-all cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>{showLogs ? (lang === "en" ? "Hide APDU Console" : "Ẩn Console APDU") : (lang === "en" ? "Show APDU Console" : "Hiện Console APDU")}</span>
          </button>
        </div>
      </div>

      {/* RENDER DYNAMIC BANNER DESIGN FEATURING THE GENERATED APP SCENE GRAPHIC */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 ring-1 ring-white/10 p-5 sm:p-6 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-5 relative z-10">
          <div className="md:col-span-8 space-y-2.5 text-white">
            <span className="text-[9px] font-mono tracking-widest font-black uppercase text-emerald-400 block">
              💡 {lang === "en" ? "DESIGN SYSTEM HIGHLIGHT" : "ĐIỂM NHẤN FIGMA & THIẾT KẾ"}
            </span>
            <h3 className="text-base sm:text-lg font-black tracking-tight leading-snug">
              {lang === "en" ? "Figma High-Fidelity App Wireframe & UI" : "Bản thiết kế Mockup UI của Ứng dụng di động trên Figma"}
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed font-normal max-w-xl">
              {lang === "en" 
                ? "The interface follows a stealth physical card aesthetic modeled extensively inside Figma to optimize mobile contactless handshakes. Users get direct visual instructions on where to position the card chip over the camera module for the best electromagnetism resonance alignment."
                : "Thiết kế của ứng dụng chú trọng giao diện phong cách thẻ tối giản tối ưu hiển thị, biểu thị tần số không tiếp xúc. Ứng dụng hướng dẫn trực quan vị trí áp chip trên thẻ điện thoại trùng khớp mô-đun máy ảnh để tối đa hiệu quả ghép tần sóng vô tuyến."}
            </p>
            <div className="flex items-center gap-3 text-[10px] font-mono font-bold text-zinc-400">
              <span className="flex items-center gap-1">
                <FileCheck className="w-3 text-emerald-400" /> Figma Components
              </span>
              <span className="flex items-center gap-1">
                <FileCheck className="w-3 text-emerald-400" /> Vector Assets Resolved
              </span>
              <span className="flex items-center gap-1">
                <FileCheck className="w-3 text-emerald-400" /> Responsive 120Hz
              </span>
            </div>
          </div>
          
          {/* Embedding generated image beautifully */}
          <div className="md:col-span-4 flex items-center justify-center">
            <div className="relative aspect-video md:aspect-square w-full max-w-[150px] md:max-w-[120px] lg:max-w-[150px] rounded-xl overflow-hidden border border-white/15 bg-slate-900 group shadow-lg">
              <img 
                src="/src/assets/images/card_nfc_scanner_1780015562849.png" 
                alt="EMV Card NFC Scanner Design Mockup"
                className="w-full h-full object-cover rounded-xl transition-all duration-300 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-2">
                <span className="text-[8px] font-mono text-zinc-300 tracking-tight leading-none">Figma Vector Render</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Abstract background highlight decor */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl pointer-events-none -ml-16 -mb-16" />
      </div>

      {/* Simulator Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        
        {/* Left Column: Interactive Card Customizer Panel (IT + Design Interaction) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-black text-gray-900 tracking-tight flex items-center gap-1.5 uppercase pb-3 border-b">
              <Sliders className="w-4 h-4 text-indigo-500" />
              <span>{lang === "en" ? "Simulated Card Customizer" : "Bộ Cấu hình Thẻ & Giả lập"}</span>
            </h3>

            {/* Input cardholder name */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider">
                {lang === "en" ? "Cardholder Name (Uppercase English/Vietnamese, no accents)" : "Tên chủ thẻ (Không dấu, hiển thị chữ in hoa)"}
              </label>
              <input
                type="text"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                placeholder={lang === "en" ? "e.g. PHAN ANH" : "Ví dụ: PHAN ANH"}
                className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </div>

            {/* Card brand selector toggler */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider block">
                {lang === "en" ? "Card Brand (EMV standard selection)" : "Mạng thanh toán thẻ (Tiêu chuẩn EMV)"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setCardBrand("visa")}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                    cardBrand === "visa"
                      ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-350"
                  }`}
                >
                  <Wifi className="w-3 h-3 text-sky-450" />
                  <span>Visa (AID 31010)</span>
                </button>
                <button
                  onClick={() => setCardBrand("mastercard")}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                    cardBrand === "mastercard"
                      ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-350"
                  }`}
                >
                  <Wifi className="w-3 h-3 text-amber-500" />
                  <span>Mastercard (AID 41010)</span>
                </button>
              </div>
            </div>

            {/* Card Aesthetic gradients theme selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider block">
                {lang === "en" ? "Card Visual Theme (Figma Style Packs)" : "Bộ phối màu thẻ (Aesthetic Color Theme)"}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(["stealth", "emerald", "amber", "lavender"] as const).map(theme => (
                  <button
                    key={theme}
                    onClick={() => setCardTheme(theme)}
                    className={`py-2 rounded-lg text-[9px] uppercase font-extrabold tracking-wider border relative overflow-hidden transition-all cursor-pointer ${
                      cardTheme === theme
                        ? "ring-2 ring-indigo-550 border-transparent font-black"
                        : "border-gray-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className={`absolute inset-0 opacity-15 ${
                      theme === "stealth" ? "bg-black" :
                      theme === "emerald" ? "bg-emerald-600" :
                      theme === "amber" ? "bg-amber-600" : "bg-indigo-600"
                    }`} />
                    <span className="relative z-10 block text-center capitalize text-slate-800 font-bold">{theme}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Error Toggler */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider block">
                {lang === "en" ? "Physical Scan Environment" : "Giả lập thực địa quét thẻ"}
              </label>
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700">
                    {lang === "en" ? "NFC Antenna Shield Error" : "Mô phỏng ăng-ten bị nhiễu"}
                  </span>
                  <button
                    onClick={() => setSimMode(simMode === "success" ? "error" : "success")}
                    className={`relative w-8.5 h-4.5 rounded-full transition-colors cursor-pointer focus:outline-none ${
                      simMode === "error" ? "bg-red-500" : "bg-slate-300"
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-transform duration-200 ${
                      simMode === "error" ? "left-4.5" : "left-0.5"
                    }`} />
                  </button>
                </div>
                <p className="text-[9px] text-slate-400 font-normal leading-relaxed">
                  {simMode === "error" 
                    ? (lang === "en" ? "Simulates a failed scan due to mechanical antenna shield errors (ISO-7816 error 6A82)." : "Giả lập lỗi kết nối do thẻ di chuyển lệch hướng quét hoặc bị trầy xước từ tính chip.")
                    : (lang === "en" ? "Antenna fully functional. Instant contactless EMV cryptographic handshake achieved." : "Ăng-ten hoạt động xuất sắc. Thiết lập kết hợp khóa bảo mật EMV ngay lập tức.")
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Core Trigger button */}
          <div className="space-y-2">
            <button
              disabled={scanStep !== "idle" && scanStep !== "done" && scanStep !== "error"}
              onClick={startNFCScan}
              className={`w-full py-2.5 rounded-xl font-extrabold text-xs tracking-wider uppercase text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                scanStep !== "idle" && scanStep !== "done" && scanStep !== "error"
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white"
              }`}
            >
              <Nfc className="w-4 h-4" />
              <span>
                {scanStep === "connecting" || scanStep === "reading" || scanStep === "decrypting"
                  ? (lang === "en" ? "NFC Transceiving..." : "NFC Đang Truyền Nhận...")
                  : (lang === "en" ? "Trigger Contactless NFC Scan" : "Kích hoạt quét thẻ không tiếp xúc")}
              </span>
            </button>
            
            {(scanStep === "done" || scanStep === "error") && (
              <button
                onClick={resetSimulator}
                className="w-full py-1 px-2.5 hover:bg-slate-100 rounded text-slate-500 text-[10px] border border-slate-200 font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                {lang === "en" ? "Reset Reader State" : "Đặt Lại Thiết Bị Đọc Thẻ"}
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Physical SmartCard & Dynamic Smartphone Simulator Workspace */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-3xl p-5 flex flex-col items-center justify-between relative shadow-inner overflow-hidden min-h-[500px]">
          
          {/* Flash Active Alert Overlay (When read is successful) */}
          <AnimatePresence>
            {flashActive && (
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 bg-emerald-400/25 z-40 pointer-events-none flex items-center justify-center"
              />
            )}
          </AnimatePresence>

          {/* Step indicator */}
          <div className="w-full flex justify-between items-center text-[10px] font-mono font-bold tracking-wider text-slate-400 border-b pb-2 mb-4">
            <span className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${
                scanStep === "idle" ? "bg-slate-400" : 
                scanStep === "done" ? "bg-emerald-500" :
                scanStep === "error" ? "bg-red-500" : "bg-indigo-500 animate-ping"
              }`} />
              {scanStep === "idle" && (lang === "en" ? "STANDBY STATE" : "TRẠNG THÁI SẴN SÀNG")}
              {scanStep === "connecting" && (lang === "en" ? "NFC EMITTING" : "SÓNG NFC KHỞI TẠO")}
              {scanStep === "reading" && (lang === "en" ? "EMV HANDSHAKE" : "KẾT NỐI CHIP EMV")}
              {scanStep === "decrypting" && (lang === "en" ? "DECRYPTING ISO-7816" : "ĐANG GIẢI MÃ APDU")}
              {scanStep === "done" && (lang === "en" ? "SCAN COMPLETED" : "QUÉT THÀNH CÔNG")}
              {scanStep === "error" && (lang === "en" ? "CONNECTION REJECTED" : "HỦY PHIÊN KẾT NỐI")}
            </span>
            <span className="text-zinc-550">NFC ANTENNA CODES: HF 13.56MHZ</span>
          </div>

          {/* Stack Container of Card + Wave + Mobile screen */}
          <div className="flex-1 w-full flex flex-col md:flex-row items-center justify-around gap-6 relative z-10 my-auto">
            
            {/* 1. VISUAL CUSTOMIZABLE CSS CREDIT CARD */}
            <motion.div
              animate={{
                scale: scanStep === "reading" || scanStep === "decrypting" ? 1.05 : 1,
              }}
              whileHover={{ scale: 1.02, rotateY: 3 }}
              className={`w-[260px] h-[160px] shrink-0 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ease-out select-none ${themeClasses[cardTheme].bg}`}
            >
              {/* Card Hologram Foil Decor */}
              <div className={`absolute inset-0 mix-blend-overlay opacity-30 ${themeClasses[cardTheme].overlay}`} />
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-8 -mt-8 rotate-45 pointer-events-none" />

              {/* Card header */}
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono tracking-widest font-black opacity-85">EMV SECURE WALLET</span>
                {/* Contactless symbol styled in canvas and CSS */}
                <div className="flex items-center gap-1 opacity-70">
                  <span className="w-1 h-2.5 border-r border-white/60 rounded-full" />
                  <span className="w-1.5 h-3.5 border-r border-white/70 rounded-full" />
                  <span className="w-2 h-[18px] border-r border-white/80 rounded-full" />
                </div>
              </div>

              {/* Chip Visual Asset */}
              <div className="flex items-center justify-between mt-2">
                <div className="w-9 h-7 bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 rounded-lg relative overflow-hidden border border-amber-600 shadow-inner flex flex-col justify-between p-1 shrink-0">
                  <div className="flex justify-between w-full h-[1px] bg-amber-800/25 absolute top-1/2 left-0 right-0" />
                  <div className="flex justify-between w-[1px] h-full bg-amber-800/25 absolute left-1/2 top-0 bottom-0" />
                  <div className="border border-amber-800/15 rounded-xs w-full h-full flex items-center justify-center">
                    <div className="w-3.5 h-3.5 rounded-full border border-amber-800/20 bg-amber-100/30" />
                  </div>
                </div>

                {/* NFC Core Symbol */}
                <Wifi className="w-4 h-4 text-white/50 -rotate-90" />
              </div>

              {/* Masked PAN display */}
              <div className="mt-2.5 font-mono text-[13px] tracking-widest font-bold opacity-90">
                {cardBrand === "visa" ? "4111 •••• •••• 8892" : "5543 •••• •••• 9012"}
              </div>

              {/* Expiry & Card Holder Names */}
              <div className="flex justify-between items-end">
                <div className="space-y-0.5">
                  <span className="text-[7px] text-white/40 uppercase block font-mono">Card Holder</span>
                  <p className="text-[10px] font-mono font-bold tracking-wide truncate max-w-[130px] leading-tight">
                    {formattedHolder || "CARDHOLDER"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[7px] text-white/40 uppercase block font-mono font-bold">Expiry</span>
                    <span className="text-[9px] font-mono font-extrabold block">08/29</span>
                  </div>

                  {/* Brand logo */}
                  <div className="h-6 w-9 flex items-center justify-center shrink-0">
                    {cardBrand === "visa" ? (
                      <span className="text-xs font-black italic text-zinc-100 tracking-tight text-right flex flex-col leading-none">
                        VISA
                        <span className="text-[5px] text-amber-400 tracking-wider uppercase font-mono font-extrabold">EMV CHIP</span>
                      </span>
                    ) : (
                      <div className="flex items-center relative w-7 h-5">
                        <div className="w-4 h-4 rounded-full bg-rose-500 absolute left-0 mix-blend-screen" />
                        <div className="w-4 h-4 rounded-full bg-amber-400 absolute right-0 mix-blend-screen" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </motion.div>

            {/* 2. NFC ELECTROMAGNENT SPREAD WAVES */}
            <div className="relative h-12 w-full max-w-[50px] md:h-[130px] flex md:flex-col items-center justify-center">
              <AnimatePresence>
                {(scanStep === "reading" || scanStep === "connecting" || scanStep === "decrypting") && (
                  <>
                    <motion.div
                      key="wave1"
                      initial={{ scale: 0.2, opacity: 0.1 }}
                      animate={{ scale: [0.5, 1.3, 1.8], opacity: [0.3, 0.7, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                      className="absolute w-24 h-24 rounded-full border-4 border-indigo-400/40 pointer-events-none"
                    />
                    <motion.div
                      key="wave2"
                      initial={{ scale: 0.1, opacity: 0.1 }}
                      animate={{ scale: [0.2, 0.9, 1.4], opacity: [0.1, 0.5, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
                      className="absolute w-24 h-24 rounded-full border-4 border-emerald-400/30 pointer-events-none"
                    />
                  </>
                )}
              </AnimatePresence>
              <Nfc className={`w-8 h-8 ${
                scanStep === "idle" ? "text-slate-350" : 
                scanStep === "done" ? "text-emerald-500" :
                scanStep === "error" ? "text-red-500 text-flash" : "text-indigo-500 animate-spin"
              }`} />
            </div>

            {/* 3. SIMULATED DIGITAL SMARTPHONE (THE APP CONTAINER) */}
            <div className="w-[230px] h-[350px] bg-slate-900 rounded-3xl p-3 border border-slate-700/80 shadow-2xl relative z-10 flex flex-col justify-between overflow-hidden">
              
              {/* Phone Notch */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-18 h-3.5 bg-slate-950 rounded-b-lg z-20 flex items-center justify-center">
                <span className="w-1 h-1 bg-gray-700 rounded-full" />
              </div>

              {/* Smartphone Application Display Content Screen */}
              <div className="flex-1 bg-slate-950 rounded-2xl relative overflow-hidden pt-4 pb-2 px-2.5 flex flex-col justify-between font-sans text-white">
                
                {/* Simulated App Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-1 mt-1">
                  <span className="text-[8px] font-mono tracking-widest text-[#818CF8] font-black">CHIPREADER MOBILE</span>
                  <div className="flex items-center gap-[3px]">
                    <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[7px] font-mono text-zinc-400">EMV SECURE</span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {/* IDLE SCREEN DISPLAY */}
                  {scanStep === "idle" && (
                    <motion.div
                      key="state-idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col items-center justify-center text-center p-3 space-y-3"
                    >
                      <div className="w-11 h-11 rounded-full bg-indigo-500/10 border border-indigo-505/20 flex items-center justify-center animate-bounce">
                        <Smartphone className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-zinc-100 leading-tight">
                          {lang === "en" ? "Ready to Interface" : "Sẵn sàng Quét Thẻ"}
                        </p>
                        <p className="text-[8px] text-zinc-400 leading-normal font-normal">
                          {lang === "en" ? "Position credit card chip near camera module" : "Đưa vi mạch mặt sau thẻ Visa/Mastercard lại gần máy ảnh"}
                        </p>
                      </div>
                      
                      <button
                        onClick={startNFCScan}
                        className="py-1 px-3 bg-indigo-650 hover:bg-indigo-700 rounded-md text-[8px] font-mono uppercase font-black tracking-widest mt-1 cursor-pointer"
                      >
                        {lang === "en" ? "TAP HERE TO INITIATE" : "NHẤP ĐỂ TÌM THẺ"}
                      </button>
                    </motion.div>
                  )}

                  {/* CONNECTING / SCANNING SCREEN DISPLAY */}
                  {(scanStep === "connecting" || scanStep === "reading" || scanStep === "decrypting") && (
                    <motion.div
                      key="state-progress"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col items-center justify-center text-center p-2 space-y-3"
                    >
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-indigo-400/30 animate-spin" />
                        <Nfc className="w-6 h-6 text-[#818CF8]" />
                      </div>
                      <div className="space-y-1 w-full max-w-[150px]">
                        <p className="text-[9px] font-extrabold uppercase text-slate-100 tracking-wider">
                          {scanStep === "connecting" && (lang === "en" ? "Activating Core..." : "Khởi tạo ăng-ten...")}
                          {scanStep === "reading" && (lang === "en" ? "Reading Chip..." : "Đang đọc vi mạch...")}
                          {scanStep === "decrypting" && (lang === "en" ? "Decrypting ISO..." : "Giải mã ISO APDU...")}
                        </p>
                        <div className="h-1 bg-slate-800 rounded-full w-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-indigo-400"
                            animate={{ width: `${scanProgress}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                        <span className="text-[7px] font-mono text-indigo-300 block font-bold">{scanProgress}% completed</span>
                      </div>
                    </motion.div>
                  )}

                  {/* SCAN ERROR REJECTED DISPLAY */}
                  {scanStep === "error" && (
                    <motion.div
                      key="state-error"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col items-center justify-center text-center p-2 space-y-2.5"
                    >
                      <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-[10px] uppercase text-red-500 leading-tight">
                          {lang === "en" ? "NFC Signal Interrupted" : "Mất tín hiệu NFC"}
                        </h4>
                        <p className="text-[7px] text-zinc-400 leading-relaxed max-w-[150px] mx-auto">
                          {lang === "en" 
                            ? "ISO-7816 Error standard. Scratched chip or card moved too fast." 
                            : "Vi mạch EMV bị chặn, hoặc khoảng cách truyền nhận xa quá phạm vi cho phép (Yêu cầu < 4cm)."}
                        </p>
                      </div>
                      <button
                        onClick={startNFCScan}
                        className="py-1 px-2 bg-red-950/40 text-red-400 hover:bg-neutral-800 rounded text-[7px] font-mono font-bold uppercase transition-colors"
                      >
                        {lang === "en" ? "Retry handshake" : "Quét lại thẻ"}
                      </button>
                    </motion.div>
                  )}

                  {/* SCAN OK SUCCESS DISPLAY */}
                  {scanStep === "done" && (
                    <motion.div
                      key="state-done"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col justify-between p-1.5 pt-3"
                    >
                      <div className="text-center space-y-1">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-505/20 flex items-center justify-center mx-auto mb-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </div>
                        <h4 className="font-black text-[9px] text-[#A7F3D0] uppercase tracking-wider leading-none">
                          {lang === "en" ? "EMV Data Decrypted" : "Giải mã EMV Thành Công"}
                        </h4>
                      </div>

                      {/* Display table of parsed info derived from EMV parsing algorithm */}
                      <div className="bg-slate-900/40 border border-white/5 rounded-xl p-2 font-mono text-[7.5px] text-zinc-300 space-y-1.5 my-2">
                        <div className="flex justify-between border-b border-white/5 pb-0.5 text-[7px]">
                          <span className="text-zinc-500">TAG DUMP</span>
                          <span className="text-[#818CF8]">CARD PARSE VALUE</span>
                        </div>
                        
                        <div className="flex justify-between items-center whitespace-nowrap overflow-hidden">
                          <span className="text-zinc-500">5F20 CardHolder</span>
                          <span className="font-bold text-white max-w-[100px] truncate">{formattedHolder || "PHAN ANH"}</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-zinc-500">5A Card No</span>
                          <span className="font-bold text-zinc-100">
                            {cardBrand === "visa" ? "4111 22•• •••• 8892" : "5543 88•• •••• 9012"}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-zinc-500">5F24 Expiry</span>
                          <span className="font-bold text-zinc-150">08/29 (Valid)</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-zinc-500">4F Appl ID AID</span>
                          <span className="text-amber-305 font-bold">
                            {cardBrand === "visa" ? "A0000000031010" : "A0000000041010"}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-zinc-500">9F36 Trans Count</span>
                          <span className="text-emerald-400 font-bold">0x003D (Decoded)</span>
                        </div>
                      </div>

                      <div className="border-t border-white/5 pt-1 text-center">
                        <span className="text-[6px] text-emerald-400 font-mono font-bold block uppercase">
                          ✓ SECURE CRYPTO TRANSACTION TOKEN VERIFIED
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom interactive navigation bar */}
                <div className="border-t border-white/5 pt-1.5 flex justify-between items-center text-[7px] text-zinc-500 font-mono font-medium">
                  <span>ISO-7816 COMPLIANT</span>
                  <span>v1.0.4-BETA</span>
                </div>

              </div>

              {/* Smartphone Bottom Home Bar */}
              <div className="w-16 h-1 bg-slate-700 rounded-full mx-auto mt-2" />
            </div>

          </div>
        </div>

      </div>

      {/* Expandable APDU Terminal Logs Console Simulator Section */}
      <AnimatePresence>
        {showLogs && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-slate-150 pt-5 mt-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span>NFC Contactless APDU ISO-7816 Console Logger</span>
              </h4>
              <button
                onClick={() => setTerminalLogs([])}
                className="text-[9px] font-bold font-mono text-zinc-400 hover:text-red-500 uppercase"
              >
                {lang === "en" ? "Clear Console Logs" : "Dọn dẹp log"}
              </button>
            </div>

            <div className="w-full bg-slate-950 rounded-xl p-4 font-mono text-xs text-emerald-400 space-y-2 h-[180px] overflow-y-auto shadow-inner border border-slate-800">
              
              {terminalLogs.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center text-zinc-500 italic pb-2 text-[11px]">
                  {lang === "en" 
                    ? "Console standby. Start an NFC Scan above to trace high-frequency ISO-7816 APDU secure communications." 
                    : "Console sẵn sàng. Kích hoạt quét thẻ để theo dõi các bản log lệnh giao tiếp APDU bảo mật NFC."}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {terminalLogs.map((log, index) => (
                    <div key={index} className="text-[10px] sm:text-[11px] leading-relaxed select-text">
                      {log.direction === "tx" && (
                        <span className="block text-sky-400">
                          <span className="font-extrabold text-[#38BDF8] mr-2">TX --&gt;</span>
                          {log.message} {log.hex && <span className="text-zinc-550 ml-1.5">[{log.hex}]</span>}
                        </span>
                      )}
                      {log.direction === "rx" && (
                        <span className="block text-emerald-400">
                          <span className="font-extrabold text-[#34D399] mr-2">RX &lt;--</span>
                          {log.message} {log.hex && <span className="text-green-500/80 ml-1.5 bg-green-950/40 px-1 py-0.5 rounded font-black">SW: {log.hex}</span>}
                        </span>
                      )}
                      {log.direction === "system" && (
                        <span className="block text-zinc-400 font-bold py-0.5">
                          <span className="text-indigo-400 mr-2">[SYS]</span>
                          {log.message}
                        </span>
                      )}
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              )}
            </div>

            <div className="rounded-lg bg-indigo-50 border border-indigo-150 p-3 flex gap-2 text-xs text-indigo-805 leading-relaxed font-normal">
              <Info className="w-4 h-4 shrink-0 text-indigo-500 mt-0.5" />
              <div>
                <p className="font-bold uppercase text-[9px] tracking-wider mb-0.5 text-indigo-900">
                  {lang === "en" ? "Academic NFC Cryptography Decoded" : "Cơ sở Khoa học Mật mã NFC EMV"}
                </p>
                <p className="text-[10px] text-indigo-800">
                  {lang === "en" 
                    ? "In production, the mobile application acts as a secure local router sending standard ISO/IEC 7816-4 APDU command binaries over secure contactless antennas. This enables direct contactless checkouts as approved standard financial transactions without storing raw decryption keys on cloud servers."
                    : "Trong thực tế, ứng dụng di động đóng vai trò là một bộ định tuyến cục bộ gửi các tập lệnh nhị phân APDU tiêu chuẩn ISO/IEC 7816-4 qua sóng vô tuyến NFC. Điều này cho phép bắt cặp và kiểm tra tính xác thực của thẻ thanh toán tại chỗ mà không làm rò rỉ mã bảo mật lên máy chủ trực tuyến."}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
