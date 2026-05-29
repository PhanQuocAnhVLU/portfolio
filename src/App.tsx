import * as React from "react";
import { useState, useRef, useEffect } from "react";
import { 
  defaultPortfolioData, 
  PortfolioData, 
  Project, 
  Skill, 
  Education, 
  Experience 
} from "./data";
import { InteractiveLab } from "./components/InteractiveLab";
import { 
  Mail, 
  Phone, 
  Github, 
  Linkedin, 
  MapPin, 
  Globe, 
  ExternalLink, 
  Download, 
  Upload, 
  RefreshCw, 
  Languages, 
  Edit3, 
  Plus, 
  Trash2, 
  Eye, 
  Printer, 
  Palette, 
  BookOpen, 
  Briefcase, 
  Code, 
  CheckCircle2, 
  Save, 
  ChevronRight, 
  Check, 
  Sparkles, 
  Maximize2,
  Minimize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // State for language: 'en' (English) or 'vi' (Vietnamese)
  const [lang, setLang] = useState<"en" | "vi">("en");
  
  // State for active theme accent color
  const [accentColor, setAccentColor] = useState<"indigo" | "emerald" | "violet" | "rose" | "sky">("indigo");
  
  // State for active view mode: 'interactive' (standard portfolio) or 'document' (A4 print layout preview)
  const [viewMode, setViewMode] = useState<"interactive" | "document">("interactive");
  
  // State for edit mode (when active, inline editing elements are shown)
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  
  // The actual live data state
  const [data, setData] = useState<PortfolioData>(() => {
    try {
      const saved = localStorage.getItem("portfolio_cv_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.profile && parsed?.projects) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Error loading cached portfolio data", e);
    }
    return defaultPortfolioData;
  });

  // Auto-save edited data to local storage on change
  useEffect(() => {
    try {
      localStorage.setItem("portfolio_cv_data", JSON.stringify(data));
    } catch (e) {
      console.error("Error saving cached portfolio data", e);
    }
  }, [data]);
  
  // State for project customizer modal/form
  const [editingProject, setEditingProject] = useState<{ index: number; project: Project } | null>(null);
  
  // Ref for local file upload of config JSON
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scout state: display notification when content is edited or imported
  const [uiNotification, setUiNotification] = useState<string | null>(null);

  const showNotification = (message: string) => {
    setUiNotification(message);
    setTimeout(() => {
      setUiNotification(null);
    }, 4000);
  };

  // Helper trigger to print the CV properly
  const handlePrint = () => {
    window.print();
  };

  // Accent styles generator
  const getAccentClass = (type: "bg" | "text" | "border" | "hoverBg" | "focusRing" | "gradient" | "fill") => {
    const maps = {
      indigo: {
        bg: "bg-brand-600",
        text: "text-brand-600",
        border: "border-brand-600",
        hoverBg: "hover:bg-brand-700",
        focusRing: "focus:ring-brand-500",
        gradient: "from-brand-600 to-indigo-800",
        fill: "fill-brand-600",
      },
      emerald: {
        bg: "bg-emerald-600",
        text: "text-emerald-600",
        border: "border-emerald-600",
        hoverBg: "hover:bg-emerald-700",
        focusRing: "focus:ring-emerald-500",
        gradient: "from-emerald-600 to-teal-800",
        fill: "fill-emerald-600",
      },
      violet: {
        bg: "bg-violet-600",
        text: "text-violet-600",
        border: "border-violet-600",
        hoverBg: "hover:bg-violet-700",
        focusRing: "focus:ring-violet-500",
        gradient: "from-violet-600 to-purple-800",
        fill: "fill-violet-600",
      },
      rose: {
        bg: "bg-rose-600",
        text: "text-rose-600",
        border: "border-rose-600",
        hoverBg: "hover:bg-rose-700",
        focusRing: "focus:ring-rose-500",
        gradient: "from-rose-600 to-pink-800",
        fill: "fill-rose-600",
      },
      sky: {
        bg: "bg-sky-600",
        text: "text-sky-600",
        border: "border-sky-600",
        hoverBg: "hover:bg-sky-700",
        focusRing: "focus:ring-sky-500",
        gradient: "from-sky-600 to-indigo-700",
        fill: "fill-sky-600",
      }
    };
    return maps[accentColor][type];
  };

  // Inline updater for profile string values
  const updateProfileField = (field: keyof typeof data.profile, value: string, subLang?: "en" | "vi") => {
    setData(prev => {
      const updatedProfile = { ...prev.profile };
      if (subLang) {
        const obj = updatedProfile[field] as { en: string; vi: string };
        updatedProfile[field] = { ...obj, [subLang]: value } as any;
      } else {
        updatedProfile[field] = value as any;
      }
      return { ...prev, profile: updatedProfile };
    });
  };

  // Export current data as JSON
  const exportToJSON = () => {
    const fileData = JSON.stringify(data, null, 2);
    const blob = new Blob([fileData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `portfolio-cv-${data.profile.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification(lang === "en" ? "Config exported successfully!" : "Đã xuất cấu hình thành công!");
  };

  // Import JSON configuration
  const importFromJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsedData = JSON.parse(event.target?.result as string);
          if (parsedData.profile && parsedData.skills && parsedData.projects) {
            setData(parsedData);
            showNotification(lang === "en" ? "Config imported successfully!" : "Đã nhập cấu hình thành công!");
          } else {
            alert(lang === "en" ? "Invalid format. Make sure the JSON file matches the portfolio schema." : "Cấu trúc file không đúng định dạng mẫu.");
          }
        } catch (err) {
          alert(lang === "en" ? "Error parsing JSON." : "Lỗi khi xử lý file cấu hình JSON.");
        }
      };
    }
  };

  // Reset data to original placeholder
  const resetToDefault = () => {
    if (window.confirm(lang === "en" ? "Are you sure you want to reset all custom edits?" : "Bạn có chắc chắn muốn khôi phục về mẫu mặc định ban đầu không?")) {
      try {
        localStorage.removeItem("portfolio_cv_data");
      } catch (e) {
        console.error("Error clearing cached data during reset", e);
      }
      setData(defaultPortfolioData);
      showNotification(lang === "en" ? "Reset to original template." : "Đã đặt lại về dữ liệu mẫu ban đầu.");
    }
  };

  // Skills dynamic CRUD
  const handleUpdateSkillLevel = (index: number, level: number) => {
    setData(prev => {
      const updatedSkills = [...prev.skills];
      updatedSkills[index] = { ...updatedSkills[index], level: Math.min(100, Math.max(0, level)) };
      return { ...prev, skills: updatedSkills };
    });
  };

  const handleUpdateSkillName = (index: number, name: string) => {
    setData(prev => {
      const updatedSkills = [...prev.skills];
      updatedSkills[index] = { ...updatedSkills[index], name };
      return { ...prev, skills: updatedSkills };
    });
  };

  const handleAddSkill = (category: "it" | "design" | "language") => {
    const newSkill: Skill = {
      name: lang === "en" ? "New Skill" : "Kỹ năng mới",
      level: 80,
      category
    };
    setData(prev => ({
      ...prev,
      skills: [...prev.skills, newSkill]
    }));
    showNotification(lang === "en" ? "Added new skill!" : "Đã thêm kỹ năng mới!");
  };

  const handleDeleteSkill = (index: number) => {
    setData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  // Projects customization CRUD helpers
  const handleOpenEditProject = (index: number) => {
    setEditingProject({
      index,
      project: JSON.parse(JSON.stringify(data.projects[index]))
    });
  };

  const handleSaveProject = () => {
    if (editingProject) {
      setData(prev => {
        const list = [...prev.projects];
        list[editingProject.index] = editingProject.project;
        return { ...prev, projects: list };
      });
      setEditingProject(null);
      showNotification(lang === "en" ? "Project updated successfully!" : "Cập nhật dự án thành công!");
    }
  };

  const handleAddProject = () => {
    const newProject: Project = {
      title: lang === "en" ? "Amazing Project Title" : "Tên dự án ấn tượng mới",
      role: { en: "Role / Contributor", vi: "Vai trò trong dự án" },
      description: {
        en: "Describe the incredible solution you built in a few lines. Explain the problems solved.",
        vi: "Mô tả giải pháp ấn tượng bạn đã phát triển trong một vài dòng ngắn gọn. Tập trung vào vấn đề giải quyết.",
      },
      tech: ["React", "TypeScript", "Figma"],
      highlights: {
        en: ["Feature one details.", "Highlight performance gains."],
        vi: ["Chi tiết tính năng nổi bật thứ nhất.", "Minh họa hiệu năng hệ thống cải thiện."],
      }
    };
    setData(prev => ({
      ...prev,
      projects: [...prev.projects, newProject]
    }));
    showNotification(lang === "en" ? "Added new project card!" : "Đã thêm thẻ dự án mới!");
  };

  const handleDeleteProject = (index: number) => {
    if (window.confirm(lang === "en" ? "Remove this project?" : "Xóa dự án này?")) {
      setData(prev => ({
        ...prev,
        projects: prev.projects.filter((_, i) => i !== index)
      }));
    }
  };

  // Chronological sections helper
  const handleAddEducation = () => {
    const item: Education = {
      school: { en: "Institution Name", vi: "Tên trường / Học viện" },
      major: { en: "Field of Study / Degree", vi: "Ngành học hoặc Chứng chỉ" },
      duration: "2024 - 2025"
    };
    setData(prev => ({ ...prev, education: [...prev.education, item] }));
  };

  const handleAddExperience = () => {
    const item: Experience = {
      role: { en: "Your Role (e.g. Intern, Designer)", vi: "Vị trí của bạn" },
      company: { en: "Company / Project Hub", vi: "Tên doanh nghiệp / Đơn vị" },
      duration: "2024",
      details: {
        en: ["Core contribution one", "Core contribution two"],
        vi: ["Đóng góp chính thứ nhất", "Đóng góp chính thứ hai"]
      }
    };
    setData(prev => ({ ...prev, experience: [...prev.experience, item] }));
  };

  return (
    <div className={`min-h-screen bg-[#F9FAFB] font-sans text-gray-900 antialiased selection:bg-blue-100 transition-colors duration-200`}>
      
      {/* Visual notification toasts */}
      <AnimatePresence>
        {uiNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-gray-900 border border-gray-800 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3"
            id="ui-notification"
          >
            <Sparkles className="w-5 h-5 text-blue-400" />
            <span className="text-sm font-medium">{uiNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main control navigation panel (floating top header) */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 no-print transition-all duration-300 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap gap-4 items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-900 font-extrabold tracking-tight bg-gray-50`}>
              CV
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-gray-900 tracking-tight leading-tight uppercase">IT & Portfolio CV Builder</h1>
              <p className="text-[11px] text-gray-500 font-normal tracking-wider uppercase">{lang === "en" ? "Clean Minimalism Preset" : "Thiết kế Tinh Gọn Hiện Đại"}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Switcher */}
            <div className="bg-slate-100 p-0.5 rounded-xl flex gap-1 border border-slate-200">
              <button
                onClick={() => setViewMode("interactive")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                  viewMode === "interactive" 
                    ? "bg-white text-slate-900 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
                title="Interactive Portfolio Website Mode"
              >
                <Globe className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === "en" ? "Website Mode" : "Trang Portfolio"}</span>
              </button>
              <button
                onClick={() => setViewMode("document")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                  viewMode === "document" 
                    ? "bg-white text-slate-900 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
                title="Print-ready Resume Mode"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === "en" ? "Printable Resume" : "Bản in A4"}</span>
              </button>
            </div>

            {/* Language Selection */}
            <button
              onClick={() => {
                setLang(lang === "en" ? "vi" : "en");
                showNotification(lang === "en" ? "Chuyển sang Tiếng Việt" : "Switched to English");
              }}
              className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Toggle Language"
            >
              <Languages className={`w-4 h-4 ${getAccentClass("text")}`} />
              <span>{lang === "en" ? "VIE" : "ENG"}</span>
            </button>

            {/* Accent Selector */}
            <div className="flex items-center gap-1.5 px-2 border-r border-slate-200">
              {(["indigo", "emerald", "violet", "rose", "sky"] as const).map((color) => {
                const colorHex = {
                  indigo: "bg-indigo-500",
                  emerald: "bg-emerald-500",
                  violet: "bg-violet-500",
                  rose: "bg-rose-500",
                  sky: "bg-sky-500",
                }[color];
                return (
                  <button
                    key={color}
                    onClick={() => {
                      setAccentColor(color);
                      showNotification(lang === "en" ? `Color palette changed` : `Đã đổi tông màu giao diện`);
                    }}
                    className={`w-4 h-4 rounded-full ${colorHex} transition-all duration-150 relative ${
                      accentColor === color ? "scale-125 ring-2 ring-offset-2 ring-slate-400" : "opacity-80 hover:opacity-100"
                    }`}
                  />
                );
              })}
            </div>

            {/* Customizer Switch Toggle */}
            <button
              onClick={() => {
                setIsEditMode(!isEditMode);
                showNotification(!isEditMode 
                  ? (lang === "en" ? "Edit Mode Activated! Click edit buttons everywhere." : "Đã bật chế độ chỉnh sửa! Nhấp vào các nút edit trên trang.") 
                  : (lang === "en" ? "Reading Mode Activated." : "Trở lại chế độ xem.")
                );
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isEditMode 
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/10" 
                  : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Edit3 className={`w-3.5 h-3.5 ${isEditMode ? "text-amber-400" : getAccentClass("text")}`} />
              <span>{isEditMode ? (lang === "en" ? "Edit Mode: ON" : "Đang sửa CV") : (lang === "en" ? "Edit Mode: OFF" : "Chỉnh sửa CV")}</span>
            </button>

            {/* Reset / Backup utility tools */}
            <div className="flex items-center gap-1">
              <button
                onClick={exportToJSON}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl border border-slate-200"
                title={lang === "en" ? "Export Backup File" : "Xuất file sao lưu dữ liệu (.json)"}
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl border border-slate-200"
                title={lang === "en" ? "Import Edited Backup" : "Nhập file sao lưu dữ liệu (.json)"}
              >
                <Upload className="w-4 h-4" />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={importFromJSON} 
                accept=".json" 
                className="hidden" 
              />
              <button
                onClick={resetToDefault}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                title={lang === "en" ? "Restore default template" : "Khôi phục mẫu mặc định gốc"}
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* Hero Welcome banner for customizable mode */}
      {isEditMode && (
        <div className="bg-slate-900 text-slate-100 py-3 px-4 text-center text-xs flex items-center justify-center gap-3 border-b border-slate-800 no-print">
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-semibold ring-1 ring-inset ring-amber-500/20">
            PRO WORKSPACE
          </span>
          <p>
            {lang === "en" 
              ? "You can type directly into the fields marked with yellow pencils, modify skills levels, add items, and export back to customize this template!" 
              : "Bạn có thể tự gõ nội dung vào các khung có hình bút màu vàng, đổi mức kỹ năng, thêm mục mới và tải về file hoàn chỉnh!"}
          </p>
          <button 
            onClick={() => setIsEditMode(false)}
            className="text-white font-bold underline ml-2 hover:text-slate-200"
          >
            {lang === "en" ? "Done" : "Đóng"}
          </button>
        </div>
      )}

      {/* MODE 1: Interactive Screen Mode */}
      {viewMode === "interactive" && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* LEFT PROFILE CARD - STICKY PANEL */}
            <section className="lg:col-span-4 bg-white rounded-xl border border-gray-200 shadow-xs p-6 sm:p-8 sticky top-24">
              
              {/* Beautiful decorative grid background for the avatar */}
              <div className="relative mb-6 rounded-xl overflow-hidden py-8 px-4 flex flex-col items-center text-center bg-gray-50 border border-gray-200 text-gray-900">
                <div className="absolute inset-0 opacity-5 overflow-hidden">
                  <svg className="w-full h-full" width="100%" height="100%">
                    <defs>
                      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="black" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>
                </div>
                
                {/* Minimalist modern profile initials card */}
                <div className="relative w-24 h-24 rounded-xl p-0.5 mb-4 bg-gray-200 border border-gray-300 shadow-xs flex items-center justify-center">
                  <div className="w-full h-full rounded-lg bg-white flex items-center justify-center overflow-hidden">
                    <span className="font-sans text-2xl font-black tracking-tight text-gray-900">
                      {data.profile.name.split(" ").slice(-2).map(n => n[0]).join("") || "IT"}
                    </span>
                  </div>
                </div>

                {/* Inline Name Customizer */}
                {isEditMode ? (
                  <div className="w-full px-4 mb-2">
                    <label className="text-[10px] text-amber-600 font-bold uppercase block text-left mb-1">Name / Tên đại diện</label>
                    <input 
                      type="text" 
                      value={data.profile.name}
                      onChange={(e) => updateProfileField("name", e.target.value)}
                      className="w-full text-center bg-white border border-amber-400 rounded-lg p-1.5 text-base font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  </div>
                ) : (
                  <h2 className="text-xl font-extrabold tracking-tight text-gray-950 mb-1.5">
                    {data.profile.name}
                  </h2>
                )}

                {/* Inline Title Customizer */}
                {isEditMode ? (
                  <div className="w-full px-4 mb-1">
                    <label className="text-[10px] text-amber-600 font-bold uppercase block text-left mb-1">Title ({lang.toUpperCase()})</label>
                    <input 
                      type="text" 
                      value={data.profile.title[lang]}
                      onChange={(e) => updateProfileField("title", e.target.value, lang)}
                      className="w-full text-center bg-white border border-amber-400 rounded-lg p-1.5 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  </div>
                ) : (
                  <p className="text-xs font-semibold font-mono tracking-wider py-1 px-3 rounded-md bg-gray-200/50 text-gray-800">
                    {data.profile.title[lang]}
                  </p>
                )}

                {/* Dual specialization pill badge */}
                <div className="flex gap-2.5 mt-4">
                  <span className="text-[9px] uppercase font-bold tracking-widest bg-white border border-gray-200 text-gray-600 px-2.5 py-1 rounded">IT Intern</span>
                  <span className="text-[9px] uppercase font-bold tracking-widest bg-white border border-gray-200 text-gray-600 px-2.5 py-1 rounded">UI/UX DESIGN</span>
                </div>

              </div>

              {/* Bio description */}
              <div className="mb-6 pb-6 border-b border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    {lang === "en" ? "About Me" : "Tóm tắt bản thân"}
                  </h3>
                  {isEditMode && <span className="text-[10px] bg-amber-500/10 text-amber-600 px-1 py-0.5 rounded font-mono font-bold">MUTABLE</span>}
                </div>
                
                {isEditMode ? (
                  <textarea 
                    value={data.profile.bio[lang]}
                    onChange={(e) => updateProfileField("bio", e.target.value, lang)}
                    className="w-full text-sm bg-amber-50/40 border border-amber-400/40 rounded-xl p-2.5 text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-amber-400 h-32"
                  />
                ) : (
                  <p className="text-sm font-normal text-gray-650 leading-relaxed font-sans">
                    {data.profile.bio[lang]}
                  </p>
                )}
              </div>

              {/* Personal details list */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  {lang === "en" ? "Contact & Info" : "Thông tin liên hệ"}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-3.5 group">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-gray-50 border border-gray-100 transition-colors group-hover:bg-gray-100">
                    <MapPin className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-none mb-1">
                      {lang === "en" ? "Location" : "Địa chỉ"}
                    </p>
                    {isEditMode ? (
                      <input 
                        type="text" 
                        value={data.profile.location[lang]}
                        onChange={(e) => updateProfileField("location", e.target.value, lang)}
                        className="w-full text-xs font-bold text-gray-800 bg-amber-50/40 border border-amber-400/40 rounded-md p-1 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs font-semibold text-gray-900">{data.profile.location[lang]}</p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-3.5 group">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-gray-50 border border-gray-100 transition-colors group-hover:bg-gray-100">
                    <Mail className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-none mb-1">
                      Email
                    </p>
                    {isEditMode ? (
                      <input 
                        type="text" 
                        value={data.profile.email}
                        onChange={(e) => updateProfileField("email", e.target.value)}
                        className="w-full text-xs font-bold text-gray-800 bg-amber-50/40 border border-amber-400/40 rounded-md p-1 focus:outline-none"
                      />
                    ) : (
                      <a href={`mailto:${data.profile.email}`} className="text-xs font-semibold text-gray-900 hover:text-blue-600 transition-colors">{data.profile.email}</a>
                    )}
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-3.5 group">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-gray-50 border border-gray-100 transition-colors group-hover:bg-gray-100">
                    <Phone className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-none mb-1">
                      {lang === "en" ? "Phone" : "Điện thoại"}
                    </p>
                    {isEditMode ? (
                      <input 
                        type="text" 
                        value={data.profile.phone}
                        onChange={(e) => updateProfileField("phone", e.target.value)}
                        className="w-full text-xs font-bold text-gray-800 bg-amber-50/40 border border-amber-400/40 rounded-md p-1 focus:outline-none"
                      />
                    ) : (
                      <a href={`tel:${data.profile.phone}`} className="text-xs font-semibold text-gray-900 hover:text-blue-600 transition-colors">{data.profile.phone}</a>
                    )}
                  </div>
                </div>

                {/* GitHub */}
                <div className="flex items-center gap-3.5 group">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-gray-50 border border-gray-100 transition-colors group-hover:bg-gray-100">
                    <Github className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-none mb-1">
                      GitHub
                    </p>
                    {isEditMode ? (
                      <input 
                        type="text" 
                        value={data.profile.github}
                        onChange={(e) => updateProfileField("github", e.target.value)}
                        className="w-full text-xs font-bold text-gray-800 bg-amber-50/40 border border-amber-400/40 rounded-md p-1 focus:outline-none"
                      />
                    ) : (
                      <a href={`https://${data.profile.github}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-gray-900 hover:text-blue-600 transition-colors flex items-center gap-1">
                        {data.profile.github}
                        <ExternalLink className="w-3 h-3 text-gray-400" />
                      </a>
                    )}
                  </div>
                </div>

                {/* LinkedIn */}
                <div className="flex items-center gap-3.5 group">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-gray-50 border border-gray-100 transition-colors group-hover:bg-gray-100">
                    <Linkedin className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-none mb-1">
                      LinkedIn
                    </p>
                    {isEditMode ? (
                      <input 
                        type="text" 
                        value={data.profile.linkedin}
                        onChange={(e) => updateProfileField("linkedin", e.target.value)}
                        className="w-full text-xs font-bold text-gray-800 bg-amber-50/40 border border-amber-400/40 rounded-md p-1 focus:outline-none"
                      />
                    ) : (
                      <a href={`https://${data.profile.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-gray-900 hover:text-blue-600 transition-colors flex items-center gap-1">
                        {data.profile.linkedin}
                        <ExternalLink className="w-3 h-3 text-gray-400" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Download CV CTA & Guidelines */}
              <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                <button
                  onClick={() => setViewMode("document")}
                  className="w-full py-3.5 px-4 rounded-lg font-bold text-xs tracking-wider uppercase text-white transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer bg-gray-900 hover:bg-gray-800"
                >
                  <Printer className="w-4 h-4 text-emerald-300" />
                  <span>{lang === "en" ? "Generate PDF Resume" : "Tạo Bản In PDF Trực Tiếp"}</span>
                </button>
                <p className="text-[10px] text-gray-400 mt-2 font-normal uppercase tracking-wide">
                  {lang === "en" ? "Tip: Click to open document mode and press Ctrl+P" : "Mẹo: Tải dữ liệu tùy biến về và ấn Ctrl+P ở Giao Diện In để lưu PDF"}
                </p>
              </div>

            </section>

            {/* RIGHT SCROLLABLE DETAILS PANEL */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* LIVE INTERACTIVE LAB */}
              <InteractiveLab lang={lang} getAccentClass={getAccentClass} />
              
              {/* SKILLS SECTION BENTO-BOX */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-6 sm:p-8">
                
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-200/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                      <Code className="w-5 h-5 text-gray-700" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-gray-950">
                        {lang === "en" ? "Skills Matrix" : "Bản đồ kỹ năng"}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {lang === "en" ? "Technical proficiency, design, & languages" : "Kỹ năng chuyên môn, thiết kế và trao đổi"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Add skill dropdown quick triggers */}
                    {isEditMode && (
                      <div className="flex flex-wrap gap-1">
                        <button 
                          onClick={() => handleAddSkill("it")}
                          className="px-2.5 py-1 rounded bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-750 font-bold font-mono text-[10px] flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> +IT
                        </button>
                        <button 
                          onClick={() => handleAddSkill("design")}
                          className="px-2.5 py-1 rounded bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-755 font-bold font-mono text-[10px] flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> +Design
                        </button>
                        <button 
                          onClick={() => handleAddSkill("language")}
                          className="px-2.5 py-1 rounded bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-760 font-bold font-mono text-[10px] flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> +Soft
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sub-grid of Skills categories */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Category 1: IT & Development */}
                  <div>
                    <h4 className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-4 flex items-center justify-between">
                      <span>{lang === "en" ? "Development & Tools" : "Phát triển Phần mềm"}</span>
                      <span className="text-[10px] font-mono text-gray-600 font-bold px-1.5 py-0.5 rounded bg-gray-100/80 border border-gray-200/50">CODE</span>
                    </h4>
                    <div className="space-y-4">
                      {data.skills.filter(s => s.category === "it").map((skill, index) => {
                        const originalIndex = data.skills.findIndex(s => s.name === skill.name);
                        return (
                          <div key={skill.name + index} className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              {isEditMode ? (
                                <input
                                  type="text"
                                  value={skill.name}
                                  onChange={(e) => handleUpdateSkillName(originalIndex, e.target.value)}
                                  className="text-xs font-bold text-gray-800 bg-amber-50 border border-amber-400/40 rounded px-1 max-w-[150px]"
                                />
                              ) : (
                                <span className="text-xs font-medium text-gray-800">{skill.name}</span>
                              )}
                              
                              <div className="flex items-center gap-2">
                                {isEditMode ? (
                                  <input 
                                    type="number" 
                                    value={skill.level}
                                    onChange={(e) => handleUpdateSkillLevel(originalIndex, parseInt(e.target.value) || 0)}
                                    className="w-12 text-center text-xs text-amber-600 bg-amber-50 border border-amber-400/40 rounded px-0.5"
                                  />
                                ) : (
                                  <span className="text-[10px] font-bold font-mono text-gray-500">{skill.level}%</span>
                                )}
                                {isEditMode && (
                                  <button onClick={() => handleDeleteSkill(originalIndex)} className="text-gray-400 hover:text-red-500">
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gray-900 rounded-full transition-all duration-500"
                                style={{ width: `${skill.level}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Category 2: UI/UX & Creative Assets DESIGN / Languages */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-4 flex items-center justify-between">
                        <span>{lang === "en" ? "Creative & Design" : "Thiết kế & Sáng tạo"}</span>
                        <span className="text-[10px] font-mono text-gray-600 font-bold px-1.5 py-0.5 rounded bg-gray-100/80 border border-gray-200/50">DESIGN</span>
                      </h4>
                      <div className="space-y-4">
                        {data.skills.filter(s => s.category === "design").map((skill, index) => {
                          const originalIndex = data.skills.findIndex(s => s.name === skill.name);
                          return (
                            <div key={skill.name + index} className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                {isEditMode ? (
                                  <input
                                    type="text"
                                    value={skill.name}
                                    onChange={(e) => handleUpdateSkillName(originalIndex, e.target.value)}
                                    className="text-xs font-bold text-gray-800 bg-amber-50 border border-amber-400/40 rounded px-1 max-w-[150px]"
                                  />
                                ) : (
                                  <span className="text-xs font-medium text-gray-800">{skill.name}</span>
                                )}
                                
                                <div className="flex items-center gap-2">
                                  {isEditMode ? (
                                    <input 
                                      type="number" 
                                      value={skill.level}
                                      onChange={(e) => handleUpdateSkillLevel(originalIndex, parseInt(e.target.value) || 0)}
                                      className="w-12 text-center text-xs text-amber-600 bg-amber-50 border border-amber-400/40 rounded px-0.5"
                                    />
                                  ) : (
                                    <span className="text-[10px] font-bold font-mono text-gray-500">{skill.level}%</span>
                                  )}
                                  {isEditMode && (
                                    <button onClick={() => handleDeleteSkill(originalIndex)} className="text-gray-400 hover:text-red-500">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gray-700 rounded-full transition-all duration-500"
                                  style={{ width: `${skill.level}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Category 3: English Communication / Adaptability */}
                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-4 flex items-center justify-between">
                        <span>{lang === "en" ? "English & Soft Skills" : "Tiếng Anh & Kỹ năng bổ trợ"}</span>
                        <span className="text-[10px] font-mono text-gray-600 font-bold px-1.5 py-0.5 rounded bg-gray-100/80 border border-gray-200/50">GLO/COMM</span>
                      </h4>
                      <div className="space-y-4">
                        {data.skills.filter(s => s.category === "language").map((skill, index) => {
                          const originalIndex = data.skills.findIndex(s => s.name === skill.name);
                          return (
                            <div key={skill.name + index} className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                {isEditMode ? (
                                  <input
                                    type="text"
                                    value={skill.name}
                                    onChange={(e) => handleUpdateSkillName(originalIndex, e.target.value)}
                                    className="text-xs font-bold text-gray-800 bg-amber-50 border border-amber-400/40 rounded px-1 max-w-[150px]"
                                  />
                                ) : (
                                  <span className="text-xs font-medium text-gray-800">{skill.name}</span>
                                )}
                                
                                <div className="flex items-center gap-2">
                                  {isEditMode ? (
                                    <input 
                                      type="number" 
                                      value={skill.level}
                                      onChange={(e) => handleUpdateSkillLevel(originalIndex, parseInt(e.target.value) || 0)}
                                      className="w-12 text-center text-xs text-amber-600 bg-amber-50 border border-amber-400/40 rounded px-0.5"
                                    />
                                  ) : (
                                    <span className="text-[10px] font-bold font-mono text-gray-500">{skill.level}%</span>
                                  )}
                                  {isEditMode && (
                                    <button onClick={() => handleDeleteSkill(originalIndex)} className="text-gray-400 hover:text-red-500">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gray-650 rounded-full transition-all duration-500"
                                  style={{ width: `${skill.level}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                </div>

              </section>

              {/* PROJECTS SECTION GALLERY */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-6 sm:p-8 sign-project-section">
                
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-200/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-gray-700" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-gray-950">
                        {lang === "en" ? "Practical Side Projects" : "Các dự án cá nhân & Nhóm"}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {lang === "en" ? "Interactive prototypes, code repos & visual experiments" : "Sản phẩm thực tế chứng minh khả năng tự học"}
                      </p>
                    </div>
                  </div>

                  {/* Add project card button */}
                  {isEditMode && (
                    <button
                      onClick={handleAddProject}
                      className="px-3.5 py-1.5 rounded bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all hover:bg-amber-600"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{lang === "en" ? "Add New Project" : "Thêm dự án mới"}</span>
                    </button>
                  )}
                </div>

                {/* Sub-grid of detailed projects */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.projects.map((proj, idx) => (
                    <div 
                      key={proj.title + idx}
                      className="group relative bg-white p-6 border border-gray-100 shadow-xs rounded-lg hover:border-blue-250 transition-colors duration-200 flex flex-col justify-between"
                      id={`project-card-${idx}`}
                    >
                      <div>
                        {/* Tags line */}
                        <div className="flex flex-wrap gap-1.5 mb-3.5">
                          {proj.tech.map(t => (
                            <span key={t} className="text-[10px] font-semibold font-mono text-gray-600 py-0.5 px-2 bg-gray-50 border border-gray-200 rounded">
                              {t}
                            </span>
                          ))}
                        </div>

                        {/* Title & Edit buttons overlay */}
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-extrabold text-gray-950 text-base leading-snug group-hover:text-blue-600 transition-colors">
                            {proj.title}
                          </h4>
                          
                          <div className="flex gap-1.5 flex-shrink-0">
                            {isEditMode ? (
                              <>
                                <button 
                                  onClick={() => handleOpenEditProject(idx)}
                                  className="p-1 rounded bg-amber-100 text-amber-700 hover:bg-amber-200"
                                  title="Edit details"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteProject(idx)}
                                  className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100"
                                  title="Delete card"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                {proj.github && (
                                  <a href={proj.github} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all">
                                    <Github className="w-4 h-4" />
                                  </a>
                                )}
                                {proj.demo && (
                                  <a href={proj.demo} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all">
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Subtitle / Role */}
                        <p className="text-[11px] font-semibold font-mono tracking-wider text-blue-600 uppercase mb-3">
                          {proj.role[lang]}
                        </p>

                        {/* Description */}
                        <p className="text-xs text-gray-600 leading-relaxed mb-4">
                          {proj.description[lang]}
                        </p>

                        {/* Project bullet points highlights */}
                        <ul className="space-y-1.5 mb-4">
                          {proj.highlights[lang]?.map((hl, hidx) => (
                            <li key={hidx} className="flex items-start gap-2 text-xs text-gray-500 leading-snug">
                              <CheckCircle2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Creative footer link visualization */}
                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] font-bold text-gray-450 uppercase tracking-wider">
                        <span>{lang === "en" ? "Interactive Demo" : "Bản mẫu tương tác"}</span>
                        <ChevronRight className="w-4.5 h-4.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-gray-900" />
                      </div>

                    </div>
                  ))}
                </div>

              </section>

              {/* TIMELINE EDUCATION & EXPERIENCES BENTO-BOX */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-6 sm:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* EDUCATION PANEL */}
                  <div>
                    <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-gray-700" />
                        <h3 className="font-bold text-gray-950 text-xs tracking-wider uppercase">
                          {lang === "en" ? "Education / Credentials" : "Học vấn & Chứng chỉ"}
                        </h3>
                      </div>
                      
                      {isEditMode && (
                        <button 
                          onClick={handleAddEducation}
                          className="py-1 px-2.5 bg-gray-50 border border-gray-200 text-gray-700 rounded hover:bg-gray-100 text-[10px] font-bold"
                        >
                          + Add
                        </button>
                      )}
                    </div>

                    <div className="space-y-6">
                      {data.education.map((edu, idx) => (
                        <div key={idx} className="relative pl-5 border-l border-gray-200">
                          {/* Chronological bullet marker */}
                          <span className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-gray-900 border border-white shadow-xs" />
                          
                          {/* Duration Tag */}
                          <span className="text-[10px] font-bold font-mono tracking-wider py-0.5 px-2 rounded bg-gray-50 border border-gray-200 text-gray-500 mb-1.5 inline-block">
                            {edu.duration}
                          </span>

                          <h4 className="font-extrabold text-xs text-gray-900 uppercase tracking-tight mb-0.5">
                            {isEditMode ? (
                              <input 
                                type="text"
                                value={edu.school[lang]}
                                onChange={(e) => {
                                  const list = [...data.education];
                                  list[idx].school[lang] = e.target.value;
                                  setData({ ...data, education: list });
                                }}
                                className="w-full text-xs font-bold text-gray-800 bg-amber-50 border border-amber-400/45 rounded px-1"
                              />
                            ) : (
                                edu.school[lang]
                            )}
                          </h4>

                          <p className="text-xs font-semibold text-gray-600 leading-snug mb-1">
                            {isEditMode ? (
                              <input 
                                type="text"
                                value={edu.major[lang]}
                                onChange={(e) => {
                                  const list = [...data.education];
                                  list[idx].major[lang] = e.target.value;
                                  setData({ ...data, education: list });
                                }}
                                className="w-full text-xs text-gray-600 bg-amber-50 border border-amber-400/45 rounded px-1"
                              />
                            ) : (
                              edu.major[lang]
                            )}
                          </p>

                          {edu.gpa && (
                            <p className="text-xs font-bold font-mono text-emerald-600">
                              <span>GPA: </span>
                              {isEditMode ? (
                                <input 
                                  type="text"
                                  value={edu.gpa}
                                  onChange={(e) => {
                                    const list = [...data.education];
                                    list[idx].gpa = e.target.value;
                                    setData({ ...data, education: list });
                                  }}
                                  className="w-14 text-center bg-amber-50 border border-amber-400/40 rounded py-0.5 px-1"
                                />
                              ) : (
                                edu.gpa
                              )}
                            </p>
                          )}

                          {isEditMode && (
                            <button 
                              onClick={() => {
                                setData(p => ({ ...p, education: p.education.filter((_, i) => i !== idx) }));
                              }}
                              className="text-gray-400 hover:text-red-500 text-[10px] font-mono mt-1 font-bold underline cursor-pointer"
                            >
                              [Xóa học phần]
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                  </div>

                  {/* EXPERIENCES & CONTRIBUTIONS */}
                  <div>
                    <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-gray-700" />
                        <h3 className="font-bold text-gray-950 text-xs tracking-wider uppercase">
                          {lang === "en" ? "Practical Experiences" : "Kinh nghiệm thực tế"}
                        </h3>
                      </div>
                      
                      {isEditMode && (
                        <button 
                          onClick={handleAddExperience}
                          className="py-1 px-2.5 bg-gray-50 border border-gray-200 text-gray-700 rounded hover:bg-gray-100 text-[10px] font-bold"
                        >
                          + Add
                        </button>
                      )}
                    </div>

                    <div className="space-y-6">
                      {data.experience.map((exp, idx) => (
                        <div key={idx} className="relative pl-5 border-l border-gray-200">
                          {/* Chronological bullet marker */}
                          <span className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-gray-900 border border-white shadow-xs" />
                          
                          {/* Duration Tag */}
                          <span className="text-[10px] font-bold font-mono tracking-wider py-0.5 px-2 rounded bg-gray-50 border border-gray-200 text-gray-500 mb-1.5 inline-block">
                            {exp.duration}
                          </span>

                          <h4 className="font-extrabold text-xs text-gray-900 uppercase tracking-tight mb-0.5">
                            {isEditMode ? (
                              <input 
                                type="text"
                                value={exp.role[lang]}
                                onChange={(e) => {
                                  const list = [...data.experience];
                                  list[idx].role[lang] = e.target.value;
                                  setData({ ...data, experience: list });
                                }}
                                className="w-full text-xs font-bold text-gray-800 bg-amber-50 border border-amber-400/40 rounded px-1"
                              />
                            ) : (
                              exp.role[lang]
                            )}
                          </h4>

                          <p className="text-xs font-semibold text-blue-600 font-mono mb-2">
                            {isEditMode ? (
                              <input 
                                type="text"
                                value={exp.company[lang]}
                                onChange={(e) => {
                                  const list = [...data.experience];
                                  list[idx].company[lang] = e.target.value;
                                  setData({ ...data, experience: list });
                                }}
                                className="w-full text-xs bg-amber-50 border border-amber-400/40 rounded px-1 text-slate-600"
                              />
                            ) : (
                              exp.company[lang]
                            )}
                          </p>

                          {/* Details short highlights */}
                          <ul className="space-y-1">
                            {exp.details[lang]?.map((dt, didx) => (
                              <li key={didx} className="text-xs text-gray-600 pl-3 relative leading-relaxed">
                                <span className="absolute left-0 top-2 w-1.5 h-1.5 rounded-full bg-gray-300" />
                                <span>{dt}</span>
                              </li>
                            ))}
                          </ul>

                          {isEditMode && (
                            <button 
                              onClick={() => {
                                setData(p => ({ ...p, experience: p.experience.filter((_, i) => i !== idx) }));
                              }}
                              className="text-gray-400 hover:text-red-500 text-[10px] font-mono mt-2 font-bold underline cursor-pointer"
                            >
                              [Xóa quá trình]
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                  </div>

                </div>
              </section>

              {/* BILINGUAL STACK & CAPABILITIES HIGHLIGHT FOOTER */}
              <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10">
                  <svg className="w-48 h-48 fill-white" viewBox="0 0 100 100">
                    <path d="M50 15 L85 85 L15 85 Z" />
                  </svg>
                </div>
                
                <h3 className="text-base font-extrabold mb-2.5 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span>
                    {lang === "en" ? "Ready for IT Internship / Junior Roles" : "Sẵn sàng nhận vị trí Thực tập IT / UI Designer"}
                  </span>
                </h3>

                <p className="text-xs text-slate-400 tracking-wide leading-relaxed max-w-xl mb-4">
                  {lang === "en" 
                    ? "Equipped with strong technical background, active communication with English proficiencies, and UI mockup wireframing experience on Figma. Excited to participate in modern software sprints and project initiatives."
                    : "Được đào tạo vững kiến thức cơ bản ngành, có năng lực giao tiếp và làm việc trực tiếp bằng Tiếng Anh, cùng thói quen chú trọng cả code & thiết kế UI trên Figma. Sẵn sàng góp sức vào các buổi thiết kế ý tưởng và dự án thực tập."}
                </p>

                <div className="flex flex-wrap gap-2 text-[10px] font-mono font-bold text-slate-300">
                  <span className="py-1 px-3 rounded-md bg-white/10">Bilingual English-Vietnamese</span>
                  <span className="py-1 px-3 rounded-md bg-white/10">IT Code Execution</span>
                  <span className="py-1 px-3 rounded-md bg-white/10">Pixel-Perfect UI/UX Mockups</span>
                </div>
              </div>

            </div>

          </div>

        </main>
      )}

      {/* MODE 2: Professional Standard CV Print View (Standard Double-Column A4 sheet grid) */}
      {viewMode === "document" && (
        <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12">
          
          {/* Action guidance box */}
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between no-print shadow-sm">
            <div className="flex items-center gap-3">
              <Printer className="w-5 h-5 text-emerald-600" />
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">{lang === "en" ? "Interactive PDF Setup" : "Cấu hình xuất bản CV dạng 1 trang hoàn hảo"}</h4>
                <p className="text-xs text-slate-500">{lang === "en" ? "Clicking the print button will trigger the browser save-PDF panel. Check headers off." : "Nhấp vào nút In bên phải, tắt tùy chọn hiển thị Header/Footer trong hộp thoại in để file PDF đẹp nhất."}</p>
              </div>
            </div>
            
            <div className="flex gap-2.5">
              <button 
                onClick={handlePrint}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-300" />
                <span>{lang === "en" ? "Print Now" : "Tiến hành in"}</span>
              </button>
              
              <button 
                onClick={() => setViewMode("interactive")}
                className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs py-2.5 px-3 rounded-xl cursor-pointer"
              >
                {lang === "en" ? "Exit Preview" : "Thoát xem trước"}
              </button>
            </div>
          </div>

          {/* Real simulated paper layout */}
          <div className="bg-white shadow-[0_0_30px_rgba(0,0,0,0.06)] border border-slate-200 p-8 sm:p-12 print-container rounded-3xl min-h-[1100px] text-slate-900" id="cv-print-area">
            
            {/* CV Title Line */}
            <div className="border-b-4 border-slate-900 pb-6 mb-8 flex flex-wrap justify-between items-end gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-1">{data.profile.name}</h1>
                <p className="text-base font-mono font-bold uppercase tracking-wider text-indigo-700">{data.profile.title[lang]}</p>
              </div>
              
              <div className="text-right text-xs text-slate-600 font-medium space-y-0.5">
                <p className="flex items-center justify-end gap-1"><MapPin className="w-3.5 h-3.5 text-slate-500" /> {data.profile.location[lang]}</p>
                <p className="flex items-center justify-end gap-1"><Mail className="w-3.5 h-3.5 text-slate-500" /> {data.profile.email}</p>
                <p className="flex items-center justify-end gap-1"><Phone className="w-3.5 h-3.5 text-slate-500" /> {data.profile.phone}</p>
              </div>
            </div>

            {/* Split layout: 35% left sidebar, 65% right content body */}
            <div className="print-grid grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Sidebar items */}
              <div className="md:col-span-4 space-y-6 border-r border-slate-100 pr-4">
                
                {/* About Profile Summary */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-3">
                    {lang === "en" ? "About Me" : "Mục tiêu & Tóm tắt"}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {data.profile.bio[lang]}
                  </p>
                </div>

                {/* Info links */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-3">
                    {lang === "en" ? "Social Networks" : "Mạng lưới kết nối"}
                  </h3>
                  <div className="text-xs space-y-1.5 text-slate-600 font-mono font-medium">
                    <p className="truncate"><b>GitHub:</b> {data.profile.github}</p>
                    <p className="truncate"><b>LinkedIn:</b> {data.profile.linkedin}</p>
                  </div>
                </div>

                {/* Skill Lists grouped simplified for paper compatibility */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-3">
                    {lang === "en" ? "Core Tech Stack" : "Nguyên lý & Kỹ nghệ"}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {data.skills.filter(s => s.category === "it").map(s => (
                      <span key={s.name} className="text-[10px] font-bold font-mono py-0.5 px-2 bg-slate-100 border border-slate-200 rounded text-slate-800">
                        {s.name} ({s.level}%)
                      </span>
                    ))}
                  </div>
                </div>

                {/* Creative Figma / UI design tools */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-3">
                    {lang === "en" ? "Design & Media" : "Thiết kế & Công cụ"}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {data.skills.filter(s => s.category === "design").map(s => (
                      <span key={s.name} className="text-[10px] font-bold font-mono py-0.5 px-2 bg-slate-100 border border-slate-200 rounded text-slate-800">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* English & Soft Skills */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-3">
                    {lang === "en" ? "English Proficiencies" : "Năng lực ngoại ngữ"}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {data.skills.filter(s => s.category === "language").map(s => (
                      <span key={s.name} className="text-[10px] font-bold font-mono py-0.5 px-2 bg-emerald-50 border border-emerald-200 rounded text-emerald-800">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Main CV Body Content */}
              <div className="md:col-span-8 space-y-6">
                
                {/* EDUCATION CHRONOLOGY  */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-4">
                    {lang === "en" ? "Primary Education" : "Hành trình Học tập"}
                  </h3>
                  
                  <div className="space-y-4">
                    {data.education.map((edu, idx) => (
                      <div key={idx} className="relative">
                        <div className="flex justify-between items-start mb-0.5">
                          <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-tight">{edu.school[lang]}</h4>
                          <span className="text-[10px] font-mono text-slate-500 font-bold">{edu.duration}</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium mb-1">{edu.major[lang]}</p>
                        {edu.gpa && <p className="text-xs font-bold font-mono text-slate-600">GPA: {edu.gpa}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* PROFESSIONAL PROJECT PORTFOLIO */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-4">
                    {lang === "en" ? "Featured Side Projects" : "Các dự án nổi bật"}
                  </h3>

                  <div className="space-y-5">
                    {data.projects.map((proj, idx) => (
                      <div key={idx} className="print-page-break">
                        <div className="flex justify-between items-start mb-0.5">
                          <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-tight">{proj.title}</h4>
                          <span className="text-[10px] font-bold font-mono text-slate-500 py-px px-1.5 bg-slate-100 rounded">
                            {proj.tech.slice(0, 3).join(", ")}
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-indigo-700 font-mono mb-1">{proj.role[lang]}</p>
                        <p className="text-xs text-slate-600 leading-relaxed mb-1.5">{proj.description[lang]}</p>
                        
                        <ul className="space-y-1">
                          {proj.highlights[lang]?.map((hl, hidx) => (
                            <li key={hidx} className="text-xs text-slate-500 pl-3 relative leading-snug">
                              <span className="absolute left-0 top-1.5 w-1 h-1 rounded-full bg-slate-400" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* PRACTICAL EXPERIENCES */}
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-wider uppercase border-b border-slate-900 pb-1 mb-4">
                    {lang === "en" ? "Experience / Internships" : "Quá trình làm việc"}
                  </h3>

                  <div className="space-y-4">
                    {data.experience.map((exp, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-start mb-0.5">
                          <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-tight">{exp.role[lang]}</h4>
                          <span className="text-[10px] font-mono text-slate-500 font-bold">{exp.duration}</span>
                        </div>
                        <p className="text-[11px] font-bold font-mono text-slate-700 mb-1.5">{exp.company[lang]}</p>
                        
                        <ul className="space-y-1">
                          {exp.details[lang]?.map((dt, didx) => (
                            <li key={didx} className="text-xs text-slate-500 pl-3 relative">
                              <span className="absolute left-0 top-1.5 w-1 h-1 rounded-full bg-slate-400" />
                              <span>{dt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Print Bottom Footer signature */}
            <div className="mt-12 pt-4 border-t border-slate-200 text-center text-[10px] font-mono text-slate-400">
              {lang === "en" 
                ? "Printed directly from online portfolio CV. Scan code for interactive web demo & project links." 
                : "Tự động xuất bản từ trang Portfolio CV trực tuyến. Kiểm tra phiên bản web tương tác để xem chi tiết mã nguồn."}
            </div>

          </div>

        </main>
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-8 no-print text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 {data.profile.name} • IT Internship & UI Design Portfolio</p>
          <p className="mt-1 text-slate-400 text-[11px]">
            {lang === "en" 
              ? "Designed for internship hunting. Fully customizable & printable from the top navigation bar."
              : "Thiết kế riêng cho chiến dịch tìm kiếm cơ hội thực tập. Bạn có thể tự hiệu chỉnh thông tin trực tiếp & in ra PDF ở thanh công cụ phía trên."}
          </p>
        </div>
      </footer>

      {/* SLIDE-OUT / POPUP DIALOG: EDIT SINGLE PROJECT CARD DETAILS (MODAL) */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-w-lg w-full"
            >
              {/* Modal header */}
              <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-amber-400 animate-pulse" />
                  <h4 className="font-extrabold text-sm uppercase tracking-tight">
                    {lang === "en" ? "Edit Project Information" : "Sửa chi tiết Thẻ Dự án"}
                  </h4>
                </div>
                <button 
                  onClick={() => setEditingProject(null)}
                  className="text-slate-400 hover:text-white font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Modal form */}
              <div className="p-5 space-y-4 max-h-[480px] overflow-y-auto no-scrollbar">
                
                {/* Title */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    {lang === "en" ? "Project Title" : "Tên dự án"}
                  </label>
                  <input 
                    type="text" 
                    value={editingProject.project.title}
                    onChange={(e) => setEditingProject({
                      ...editingProject,
                      project: { ...editingProject.project, title: e.target.value }
                    })}
                    className="w-full text-xs font-bold p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Role */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    {lang === "en" ? "Your Role" : "Vai trò của bạn"}
                  </label>
                  <input 
                    type="text" 
                    value={editingProject.project.role[lang]}
                    onChange={(e) => {
                      const updatedRole = { ...editingProject.project.role, [lang]: e.target.value };
                      setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, role: updatedRole }
                      });
                    }}
                    className="w-full text-xs font-bold p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    {lang === "en" ? "Short Description" : "Mô tả ngắn gọn"}
                  </label>
                  <textarea 
                    value={editingProject.project.description[lang]}
                    onChange={(e) => {
                      const updatedDesc = { ...editingProject.project.description, [lang]: e.target.value };
                      setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, description: updatedDesc }
                      });
                    }}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none h-20"
                  />
                </div>

                {/* Tech tag csv list */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    {lang === "en" ? "Tech stack tags (comma separated)" : "Nhãn công cụ sử dụng (cách nhau bằng dấu phẩy)"}
                  </label>
                  <input 
                    type="text" 
                    value={editingProject.project.tech.join(", ")}
                    onChange={(e) => {
                      const list = e.target.value.split(",").map(t => t.trim()).filter(Boolean);
                      setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, tech: list }
                      });
                    }}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Highlights listing items */}
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1.5">
                    {lang === "en" ? "Core Highlights Bullets" : "Các điểm nhấn nổi bật"}
                  </label>
                  <div className="space-y-1.5">
                    {editingProject.project.highlights[lang]?.map((hl, index) => (
                      <div key={index} className="flex gap-2">
                        <input 
                          type="text"
                          value={hl}
                          onChange={(e) => {
                            const cloneList = [...editingProject.project.highlights[lang]];
                            cloneList[index] = e.target.value;
                            setEditingProject({
                              ...editingProject,
                              project: {
                                ...editingProject.project,
                                highlights: { ...editingProject.project.highlights, [lang]: cloneList }
                              }
                            });
                          }}
                          className="flex-1 text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        />
                        <button 
                          onClick={() => {
                            const cloneList = editingProject.project.highlights[lang].filter((_, i) => i !== index);
                            setEditingProject({
                              ...editingProject,
                              project: {
                                ...editingProject.project,
                                highlights: { ...editingProject.project.highlights, [lang]: cloneList }
                              }
                            });
                          }}
                          className="p-1 px-2.5 text-xs text-red-500 hover:bg-red-50 rounded"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        const currentList = editingProject.project.highlights[lang] || [];
                        const cloneList = [...currentList, "New special detail"];
                        setEditingProject({
                          ...editingProject,
                          project: {
                            ...editingProject.project,
                            highlights: { ...editingProject.project.highlights, [lang]: cloneList }
                          }
                        });
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:underline inline-block mt-1"
                    >
                      + {lang === "en" ? "Add bullets detail" : "Thêm điểm nhấn mới"}
                    </button>
                  </div>
                </div>

                {/* URL linkages */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">GitHub Link</label>
                    <input 
                      type="text" 
                      value={editingProject.project.github || ""}
                      onChange={(e) => setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, github: e.target.value }
                      })}
                      placeholder="https://..."
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Demo / Figma Link</label>
                    <input 
                      type="text" 
                      value={editingProject.project.demo || ""}
                      onChange={(e) => setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, demo: e.target.value }
                      })}
                      placeholder="https://..."
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

              </div>

              {/* Modal footer controls */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  {lang === "en" ? "Discard" : "Hủy bỏ"}
                </button>
                <button
                  onClick={handleSaveProject}
                  className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer bg-slate-900 hover:bg-slate-800`}
                >
                  <Save className="w-4.5 h-4.5 text-emerald-300" />
                  <span>{lang === "en" ? "Apply Changes" : "Lưu thay đổi"}</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
