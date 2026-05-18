/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  Home as HomeIcon, 
  Gavel, 
  Archive, 
  User, 
  ArrowLeft, 
  CircleUser, 
  Info,
  Mic,
  Send,
  Lock,
  ChevronRight,
  Flame,
  Phone,
  FileText,
  Clock,
  Navigation,
  Camera,
  Video,
  Mic2,
  Monitor,
  ShieldCheck,
  Calendar,
  MapPin,
  Share2,
  UploadCloud,
  CheckCircle2,
  Search,
  Activity,
  AlertTriangle,
  Globe,
  Pencil,
  Check,
  HelpCircle,
  Bell,
  Folder,
  MessageSquare,
  MoreHorizontal,
  LayoutGrid,
  CheckCircle,
  Map as MapIcon,
  Sun,
  Moon,
  Stethoscope,
  Briefcase,
  Cloud,
  PhoneIncoming,
  Megaphone,
  Users,
  Zap,
  Heart,
  LocateFixed,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Map } from "./components/Map";
import { calculateRealTimeMetrics } from "./services/realtimeCrimeService";

// --- Types ---
type Screen = "home" | "legal-ai" | "vault" | "profile" | "safety-hub" | "resources" | "fir-assistant" | "emergency" | "cybercrime" | "know-rights" | "about" | "faq";

// --- Components ---

const Layout = ({ 
  children, 
  activeScreen, 
  setActiveScreen, 
  title, 
  showBack = false, 
  onBack,
  darkMode,
  toggleDarkMode
}: { 
  children: React.ReactNode, 
  activeScreen: Screen, 
  setActiveScreen: (s: Screen) => void,
  title: string,
  showBack?: boolean,
  onBack?: () => void,
  darkMode: boolean,
  toggleDarkMode: () => void
}) => (
  <div className={`flex flex-col min-h-screen pb-32 bg-background selection:bg-primary-container selection:text-on-primary-container ${darkMode ? "dark" : ""}`}>
    {/* Top App Bar */}
    <header className="sticky top-0 z-50 flex justify-between items-center w-full px-6 h-16 bg-background/80 backdrop-blur-xl border-b border-outline-variant/20">
      <div className="flex items-center gap-4">
        {showBack ? (
          <button onClick={onBack} className="text-primary hover:bg-surface-variant/20 p-2 rounded-full transition-all active:scale-90">
            <ArrowLeft className="w-6 h-6" />
          </button>
        ) : (
          <button onClick={() => setActiveScreen("profile")} className="text-primary hover:bg-surface-variant/20 p-2 rounded-full transition-all active:scale-90">
            <LayoutGrid className="w-6 h-6" />
          </button>
        )}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            <Shield className="w-5 h-5 text-primary-container fill-primary-container/20" />
            <h1 className="font-display text-2xl font-black text-primary-container tracking-tight">Suraksha</h1>
          </div>
          <span className="text-[8px] font-black tracking-[0.3em] text-primary/60 uppercase leading-none mt-0.5">सुरक्षा</span>
        </div>
      </div>
      <div className="flex gap-2">
        <button 
          onClick={toggleDarkMode}
          className="text-on-surface-variant hover:bg-surface-variant/20 p-2 rounded-full transition-all active:scale-90"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        <button className="text-on-surface-variant hover:bg-surface-variant/20 p-2 rounded-full transition-all active:scale-90">
          <Info className="w-5 h-5" />
        </button>
        <button className="text-on-surface-variant hover:bg-surface-variant/20 p-2 rounded-full transition-all active:scale-90">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>

    {/* Main Content */}
    <main className="flex-1">
      {children}
    </main>

    {/* Bottom Nav */}
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 pb-8 pt-4 bg-surface-container-lowest/90 backdrop-blur-xl border-t border-outline-variant/30 shadow-2xl h-24">
      {[
        { id: "home", icon: HomeIcon, label: "Home" },
        { id: "legal-ai", icon: MessageSquare, label: "AI Chat" },
        { id: "safety-hub", icon: Shield, label: "Safety" },
        { id: "cybercrime", icon: Globe, label: "Cyber" },
        { id: "profile", icon: MoreHorizontal, label: "More" }
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveScreen(item.id as Screen)}
          className={`flex flex-col items-center justify-center px-3 py-2 rounded-2xl transition-all duration-300 relative group ${
            (activeScreen === item.id || (item.id === "profile" && (activeScreen === "about" || activeScreen === "faq"))) 
              ? "text-primary-container scale-110" 
              : "text-on-surface-variant/60 hover:text-primary hover:bg-surface-variant/10"
          }`}
        >
          {activeScreen === item.id && (
            <motion.div 
              layoutId="nav-bg"
              className="absolute inset-0 bg-primary-container/10 rounded-2xl -z-10"
            />
          )}
          <item.icon className="w-6 h-6" fill={activeScreen === item.id ? "currentColor" : "none"} />
          <span className="text-[10px] font-bold mt-1 tracking-tight">{item.label}</span>
        </button>
      ))}
    </nav>
  </div>
);

// --- Geolocation Hook ---
const useGeolocation = () => {
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    const handleSuccess = (position: GeolocationPosition) => {
      setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      });
    };

    const handleError = (error: GeolocationPositionError) => {
      // Silent error handling for hook to avoid console noise
      setError(error.message);
    };

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError);
  }, []);

  return { location, error };
};

// --- Content Screens ---

const Dashboard = ({ onAction, darkMode }: { onAction: (s: Screen) => void, darkMode: boolean }) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [coords, setCoords] = useState({ lat: 28.6139, lon: 77.2090 }); // Default to Delhi

  useEffect(() => {
    if (!navigator.geolocation) return;

    const watcherId = navigator.geolocation.watchPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude
        });
      },
      (err) => {
        // Silent fallback to avoid noisy console warnings for the user
        // Geolocation blocks are common in iframes
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watcherId);
  }, []);

  useEffect(() => {
    const updateMetrics = () => {
      const liveData = calculateRealTimeMetrics(coords.lat, coords.lon);
      setMetrics(liveData);
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 30000);

    return () => clearInterval(interval);
  }, [coords]);

  if (!metrics) return (
    <div className="flex items-center justify-center h-screen bg-background text-on-surface">
      <div className="text-primary-container text-xs animate-pulse font-black uppercase tracking-widest">
        Initializing Real-Time Intelligence Grid...
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-2"
    >
      {/* Designed Map Box Hero - Now at the Top */}
      <section className="relative w-full h-80 overflow-hidden border-b border-outline-variant/30 shadow-2xl z-0 group">
        <Map 
          center={[coords.lat, coords.lon]} 
          zoom={14} 
          theme={darkMode ? "dark" : "light"}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent pointer-events-none z-10" />
        
        {/* Pulse Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
           <div className="w-20 h-20 bg-primary/20 rounded-full animate-ping" />
           <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 bg-primary rounded-full border-2 border-on-surface shadow-[0_0_25px_rgba(255,153,51,1)]" />
           </div>
        </div>

        <div className="absolute bottom-10 left-6 z-30">
           <div className="bg-background/80 backdrop-blur-md border border-outline-variant/30 px-5 py-3 rounded-[24px] shadow-2xl">
              <h4 className="text-[12px] font-black uppercase tracking-widest text-primary mb-1.5 flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                Regional Intelligence Active
              </h4>
              <div className="flex items-center gap-2">
                 <span className="text-[11px] font-bold text-on-surface opacity-90 tracking-tight">
                    District: {metrics.locationName} • Sync: {metrics.lastSync}
                 </span>
              </div>
           </div>
        </div>

        <div className="absolute bottom-10 right-6 z-30">
           <div className="bg-background/40 backdrop-blur-md border border-outline-variant/20 px-3 py-1.5 rounded-xl">
             <span className="text-[10px] font-black uppercase text-on-surface tracking-widest opacity-40">BNS 2023 Protocol</span>
           </div>
        </div>
      </section>

      {/* NEW: Regional Safety Dashboard (Real-Time Calculated Metrics) */}
      <section className="px-6 grid grid-cols-2 gap-4">
         <div className="bg-surface-container border border-outline-variant/20 rounded-[28px] p-5 shadow-2xl group hover:bg-surface-container-high transition-all">
            <div className="flex items-center justify-between mb-3">
               <div className="p-2 bg-primary/10 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-primary" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500">LIVE RATING</span>
            </div>
            <div className="text-3xl font-black text-on-surface mb-0.5 tracking-tighter">
              {metrics.safetyScore}<span className="text-xs opacity-30 ml-1">/100</span>
            </div>
            <div className="text-[9px] font-bold text-on-surface-variant/50 uppercase tracking-[0.2em] leading-tight">Dynamic Safety Score</div>
            <div className="mt-3 flex items-center gap-1.5 opacity-60">
               <span className="w-1 h-1 bg-primary rounded-full" />
               <span className="text-[8px] font-bold uppercase text-on-surface-variant tracking-wider">NCRB Static Reference</span>
            </div>
         </div>

         <div className="bg-surface-container border border-outline-variant/20 rounded-[28px] p-5 shadow-2xl group hover:bg-surface-container-high transition-all">
            <div className="flex items-center justify-between mb-3">
               <div className="p-2 bg-amber-500/10 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest text-amber-500">BNS CASES</span>
            </div>
            <div className="text-3xl font-black text-on-surface mb-0.5 tracking-tighter">
              {metrics.activeCases}
            </div>
            <div className="text-[9px] font-bold text-on-surface-variant/50 uppercase tracking-[0.2em] leading-tight">Live Hour Activity</div>
            <div className="mt-3 flex items-center gap-1.5 opacity-60">
               <span className="w-1 h-1 bg-amber-500 rounded-full" />
               <span className="text-[8px] font-bold uppercase text-on-surface-variant tracking-wider">Zone Risk: {metrics.primaryRisk}</span>
            </div>
         </div>
      </section>

      {/* Hero Section - Now below the Map */}
    <section className="relative overflow-hidden px-6 pt-2">
      <div className="relative z-10 flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface leading-tight mb-2">How can we<br />help you today?</h2>
          <div className="h-1.5 w-12 bg-primary-container rounded-full mb-4"></div>
          <p className="text-on-surface-variant font-medium opacity-80">Your safety. Your rights. Our priority.</p>
        </div>
        <div className="flex flex-col items-end">
           <div className="bg-primary/20 p-2 rounded-xl mb-2">
             <LocateFixed className="w-5 h-5 text-primary" />
           </div>
           <span className="text-[10px] font-black uppercase text-on-surface-variant/40 tracking-widest">System Active</span>
        </div>
      </div>
    </section>

    {/* AI Legal Help Search Card */}
    <div 
      onClick={() => onAction("legal-ai")}
      className="mx-6 bg-surface-container border border-primary-container/20 rounded-3xl p-6 shadow-xl hover:bg-surface-container-high transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary-container/20 rounded-xl group-hover:scale-110 transition-transform">
          <Activity className="w-5 h-5 text-primary-container" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-on-surface">AI Legal Help</h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">Powered by BNS/BNSS AI</p>
        </div>
        <HelpCircle className="ml-auto w-5 h-5 text-primary-container/30" />
      </div>
      
      <div className="relative">
        <div className="w-full bg-surface-container-lowest/50 border border-outline-variant rounded-2xl py-3.5 px-5 text-on-surface-variant/60 font-medium text-sm">
          Describe your situation...
        </div>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-primary-container">
          <Mic className="w-5 h-5" />
        </div>
      </div>
      
      <div className="flex items-center gap-2 mt-4 text-[10px] text-on-surface-variant/60 font-bold uppercase tracking-widest">
        <Lock className="w-3 h-3 text-primary/40" />
        Private • Secure • Confidential
      </div>
    </div>

    {/* Quick Actions Grid */}
    <section className="px-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-on-surface">Main Services</h3>
        <span className="text-[9px] font-black uppercase text-primary/60 tracking-widest leading-none underline decoration-primary/30 underline-offset-4 decoration-2">Digital Protection Active</span>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {[
          { id: "fir-assistant", label: "File FIR", icon: FileText, desc: "Create e-FIR Drafts", color: "text-primary", bg: "bg-primary/20", borderColor: "border-primary/20" },
          { id: "vault", label: "Evidence Vault", icon: Archive, desc: "Secure Local Storage", color: "text-secondary", bg: "bg-secondary-container/20", borderColor: "border-secondary-container/20" },
          { id: "know-rights", label: "Know Rights", icon: Gavel, desc: "BNS/BNSS Guide", color: "text-primary-container", bg: "bg-primary-container/20", borderColor: "border-primary-container/20" },
          { id: "safety-hub", label: "Safety Hub", icon: Shield, desc: "Personal Protection", color: "text-primary", bg: "bg-primary/20", borderColor: "border-primary/20" },
          { id: "cybercrime", label: "Cyber Center", icon: Globe, desc: "Report Online Scams", color: "text-secondary", bg: "bg-secondary-container/20", borderColor: "border-secondary-container/20" },
          { id: "resources", label: "Resources", icon: MapPin, desc: "NGOs & Police Near Me", color: "text-primary-container", bg: "bg-primary-container/20", borderColor: "border-primary-container/20" }
        ].map((item) => (
          <button 
            key={item.id}
            onClick={() => onAction(item.id as Screen)}
            className={`bg-surface-container border ${item.borderColor} rounded-3xl p-5 flex flex-col items-start text-left gap-2 hover:bg-surface-container-high transition-all active:scale-[0.98] group`}
          >
            <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center transition-transform group-hover:scale-110 mb-2`}>
              <item.icon className={`w-6 h-6 ${item.color}`} />
            </div>
            <span className="font-black text-[13px] text-on-surface uppercase tracking-tighter leading-none">{item.label}</span>
            <p className="text-[10px] text-on-surface-variant font-medium leading-tight opacity-70 mt-1">{item.desc}</p>
          </button>
        ))}
      </div>
    </section>

    {/* Evidence Vault Summary Card */}
    <div 
      onClick={() => onAction("vault")}
      className="mx-6 bg-surface-container border border-outline-variant/20 rounded-3xl p-5 shadow-lg cursor-pointer hover:bg-surface-container-high transition-all"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-secondary-container/20 rounded-xl">
          <Folder className="w-5 h-5 text-secondary" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-sm text-on-surface">Evidence Vault Summary</h4>
          <p className="text-[10px] text-on-surface-variant font-medium opacity-60">Your evidence is safe and encrypted</p>
        </div>
        <ChevronRight className="w-5 h-5 text-on-surface-variant/40" />
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Camera, label: "Photos", count: 12, color: "text-primary" },
          { icon: Video, label: "Videos", count: "05", color: "text-secondary" },
          { icon: FileText, label: "Docs", count: "08", color: "text-on-surface-variant" }
        ].map((stat, i) => (
          <div key={i} className={`flex flex-col items-center py-4 bg-surface-container-lowest/50 rounded-2xl ${i < 2 ? "border-r border-outline-variant/20" : ""}`}>
            <stat.icon className={`w-5 h-5 ${stat.color} mb-1.5`} />
            <span className="font-bold text-on-surface text-lg leading-none">{stat.count}</span>
            <span className="text-[9px] text-on-surface-variant uppercase font-bold tracking-widest mt-1 opacity-60">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>

    {/* Latest Awareness Ticker */}
    <section className="px-6">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold text-on-surface">Latest Awareness</h3>
        <button className="text-primary-container text-xs font-bold hover:opacity-80">View All</button>
      </div>
      
      <div className="bg-surface-container-low border border-outline-variant/30 rounded-3xl p-6 flex items-start gap-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-container/5 rounded-full -translate-y-12 translate-x-12 blur-2xl" />
        <div className="w-12 h-12 shrink-0 bg-primary-container/10 rounded-2xl flex items-center justify-center border border-primary-container/20">
          <AlertTriangle className="w-6 h-6 text-primary-container animate-pulse" />
        </div>
        <div className="flex-1 relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-primary-container text-on-primary-container text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">NEW</span>
            <span className="text-xs text-on-surface-variant font-bold uppercase tracking-wider">Citizen Right</span>
          </div>
          <p className="text-sm text-on-surface leading-normal font-medium first-letter:text-lg first-letter:font-bold first-letter:text-primary-container">
            A Zero FIR can be filed at any police station, regardless of location. It is your mandatory legal right under BNSS.
          </p>
          <div className="flex gap-1.5 mt-5">
            <div className="w-6 h-1 bg-primary-container rounded-full shadow-sm"></div>
            <div className="w-2 h-1 bg-outline-variant/40 rounded-full"></div>
            <div className="w-2 h-1 bg-outline-variant/40 rounded-full"></div>
          </div>
        </div>
      </div>
    </section>
    </motion.div>
  );
};

const LegalAIChat = () => {
  const [messages, setMessages] = useState<{ role: "user" | "ai", text: string, guidance?: any }[]>([
    { 
      role: "ai", 
      text: "I'm analyzing your situation. Based on the details provided, here is your specialized legal guidance.",
      guidance: {
        issue: "Cyber Extortion / Blackmail",
        level: "High",
        sections: ["BNS Section 308(2) – Extortion", "BNSS Section 173 – Registration of FIR"],
        actions: [
          "Do not pay or respond to the person.",
          "Save all chats, photos, and payment requests.",
          "Block the person across all platforms.",
          "Report immediately to Cyber Crime Helpline."
        ],
        evidence: [
          { icon: MessageSquare, label: "Chats" },
          { icon: Camera, label: "Screenshots" },
          { icon: Phone, label: "Payments" },
          { icon: Globe, label: "Profiles" }
        ],
        helplines: [
          { num: "1930", label: "Cyber Cell", color: "text-error", bg: "bg-error-container/20" },
          { num: "112", label: "Police", color: "text-primary-container", bg: "bg-primary-container/20" }
        ]
      }
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userText = input;
    setMessages(prev => [...prev, { role: "user", text: userText }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/legal-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: userText })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: "ai", text: data.text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: "ai", text: "Sorry, I'm having trouble connecting to my legal database." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Legal AI Online</span>
          </div>
          <button className="text-on-surface-variant/40 hover:text-primary transition-colors">
            <Clock className="w-4 h-4" />
          </button>
        </div>

        {messages.map((msg, i) => (
          <div key={i} className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-3`}
            >
              {msg.role === "ai" && (
                <div className="w-10 h-10 rounded-2xl bg-primary-container/20 border border-primary-container/30 flex items-center justify-center shrink-0">
                  <Gavel className="w-5 h-5 text-primary-container" />
                </div>
              )}
              <div className={`max-w-[85%] p-5 rounded-3xl ${msg.role === "user" ? "bg-secondary-container/60 text-on-secondary-container rounded-tr-none shadow-lg" : "bg-surface-container/80 text-on-surface rounded-tl-none border border-outline-variant/20 shadow-xl backdrop-blur-md"}`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                <p className="text-[9px] font-bold opacity-30 text-right mt-2 uppercase tracking-widest">Just now</p>
              </div>
            </motion.div>

            {msg.guidance && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-surface-container/60 border border-primary-container/20 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl ml-13"
              >
                <div className="p-6 space-y-6">
                  {/* Detected Issue */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-primary-container mb-1">
                        <Search className="w-3 h-3" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Detected Issue</span>
                      </div>
                      <p className="text-sm font-bold text-on-surface pl-5">{msg.guidance.issue}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-error mb-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Urgency</span>
                      </div>
                      <div className="flex items-center gap-2 pl-5">
                        <span className="text-sm font-bold text-on-surface">{msg.guidance.level}</span>
                        <span className="px-2 py-0.5 bg-error-container/30 text-error text-[8px] font-black rounded-full uppercase">Priority</span>
                      </div>
                    </div>
                  </div>

                  {/* BNS Sections */}
                  <div className="border-t border-outline-variant/10 pt-6">
                    <div className="flex items-center gap-3 text-primary-container mb-3">
                      <div className="p-1.5 bg-primary-container/10 rounded-lg">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest underline decoration-2 underline-offset-4">Relevant Law sections (BNS 2023)</span>
                    </div>
                    <div className="pl-10 space-y-1.5">
                      {msg.guidance.sections.map((s: string, idx: number) => (
                        <p key={idx} className="text-sm font-medium text-on-surface/80 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-primary-container rounded-full" /> {s}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Action Checklist */}
                  <div className="border-t border-outline-variant/10 pt-6">
                    <div className="flex items-center gap-3 text-primary-container mb-4">
                      <div className="p-1.5 bg-primary-container/10 rounded-lg">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest">Immediate Action Checklist</span>
                    </div>
                    <div className="pl-10 space-y-4">
                      {msg.guidance.actions.map((action: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-3 group">
                          <div className="w-5 h-5 rounded-full border border-primary/30 flex items-center justify-center shrink-0 group-hover:border-primary/60 transition-colors">
                            <Check className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-all" />
                          </div>
                          <p className="text-sm font-medium text-on-surface/80 group-hover:text-on-surface transition-colors">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Evidence to Save */}
                  <div className="border-t border-outline-variant/10 pt-6">
                    <div className="flex items-center gap-3 text-primary-container mb-4">
                      <div className="p-1.5 bg-primary-container/10 rounded-lg">
                        <Archive className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest">Evidence to Secure</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 pl-10">
                      {msg.guidance.evidence.map((ev: any, idx: number) => (
                        <button key={idx} className="bg-surface-container-high/40 border border-outline-variant/10 p-2.5 rounded-xl flex flex-col items-center gap-1 hover:bg-surface-container-high transition-colors">
                          <ev.icon className="w-4 h-4 text-primary/60" />
                          <span className="text-[9px] font-bold text-on-surface-variant uppercase">{ev.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Helpline Support */}
                  <div className="border-t border-outline-variant/10 pt-6">
                    <div className="flex items-center gap-3 text-primary-container mb-4">
                      <div className="p-1.5 bg-primary-container/10 rounded-lg">
                        <Phone className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest">Immediate Support</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pl-10">
                      {msg.guidance.helplines.map((h: any, idx: number) => (
                        <button 
                          key={idx} 
                          onClick={() => window.location.href = `tel:${h.num}`}
                          className={`flex flex-col items-center p-3 rounded-2xl border ${h.color === 'text-error' ? 'border-error/20 bg-error/5' : 'border-primary-container/20 bg-primary-container/5'} transition-all active:scale-95`}
                        >
                          <Phone className={`w-4 h-4 ${h.color} mb-1`} />
                          <span className={`text-[11px] font-black ${h.color}`}>Call {h.num}</span>
                          <span className="text-[8px] font-bold text-on-surface-variant uppercase tracking-wider">{h.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-center gap-2">
                    <Lock className="w-3 h-3 text-on-surface-variant/40" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/40">Secured with Suraksha Encryption</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start gap-3">
             <div className="w-10 h-10 rounded-2xl bg-primary-container/10 border border-dashed border-primary-container flex items-center justify-center animate-spin">
                <Gavel className="w-5 h-5 text-primary-container" />
              </div>
              <div className="bg-surface-container/60 p-5 rounded-3xl rounded-tl-none border border-outline-variant/20 shadow-md flex items-center gap-3">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-primary-container rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-primary-container rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-primary-container rounded-full animate-bounce" />
                </div>
                <span className="text-xs font-bold text-primary-container uppercase tracking-wider">Analyzing BNS Sections...</span>
              </div>
          </div>
        )}
        <div ref={bottomRef} className="h-20" />
      </div>

      {/* Input Section */}
      <div className="fixed bottom-24 left-0 w-full px-6 pb-2 z-40 bg-background/0 pointer-events-none">
        <div className="max-w-[1200px] mx-auto flex items-center gap-3 pointer-events-auto">
          <div className="flex-1 bg-surface-container/90 backdrop-blur-xl rounded-full flex items-center px-6 py-4 border border-outline-variant/30 shadow-2xl">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="bg-transparent border-none focus:ring-0 text-on-surface font-medium placeholder:text-on-surface-variant/40 flex-1 text-sm outline-none" 
              placeholder="Describe your situation..." 
            />
            <button className="text-on-surface-variant/60 hover:text-primary-container transition-all">
              <Mic className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={handleSend}
            disabled={loading}
            className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center active:scale-90 transition-all shadow-[0_0_20px_rgba(255,153,51,0.4)] disabled:opacity-50"
          >
            <Send className="w-5 h-5 fill-on-primary-container" />
          </button>
        </div>
      </div>
    </div>
  );
};

const EvidenceVault = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [lastUploaded, setLastUploaded] = useState<string | null>(null);

  const handleUploadTrigger = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      setLastUploaded(null);
      
      // Simulate secure hashing and cloud upload
      setTimeout(() => {
        setUploading(false);
        setLastUploaded(file.name);
        setTimeout(() => setLastUploaded(null), 4000);
      }, 2000);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-8 pb-32">
      {/* Header */}
      <section className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface mb-2 tracking-tight">Evidence Vault</h2>
          <div className="flex items-center gap-2 text-primary font-bold">
            <Lock className="w-4 h-4 fill-primary/20" />
            <span className="text-xs uppercase tracking-widest">Encrypted & Private</span>
          </div>
          <p className="text-sm text-on-surface-variant font-medium mt-3 opacity-70 leading-relaxed">
            Your evidence. Your control. 100% secure.
          </p>
        </div>
        <div className="w-24 h-24 relative hidden sm:block">
          <Archive className="w-full h-full text-primary/20 -rotate-12 filter drop-shadow-[0_0_20px_rgba(255,153,51,0.2)]" />
        </div>
      </section>

      {/* Stats Row */}
      <div className="bg-surface-container/60 backdrop-blur-xl rounded-3xl p-6 grid grid-cols-4 gap-2 border border-outline-variant/20 shadow-2xl">
        {[
          { icon: Folder, label: "Cases", count: "08", color: "text-primary" },
          { icon: FileText, label: "Items", count: "156", color: "text-primary-container" },
          { icon: ShieldCheck, label: "Private", count: "100%", color: "text-green-400" },
          { icon: Cloud, label: "Device", count: "Local", color: "text-on-surface-variant/60" }
        ].map((stat, i) => (
          <div key={i} className={`flex flex-col items-center text-center ${i < 3 ? "border-r border-outline-variant/10" : ""}`}>
            <stat.icon className={`w-4 h-4 ${stat.color} mb-1.5`} />
            <span className="text-lg font-black text-on-surface leading-none">{stat.count}</span>
            <span className="text-[8px] font-bold text-on-surface-variant uppercase mt-1 tracking-wider opacity-60">{stat.label}</span>
          </div>
        ))}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
      />

      <section>
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-on-surface">Upload Evidence</h3>
          <span className="text-[10px] font-black uppercase text-primary/60 tracking-widest">Secure Channels</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
          {[
            { icon: Camera, label: "Photo" },
            { icon: Video, label: "Video" },
            { icon: Mic2, label: "Audio" },
            { icon: Monitor, label: "Screen" },
            { icon: FileText, label: "Document" }
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={handleUploadTrigger}
              className="flex-shrink-0 w-24 h-28 bg-surface-container/60 backdrop-blur-md rounded-3xl border border-outline-variant/20 flex flex-col items-center justify-center gap-3 hover:bg-surface-container transition-all active:scale-95 group shadow-xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary-container/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <item.icon className="w-6 h-6 text-primary-container" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant group-hover:text-on-surface transition-colors">{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {uploading && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-primary/5 border border-primary/20 p-5 rounded-3xl flex items-center gap-5 shadow-2xl backdrop-blur-md"
          >
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <div>
              <p className="text-sm font-black text-primary uppercase tracking-widest">Securing Evidence...</p>
              <p className="text-[10px] text-on-surface-variant font-bold leading-relaxed opacity-60">Applying RSA-4096 Encryption & GPS Metadata Stripping</p>
            </div>
          </motion.div>
        )}

        {lastUploaded && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-green-500/5 border border-green-500/20 p-5 rounded-3xl flex items-center gap-5 shadow-2xl backdrop-blur-md"
          >
            <div className="w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
              <Check className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-green-400 uppercase tracking-widest">Vault Secured</p>
              <p className="text-[10px] text-on-surface-variant italic font-medium opacity-60">"{lastUploaded}" is now legally air-gapped.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="space-y-4">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-on-surface">My Cases</h3>
          <button className="text-primary-container text-xs font-bold hover:opacity-80">View All</button>
        </div>
        {[
          { title: "Harassment Case", date: "12 May 2024", files: 28, color: "border-primary-container" },
          { title: "Cyber Fraud Incident", date: "10 May 2024", files: 19, color: "border-secondary" }
        ].map((folder, i) => (
          <div key={i} className={`bg-surface-container/60 border-l-4 ${folder.color} p-6 rounded-3xl border border-outline-variant/20 group active:scale-[0.98] transition-transform shadow-xl backdrop-blur-md flex justify-between items-center relative overflow-hidden`}>
             <div className="absolute top-0 right-0 w-24 h-24 bg-on-surface/5 rounded-full -translate-y-12 translate-x-12 blur-2xl" />
             <div className="relative z-10 flex gap-5 items-center">
                <div className="w-14 h-14 bg-surface-container/80 rounded-2xl flex items-center justify-center border border-outline-variant/20">
                  <Folder className={`w-6 h-6 ${folder.color.replace('border-', 'text-')}`} fill="currentColor" fillOpacity={0.1} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-on-surface leading-none">{folder.title}</h4>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60">
                      <Calendar className="w-3 h-3" /> {folder.date}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60 font-mono">
                      <Archive className="w-3 h-3" /> {folder.files} Items
                    </div>
                  </div>
                </div>
             </div>
             <button className="relative z-10 text-on-surface-variant/40 hover:text-on-surface transition-colors p-2">
               <MoreHorizontal className="w-6 h-6" />
             </button>
          </div>
        ))}
      </section>

      <button className="w-full bg-primary-container text-on-primary-container h-16 rounded-3xl font-black uppercase tracking-widest flex items-center justify-between px-8 shadow-[0_0_30px_rgba(255,153,51,0.2)] active:scale-95 transition-all group mt-4 overflow-hidden relative">
        <div className="absolute inset-0 bg-on-surface/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
        <div className="flex items-center gap-3 relative z-10">
          <UploadCloud className="w-6 h-6" />
          <span className="text-sm">Export for Police / Lawyer</span>
        </div>
        <ArrowLeft className="w-6 h-6 rotate-180 relative z-10 group-hover:translate-x-1 transition-transform" />
      </button>
    </motion.div>
  );
};

const EmergencyScreen = ({ onBack, darkMode }: { onBack: () => void, darkMode: boolean }) => {
  const { location } = useGeolocation();
  const center: [number, number] = location ? [location.lat, location.lng] : [28.6139, 77.2090];
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.05 }} 
      animate={{ opacity: 1, scale: 1 }} 
      className={`fixed inset-0 bg-background z-[100] flex flex-col p-6 overflow-y-auto ${darkMode ? "dark" : ""}`}
    >
    <div className="flex items-center gap-4 mb-10 pt-4">
      <button onClick={onBack} className="bg-surface-container hover:bg-surface-container-high transition-colors p-3 rounded-2xl active:scale-90">
        <ArrowLeft className="w-6 h-6 text-primary" />
      </button>
      <div className="flex flex-col">
        <h2 className="text-2xl font-black text-on-surface tracking-tight">Emergency SOS</h2>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Help is one tap away</span>
      </div>
    </div>

    <div className="space-y-10 flex-1 pb-20">
      {/* Helpline Numbers Grid */}
      <section>
        <h3 className="text-[10px] font-black uppercase text-on-surface-variant/60 tracking-[0.2em] mb-4 text-center">Immediate Response</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { num: "112", label: "General", desc: "Police", color: "from-red-600 to-red-800" },
            { num: "181", label: "Women", desc: "Helpline", color: "from-red-500 to-red-700" },
            { num: "1930", label: "Cyber", desc: "Crime", color: "from-red-500 to-red-700" }
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={() => window.location.href = `tel:${item.num}`}
              className={`bg-gradient-to-br ${item.color} text-white flex flex-col items-center justify-center p-5 rounded-3xl active:scale-95 transition-all shadow-xl shadow-red-950/20 group`}
            >
              <Phone className="w-6 h-6 mb-2 fill-on-surface/20" />
              <span className="text-2xl font-black">{item.num}</span>
              <div className="flex flex-col items-center mt-1">
                <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
                <span className="text-[8px] font-bold opacity-70 uppercase tracking-widest">{item.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Share Location Button */}
      <button className="w-full bg-surface-container-high border border-outline-variant/30 rounded-3xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-5">
           <div className="w-14 h-14 bg-error/10 rounded-full flex items-center justify-center border border-error/20">
             <MapPin className="w-7 h-7 text-error animate-bounce" fill="currentColor" fillOpacity={0.2} />
           </div>
           <div className="text-left">
             <h4 className="text-sm font-black text-on-surface uppercase tracking-wider">Share Live Location</h4>
             <p className="text-[10px] text-on-surface-variant font-bold mt-1 opacity-70">Real-time tracking for authorities</p>
           </div>
        </div>
        <ChevronRight className="w-8 h-8 text-on-surface-variant/40 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* Map Preview */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black uppercase text-on-surface-variant/60 tracking-[0.2em] mb-4">Your Location</h3>
        <div className="relative w-full h-56 rounded-3xl overflow-hidden bg-surface-container border border-outline-variant/20 shadow-2xl z-0">
          <Map 
            center={center} 
            zoom={15} 
            theme={darkMode ? "dark" : "light"}
            markers={[{ position: center, label: "My Current Location" }]}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent pointer-events-none z-10" />
          
          {/* Pulse Effect */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
             <div className="w-20 h-20 bg-error/20 rounded-full animate-ping" />
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-4 h-4 bg-error rounded-full border-2 border-on-surface shadow-[0_0_20px_rgba(230,57,70,0.8)]" />
             </div>
          </div>
          {location === null && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 w-full px-4 text-[9px] font-bold text-error/80 text-center uppercase tracking-widest z-20">
              Location access restricted. Using default grid.
            </p>
          )}
          
          <div className="absolute top-4 right-4 z-20">
             <div className="w-10 h-10 bg-background/90 backdrop-blur-md border border-outline-variant/30 rounded-xl flex items-center justify-center shadow-lg">
                <Navigation className="w-5 h-5 text-primary" />
             </div>
          </div>

          <div className="absolute bottom-4 left-4 z-20 bg-background/90 backdrop-blur-md border border-outline-variant/30 px-5 py-2.5 rounded-full flex items-center gap-3 shadow-xl">
            <span className="w-2 h-2 bg-error rounded-full animate-pulse shadow-[0_0_8px_rgba(230,57,70,1)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.1em] text-on-surface">Live: Sector 15, New Delhi</span>
          </div>
        </div>
      </section>

      {/* Nearest Stations Grid */}
      <section className="grid grid-cols-2 gap-4">
        {[
          { icon: Shield, label: "Nearest Police", name: "Central Police Station", dist: "1.2 km away", color: "text-primary-container" },
          { icon: Stethoscope, label: "Nearest Hospital", name: "Metro General Hosp.", dist: "2.4 km away", color: "text-error" }
        ].map((loc, i) => (
          <div key={i} className="bg-surface-container rounded-3xl p-5 space-y-4 border border-outline-variant/20 shadow-xl">
             <div className="flex items-center gap-2">
                <loc.icon className={`w-4 h-4 ${loc.color}`} />
                <span className={`text-[9px] font-black uppercase tracking-widest ${loc.color} opacity-80`}>{loc.label}</span>
             </div>
             <div>
                <h4 className="text-xs font-black text-on-surface truncate leading-tight">{loc.name}</h4>
                <p className="text-[10px] font-bold text-on-surface-variant/60 mt-1 uppercase tracking-wider">{loc.dist}</p>
             </div>
             <button className="w-full py-2.5 border border-primary/20 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary-container hover:bg-primary/5 transition-all active:scale-95">
                <MapIcon className="w-3.5 h-3.5" />
                Directions
             </button>
          </div>
        ))}
      </section>

      {/* Safety Message Card */}
      <div className="bg-surface-container border-l-4 border-primary rounded-3xl p-6 flex items-center gap-5 border border-outline-variant/20 shadow-xl">
        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 shrink-0">
          <ShieldCheck className="w-6 h-6 text-primary fill-primary/20" />
        </div>
        <div>
          <h4 className="text-sm font-black text-on-surface uppercase tracking-wider leading-none mb-1.5">Stay Calm. We are here.</h4>
          <p className="text-[10px] text-on-surface-variant font-medium leading-relaxed opacity-70">Your safety is our priority. Emergency services are being notified with your live coordinates.</p>
        </div>
      </div>
    </div>
  </motion.div>
  );
};

const FIRAssistant = () => {
  const [step, setStep] = useState(2);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setUploadedFile(file.name);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 pb-20 max-w-lg mx-auto">
      {/* Title Section */}
      <section className="mb-10">
        <h2 className="text-3xl font-extrabold text-on-surface mb-2 tracking-tight">FIR Assistant</h2>
        <p className="text-sm text-on-surface-variant font-medium opacity-70">File your complaint with ease. We guide you step by step.</p>
      </section>

      {/* Step Indicator */}
      <section className="mb-12 px-2">
        <div className="relative flex justify-between items-start w-full">
          {/* Progress Line */}
          <div className="absolute top-5 left-0 w-full h-[2px] bg-outline-variant/20 -z-10">
            <div className={`h-full bg-primary-container transition-all duration-500`} style={{ width: `${(step - 1) * 33.33}%` }} />
          </div>
          
          {[
            { id: 1, label: "Crime" },
            { id: 2, label: "Details" },
            { id: 3, label: "Review" },
            { id: 4, label: "PDF" }
          ].map((s) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all ${
                s.id < step ? "bg-primary text-on-primary shadow-lg shadow-primary/20" : 
                s.id === step ? "bg-primary-container text-on-primary-container ring-4 ring-primary-container/20 scale-110" : 
                "bg-surface-container-highest text-on-surface-variant/40"
              }`}>
                {s.id < step ? <Check className="w-5 h-5" /> : <span>{s.id}</span>}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-widest ${s.id === step ? "text-primary-container" : "text-on-surface-variant/40"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Language Toggle */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex p-1.5 bg-surface-container-low rounded-2xl border border-outline-variant/30 shadow-xl">
          <button className="px-6 py-2 rounded-xl bg-primary-container text-on-primary-container font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary-container/20">English</button>
          <button className="px-6 py-2 rounded-xl text-on-surface-variant font-bold text-[10px] uppercase tracking-widest hover:text-primary transition-colors">हिन्दी</button>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-surface-container/60 backdrop-blur-xl rounded-3xl p-6 space-y-8 mb-10 border border-outline-variant/20 shadow-2xl">
        <div>
          <h3 className="text-xl font-black text-on-surface tracking-tight">Tell us what happened</h3>
          <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-1 opacity-60">All information is securely encrypted</p>
        </div>

        <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
          {/* Field: Select Crime */}
          <div className="space-y-2">
            <label className="text-[10px] font-black tracking-[0.2em] text-on-surface-variant/60 uppercase pl-1">Select Crime / Offence <span className="text-error font-mono">*</span></label>
            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2">
                <Gavel className="w-5 h-5 text-primary-container group-focus-within:scale-110 transition-transform" />
              </div>
              <select className="w-full bg-surface-container-lowest/50 border border-outline-variant/30 rounded-2xl py-4 pl-14 pr-10 text-on-surface font-semibold text-sm appearance-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all">
                <option>Choose the type of crime...</option>
                <option>Theft / Robbery</option>
                <option>Cybercrime / Fraud</option>
                <option>Harassment / Stalking</option>
                <option>Assault / Violence</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                <ChevronRight className="w-5 h-5 rotate-90" />
              </div>
            </div>
          </div>

          {/* Victim Details */}
          <div className="grid grid-cols-1 gap-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black tracking-[0.2em] text-on-surface-variant/60 uppercase pl-1">Victim Full Name <span className="text-error">*</span></label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40 group-focus-within:text-primary-container transition-colors" />
                  <input className="w-full bg-surface-container-lowest/50 border border-outline-variant/30 rounded-2xl py-4 pl-14 pr-5 text-on-surface font-semibold text-sm focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all outline-none" placeholder="Enter as per Govt ID" />
                </div>
             </div>
          </div>

          {/* Date & Time */}
          <div className="space-y-2">
            <label className="text-[10px] font-black tracking-[0.2em] text-on-surface-variant/60 uppercase pl-1">Incident Timing <span className="text-error">*</span></label>
            <div className="relative group">
              <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40 group-focus-within:text-primary-container transition-colors" />
              <input type="datetime-local" className="w-full bg-surface-container-lowest/50 border border-outline-variant/30 rounded-2xl py-4 pl-14 pr-5 text-on-surface font-semibold text-sm focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all outline-none" />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="text-[10px] font-black tracking-[0.2em] text-on-surface-variant/60 uppercase pl-1">Incident Location <span className="text-error">*</span></label>
            <div className="relative group">
              <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40 group-focus-within:text-primary-container transition-colors" />
              <input className="w-full bg-surface-container-lowest/50 border border-outline-variant/30 rounded-2xl py-4 pl-14 pr-28 text-on-surface font-semibold text-sm focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all outline-none" placeholder="Full address or landmark" />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-primary-container bg-primary-container/10 px-3 py-2 rounded-xl hover:bg-primary-container/20 transition-all active:scale-95 border border-primary-container/20">
                <Navigation className="w-3 h-3" />
                GPS
              </button>
            </div>
          </div>

          {/* Detailed Description */}
          <div className="space-y-2">
            <label className="text-[10px] font-black tracking-[0.2em] text-on-surface-variant/60 uppercase pl-1">Description <span className="text-error">*</span></label>
            <div className="relative group">
              <div className="absolute left-5 top-5">
                <FileText className="w-5 h-5 text-on-surface-variant/40 group-focus-within:text-primary-container transition-colors" />
              </div>
              <textarea 
                className="w-full bg-surface-container-lowest/50 border border-outline-variant/30 rounded-3xl py-5 pl-14 pr-5 text-on-surface font-semibold text-sm focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all outline-none min-h-[140px] resize-none" 
                placeholder="Describe what happened in detail..." 
              />
            </div>
          </div>
          
          {/* Redesigned Evidence Section */}
          <div className="space-y-4 pt-4 border-t border-outline-variant/10">
            <div>
              <label className="text-[10px] font-black tracking-[0.2em] text-on-surface-variant/60 uppercase pl-1">Evidence Attached</label>
              <p className="text-[9px] text-on-surface-variant font-medium opacity-60 pl-1 mt-1">Add proof (photos, videos, documents, chats)</p>
            </div>

            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

            <div className="grid grid-cols-5 gap-2 border-2 border-dashed border-outline-variant/20 rounded-3xl p-2 bg-surface-container-lowest/20">
               {[
                 { icon: Camera, label: "Photo" },
                 { icon: Video, label: "Video" },
                 { icon: Mic2, label: "Audio" },
                 { icon: FileText, label: "Doc" },
                 { icon: MoreHorizontal, label: "More" }
               ].map((item, i) => (
                 <button 
                  key={i} 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-surface-container/40 hover:bg-surface-container-high transition-all gap-1.5 active:scale-95"
                 >
                    <item.icon className="w-4 h-4 text-primary" />
                    <span className="text-[8px] font-black uppercase text-on-surface-variant/70 tracking-tighter">{item.label}</span>
                 </button>
               ))}
            </div>

            {uploadedFile && (
              <div className="flex items-center gap-3 bg-green-500/5 border border-green-500/20 p-3 rounded-2xl">
                 <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                 <span className="text-[10px] font-black text-green-400 truncate">{uploadedFile} secured</span>
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Action Button */}
      <button className="w-full bg-primary-container text-on-primary-container h-16 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(255,153,51,0.3)] active:scale-[0.98] transition-all group overflow-hidden relative mb-12">
        <div className="absolute inset-0 bg-on-surface/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
        <span className="relative z-10">Generate FIR Draft</span>
        <ArrowLeft className="w-6 h-6 rotate-180 relative z-10 group-hover:translate-x-1 transition-transform" />
      </button>

      <div className="flex items-center justify-center gap-2 mb-10 opacity-40">
        <Lock className="w-3.5 h-3.5" />
        <span className="text-[9px] font-black uppercase tracking-widest">End-to-End Encrypted e-FIR System</span>
      </div>
    </motion.div>
  );
};

const SafetyHub = () => {
  const [mode, setScreenMode] = useState<"women" | "men">("women");
  
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-10 pb-32">
      {/* Header & Mode Switch */}
      <section className="space-y-6">
        <div className="flex bg-surface-container rounded-3xl p-1.5 border border-outline-variant/20 shadow-inner">
          <button 
            onClick={() => setScreenMode("women")}
            className={`flex-1 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-500 ${mode === "women" ? "bg-primary-container text-on-primary-container shadow-2xl" : "text-on-surface-variant/60"}`}
          >
            Women Safety
          </button>
          <button 
            onClick={() => setScreenMode("men")}
            className={`flex-1 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-500 ${mode === "men" ? "bg-primary-container text-on-primary-container shadow-2xl" : "text-on-surface-variant/60"}`}
          >
            Men Security
          </button>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="relative w-48 h-48 flex items-center justify-center">
            <div className="absolute inset-0 bg-primary/5 rounded-full animate-pulse" />
            <div className="absolute inset-4 border-2 border-dashed border-primary/20 rounded-full" />
            <div className="relative z-10 flex flex-col items-center">
               <div className="flex items-baseline gap-1">
                 <span className="text-5xl font-black text-on-surface">85</span>
                 <span className="text-xl font-bold text-on-surface-variant/40">/100</span>
               </div>
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-container mt-2">Safety Score</span>
            </div>
            <svg className="absolute inset-0 w-full h-full -rotate-90">
               <circle cx="96" cy="96" r="88" fill="none" stroke="currentColor" strokeWidth="8" className="text-primary/10" />
               <circle cx="96" cy="96" r="88" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="552.92" strokeDashoffset="82.93" className="text-primary-container" />
            </svg>
          </div>
          <div className="mt-6">
            <h2 className="text-2xl font-black text-on-surface tracking-tight leading-none mb-2">Optimal Protection</h2>
            <p className="text-sm text-on-surface-variant font-medium opacity-60">Status: Secure & Monitoring Active</p>
          </div>
        </div>
      </section>

      {/* Active Protection Grid */}
      <section>
        <h3 className="text-[10px] font-black uppercase text-on-surface-variant/60 tracking-[0.2em] mb-4 pl-1">Active Protection</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: PhoneIncoming, label: "Fake Call", desc: "Digital Escape", active: true },
            { icon: Megaphone, label: "Panic Siren", desc: "Attract Help", active: false },
            { icon: Users, label: "Circle Notify", desc: "Alert Family", active: true },
            { icon: Zap, label: "Insta-SOS", desc: "Btn Shortcut", active: true }
          ].map((item, i) => (
            <button key={i} className={`bg-surface-container/60 backdrop-blur-md border border-outline-variant/20 p-5 rounded-3xl text-left transition-all active:scale-95 shadow-xl relative overflow-hidden group`}>
               <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-4 ${item.active ? "bg-primary-container/20 text-primary-container" : "bg-surface-variant/40 text-on-surface-variant/40"}`}>
                 <item.icon className="w-5 h-5" />
               </div>
               <h4 className="text-sm font-black text-on-surface uppercase tracking-tight">{item.label}</h4>
               <p className="text-[10px] font-bold text-on-surface-variant/60 mt-1 leading-tight">{item.desc}</p>
               <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${item.active ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,1)]" : "bg-on-surface-variant/20"}`} />
            </button>
          ))}
        </div>
      </section>

      {/* Mode Specific Categories */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black uppercase text-on-surface-variant/60 tracking-[0.2em] mb-4 pl-1">Legal Categories</h3>
        <div className="grid grid-cols-1 gap-4">
          {(mode === "women" ? [
            { title: "Harassment", desc: "Workplace or public space protection.", icon: User },
            { title: "Domestic Abuse", desc: "Safe channels & reporting.", icon: HomeIcon },
            { title: "Cyber Abuse", desc: "Online stalking & threats.", icon: Monitor }
          ] : [
            { title: "False Allegations", desc: "Protocols & evidence gathering.", icon: AlertTriangle },
            { title: "Blackmail", desc: "Sensitive data threats.", icon: Lock },
            { title: "Cyber Fraud", desc: "Identity theft & digital crime.", icon: Globe }
          ]).map((cat, i) => (
            <div key={i} className="bg-surface-container/60 backdrop-blur-md rounded-3xl p-6 border border-outline-variant/20 flex items-center gap-5 hover:bg-surface-container transition-colors shadow-xl">
               <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shrink-0">
                  <cat.icon className="w-6 h-6 text-primary" />
               </div>
               <div>
                  <h4 className="text-lg font-black text-on-surface leading-none">{cat.title}</h4>
                  <p className="text-[10px] font-bold text-on-surface-variant/60 mt-2 leading-relaxed">{cat.desc}</p>
               </div>
            </div>
          ))}
        </div>
      </section>

      {/* Safe Walk Card */}
      <button className="w-full bg-primary-container text-on-primary-container h-24 rounded-3xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(255,153,51,0.2)] overflow-hidden relative">
        <div className="absolute inset-0 bg-on-surface/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
        <div className="flex items-center gap-5 relative z-10">
           <div className="w-14 h-14 bg-on-surface/5 rounded-2xl flex items-center justify-center border border-outline-variant/30">
             <MapPin className="w-7 h-7 animate-pulse" />
           </div>
           <div className="text-left">
             <h4 className="text-lg font-black uppercase tracking-tighter leading-none">Safe-Walk Mode</h4>
             <p className="text-[10px] font-bold opacity-70 mt-1 uppercase tracking-widest">Journey Monitor On</p>
           </div>
        </div>
        <ChevronRight className="w-8 h-8 opacity-40 group-hover:translate-x-2 transition-transform" />
      </button>

      <div className="flex items-center justify-center gap-2 opacity-30">
        <Lock className="w-3.5 h-3.5" />
        <span className="text-[9px] font-black uppercase tracking-widest">End-to-End Safety Bridge Active</span>
      </div>
    </motion.div>
  );
};

const LegalResources = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col min-h-screen bg-background">
    {/* Search Header */}
    <div className="p-6 space-y-6 pt-10">
      <div className="flex flex-col">
        <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Public Resources</h2>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 mt-1">Locate nearby legal & medical aid</span>
      </div>

      <div className="relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40 group-focus-within:text-primary transition-colors" />
        <input 
          className="w-full bg-surface-container/60 backdrop-blur-xl border border-outline-variant/30 rounded-2xl py-4 pl-14 pr-10 text-sm font-bold text-on-surface focus:ring-1 focus:ring-primary outline-none transition-all shadow-inner" 
          placeholder="Search for Station, NGO, Hospital..." 
        />
        <div className="absolute right-5 top-1/2 -translate-y-1/2">
           <MapPin className="w-5 h-5 text-primary opacity-40" />
        </div>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { label: "Police", icon: Shield },
          { label: "Hospitals", icon: Stethoscope },
          { label: "NGOs", icon: Heart },
          { label: "DLSA", icon: Gavel },
          { label: "Courts", icon: Globe }
        ].map((chip, i) => (
          <button key={i} className={`shrink-0 flex items-center gap-2 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${i === 0 ? "bg-primary-container text-on-primary-container border-primary-container shadow-xl" : "bg-surface-container/40 text-on-surface-variant border-outline-variant/20"}`}>
            <chip.icon className="w-3.5 h-3.5" />
            {chip.label}
          </button>
        ))}
      </div>
    </div>

    {/* Map View */}
    <div className="h-64 relative mx-6 rounded-3xl overflow-hidden border border-outline-variant/20 shadow-2xl z-0">
      <Map 
        center={[28.6328, 77.2197]} 
        zoom={14} 
        markers={[
          { position: [28.6328, 77.2197], label: "Central Police Station - CP" },
          { position: [28.6360, 77.2100], label: "Ram Manohar Lohia Hospital" },
          { position: [28.6250, 77.2250], label: "Legal Aid Center (DLSA)" }
        ]}
      />
      
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-20 pointer-events-none">
        <div className="flex items-center gap-2 bg-background/90 backdrop-blur-md px-4 py-2 rounded-xl border border-outline-variant/20 shadow-lg pointer-events-auto">
          <MapPin className="w-4 h-4 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-on-surface">Connaught Place, New Delhi</span>
        </div>
        <button className="bg-primary-container p-2 rounded-xl text-on-primary-container shadow-lg active:scale-90 transition-transform pointer-events-auto">
          <Navigation className="w-5 h-5" />
        </button>
      </div>
    </div>

    {/* Results List */}
    <div className="p-6 space-y-4 pb-44 flex-1 overflow-y-auto">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-[10px] font-black uppercase text-on-surface-variant/60 tracking-[0.2em]">Nearby Results</h3>
        <span className="text-[9px] font-bold text-primary/60 uppercase tracking-widest">Showing 15 stations</span>
      </div>

      {[
        { name: "Central Police Station - CP", dist: "0.4 km", status: "Open 24/7", phone: "011-2334" },
        { name: "Ram Manohar Lohia Hospital", dist: "1.2 km", status: "Emergency Ready", phone: "011-2336" },
        { name: "Legal Aid Center (DLSA)", dist: "2.1 km", status: "10AM - 5PM", phone: "011-2338" }
      ].map((res, i) => (
        <div key={i} className="bg-surface-container/60 backdrop-blur-md border border-outline-variant/20 p-6 rounded-3xl flex justify-between items-center shadow-xl hover:bg-surface-container transition-colors group active:scale-[0.98]">
           <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-primary-container/10 rounded-2xl flex items-center justify-center border border-primary-container/20 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-primary-container" />
              </div>
              <div>
                <h4 className="text-sm font-black text-on-surface leading-tight mb-1">{res.name}</h4>
                <div className="flex items-center gap-3">
                   <span className="text-[9px] font-black uppercase text-primary/60 tracking-widest">{res.dist}</span>
                   <span className="w-1 h-1 bg-outline-variant rounded-full" />
                   <span className="text-[9px] font-bold text-green-500 uppercase tracking-widest">{res.status}</span>
                </div>
              </div>
           </div>
          <button 
            onClick={() => window.location.href = `tel:${res.phone}`}
            className="w-12 h-12 rounded-2xl bg-surface-container/80 flex items-center justify-center border border-outline-variant/30 hover:bg-primary-container hover:text-on-primary-container transition-all active:scale-90"
          >
            <Phone className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  </motion.div>
);

const CybercrimeCenter = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-10 pb-32">
    {/* Search & Alert */}
    <section className="space-y-6">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Cyber Center</h2>
        <div className="flex items-center gap-2 bg-error-container/20 px-3 py-1.5 rounded-full border border-error/20">
           <span className="w-1.5 h-1.5 bg-error rounded-full animate-pulse" />
           <span className="text-[9px] font-black uppercase text-error tracking-widest">High Threat Alert</span>
        </div>
      </div>

      <div className="bg-surface-container/60 backdrop-blur-xl border border-outline-variant/20 p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-12 translate-x-12 blur-3xl group-hover:scale-150 transition-transform duration-700" />
         <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-container/20 rounded-2xl flex items-center justify-center border border-primary-container/30">
                <Globe className="w-6 h-6 text-primary-container" />
              </div>
              <div>
                <h3 className="text-lg font-black text-on-surface tracking-tight leading-none mb-1">Deepfake Scams rising</h3>
                <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest">New Advisory: May 2024</p>
              </div>
            </div>
            <p className="text-sm text-on-surface-variant font-medium leading-relaxed opacity-70">Avoid answering video calls from unknown numbers asking for immediate money transfers.</p>
            <button className="text-primary-container text-[11px] font-black uppercase tracking-widest flex items-center gap-2 group/btn">
              Read Full Advisory 
              <ArrowLeft className="w-4 h-4 rotate-180 group-hover/btn:translate-x-1 transition-transform" />
            </button>
         </div>
      </div>
    </section>

    {/* Reporting Grid */}
    <section>
      <div className="flex justify-between items-center mb-5 px-1">
        <h3 className="text-[10px] font-black uppercase text-on-surface-variant/60 tracking-[0.2em]">Report Incident</h3>
        <span className="text-[9px] font-black text-primary-container/60 uppercase tracking-widest">100% Anonymous</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: "Financial Fraud", icon: Phone, desc: "UPI, OTP, Bank scams" },
          { label: "Social Media", icon: User, desc: "Impersonation, Stalking" },
          { icon: Globe, label: "Identity Theft", desc: "Aadhar, PAN card leaks" },
          { icon: Lock, label: "Hacking", desc: "Device, Email compromise" }
        ].map((item, i) => (
          <button key={i} className="bg-surface-container/60 backdrop-blur-md border border-outline-variant/20 p-6 rounded-3xl text-left flex flex-col items-start gap-4 hover:bg-surface-container transition-all active:scale-95 shadow-xl group">
             <div className="w-10 h-10 rounded-2xl bg-primary-container/10 flex items-center justify-center border border-primary-container/20 group-hover:bg-primary-container/30 transition-colors">
               <item.icon className="w-5 h-5 text-primary-container" />
             </div>
             <div>
               <h4 className="text-[13px] font-black text-on-surface uppercase tracking-tight leading-tight">{item.label}</h4>
               <p className="text-[10px] font-bold text-on-surface-variant/60 mt-1 leading-tight">{item.desc}</p>
             </div>
          </button>
        ))}
      </div>
    </section>

    {/* Action Row */}
    <section className="space-y-4">
      <button 
        onClick={() => window.location.href = "tel:1930"}
        className="w-full bg-error-container text-on-error h-20 rounded-3xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(147,0,10,0.2)]"
      >
        <div className="flex items-center gap-5">
           <div className="w-12 h-12 bg-on-surface/5 rounded-2xl flex items-center justify-center border border-outline-variant/20">
             <Phone className="w-6 h-6 animate-pulse" />
           </div>
           <div className="text-left">
             <h4 className="text-lg font-black uppercase tracking-tighter leading-none text-error">Call 1930</h4>
             <p className="text-[10px] font-bold opacity-70 mt-1 uppercase tracking-widest">Official Cyber Helpline</p>
           </div>
        </div>
        <ChevronRight className="w-8 h-8 opacity-40 group-hover:translate-x-2 transition-transform" />
      </button>

      <button className="w-full bg-surface-container-high text-on-surface h-20 rounded-3xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all shadow-xl backdrop-blur-md border border-outline-variant/20">
        <div className="flex items-center gap-5">
           <div className="w-12 h-12 bg-primary-container/10 rounded-2xl flex items-center justify-center border border-primary-container/20">
             <ShieldCheck className="w-6 h-6 text-primary-container" />
           </div>
           <div className="text-left">
             <h4 className="text-lg font-black uppercase tracking-tighter leading-none">Cyber Safe Audit</h4>
             <p className="text-[10px] font-bold opacity-60 mt-1 uppercase tracking-widest text-on-surface-variant">Check device security</p>
           </div>
        </div>
        <ChevronRight className="w-8 h-8 opacity-40 group-hover:translate-x-2 transition-transform" />
      </button>
    </section>

    <div className="flex items-center justify-center gap-2 opacity-30">
      <Shield className="w-3.5 h-3.5" />
      <span className="text-[9px] font-black uppercase tracking-widest">National Cyber Safe Protocol Verified</span>
    </div>
  </motion.div>
);

const KnowYourRights = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6 pb-20">
    <div className="mb-8">
      <h2 className="text-3xl font-bold text-on-surface mb-2">Know Your Rights</h2>
      <p className="text-sm text-on-surface-variant leading-relaxed">Stay informed and protected with professional legal guidance at your fingertips.</p>
    </div>

    <div className="space-y-4">
      {[
        { title: "Zero FIR", desc: "File a complaint at any police station regardless of jurisdiction.", icon: FileText },
        { title: "Free Legal Aid", desc: "Get professional legal help for free if you qualify.", icon: Gavel },
        { title: "Rights on Arrest", desc: "Understand your protections during police detention.", icon: Lock },
        { title: "Medical Rights", desc: "Access mandatory medical care and forensic support.", icon: Activity },
        { title: "Police Complaint Rights", desc: "Procedures to report misconduct or refusal to file FIR.", icon: ShieldCheck },
        { title: "Evidence Rights", desc: "How to legally protect and present your evidence.", icon: Camera }
      ].map((right, i) => (
        <div key={i} className="bg-brand-card border-l-4 border-primary p-6 rounded-3xl space-y-4 border border-outline-variant/20 active:scale-[0.98] transition-all">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
              <right.icon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">{right.title}</h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{right.desc}</p>
              <button className="text-xs font-bold text-primary flex items-center gap-1 mt-3 group">
                Learn More <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);

const Profile = ({ onNavigate }: { onNavigate: (s: Screen) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    fullName: "Uchhab Singh",
    phone: "+91 98765 43210",
    email: "uchhab8@gmail.com",
    bloodGroup: "O+",
    emergencyContact: "Rajesh Kumar",
    emergencyPhone: "+91 99999 88888",
    medicalNotes: "No known allergies."
  });

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("suraksha_profile");
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved profile:", e instanceof Error ? e.message : String(e));
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("suraksha_profile", JSON.stringify(profile));
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-on-surface">My Profile</h2>
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold active:scale-95 transition-all shadow-lg ${
            isEditing 
            ? "bg-green-600 text-white hover:bg-green-700" 
            : "bg-primary text-on-primary hover:opacity-90"
          }`}
        >
          {isEditing ? (
            <><Check className="w-5 h-5" /> Save Changes</>
          ) : (
            <><Pencil className="w-4 h-4" /> Edit Profile</>
          )}
        </button>
      </div>

      <div className="space-y-6">
        {/* Identity Card */}
        <section className={`bg-brand-card rounded-3xl p-6 border transition-all shadow-xl relative overflow-hidden ${isEditing ? "border-primary/50 ring-2 ring-primary/20" : "border-outline-variant/20"}`}>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 rounded-2xl bg-secondary-container flex items-center justify-center shrink-0">
              <User className="w-10 h-10 text-on-secondary-container" />
            </div>
            <div className="flex-1">
              {isEditing ? (
                <div>
                  <label className="text-[10px] uppercase font-bold text-primary mb-1 block">Full Name</label>
                  <input 
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    className="bg-surface-container-highest border-none rounded-xl p-3 text-xl font-bold w-full outline-none focus:ring-2 focus:ring-primary shadow-inner"
                  />
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold text-on-surface">{profile.fullName}</h3>
                  <p className="text-sm text-on-surface-variant font-medium">Verified User • Suraksha ID: SUR-2024-X89</p>
                </>
              )}
            </div>
          </div>
          <Archive className="absolute -right-4 -bottom-4 w-24 h-24 text-primary/5 -rotate-12" />
        </section>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`bg-brand-card/50 rounded-2xl p-6 border transition-all ${isEditing ? "border-primary/30" : "border-outline-variant/20"} space-y-4`}>
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                <Phone className="w-3 h-3" /> Contact Details
              </h4>
              {isEditing && <Pencil className="w-3 h-3 text-primary/40" />}
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Phone Number</label>
                {isEditing ? (
                  <input name="phone" value={profile.phone} onChange={handleChange} className="w-full bg-surface-container-highest rounded-xl p-3 text-sm mt-1 focus:ring-2 focus:ring-primary outline-none" />
                ) : (
                  <p className="text-sm font-medium">{profile.phone}</p>
                )}
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Email Address</label>
                {isEditing ? (
                  <input name="email" value={profile.email} onChange={handleChange} className="w-full bg-surface-container-highest rounded-xl p-3 text-sm mt-1 focus:ring-2 focus:ring-primary outline-none" />
                ) : (
                  <p className="text-sm font-medium">{profile.email}</p>
                )}
              </div>
            </div>
          </div>

          <div className={`bg-brand-card/50 rounded-2xl p-6 border transition-all ${isEditing ? "border-primary/30" : "border-outline-variant/20"} space-y-4`}>
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                <Activity className="w-3 h-3" /> Medical Info
              </h4>
              {isEditing && <Pencil className="w-3 h-3 text-primary/40" />}
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Blood Group</label>
                {isEditing ? (
                  <input name="bloodGroup" value={profile.bloodGroup} onChange={handleChange} className="w-full bg-surface-container-highest rounded-xl p-3 text-sm mt-1 focus:ring-2 focus:ring-primary outline-none" />
                ) : (
                  <p className="text-sm font-medium text-red-400">{profile.bloodGroup}</p>
                )}
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Medical Notes</label>
                {isEditing ? (
                  <textarea name="medicalNotes" value={profile.medicalNotes} onChange={handleChange} className="w-full bg-surface-container-highest rounded-xl p-3 text-sm mt-1 resize-none h-20 focus:ring-2 focus:ring-primary outline-none" />
                ) : (
                  <p className="text-sm font-medium">{profile.medicalNotes}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <section className={`bg-red-900/10 rounded-3xl p-6 border transition-all space-y-6 ${isEditing ? "border-primary/40" : "border-red-500/20"}`}>
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-red-400 flex items-center gap-2">
              <Flame className="w-5 h-5 fill-red-400/20" /> Emergency Contact
            </h4>
            {isEditing ? <Pencil className="w-4 h-4 text-primary" /> : <ShieldCheck className="w-5 h-5 text-red-500 opacity-20" />}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="text-[10px] uppercase font-bold text-red-400/60">Primary Contact Name</label>
                {isEditing ? (
                  <input name="emergencyContact" value={profile.emergencyContact} onChange={handleChange} className="w-full bg-brand-depth/40 rounded-xl p-3 text-sm mt-1 border border-primary/20 focus:ring-2 focus:ring-primary outline-none" />
                ) : (
                  <p className="text-lg font-bold">{profile.emergencyContact}</p>
                )}
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-red-400/60">Contact Number</label>
                {isEditing ? (
                  <input name="emergencyPhone" value={profile.emergencyPhone} onChange={handleChange} className="w-full bg-brand-depth/40 rounded-xl p-3 text-sm mt-1 border border-primary/20 focus:ring-2 focus:ring-primary outline-none" />
                ) : (
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-lg font-bold text-red-500">{profile.emergencyPhone}</p>
                    <button 
                      onClick={() => window.location.href = `tel:${profile.emergencyPhone.replace(/\s+/g, '')}`}
                      className="bg-red-500 text-white p-2 rounded-full shadow-lg active:scale-90"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
          </div>
        </section>

        {/* App Settings List */}
        <section className="bg-brand-card rounded-3xl overflow-hidden border border-outline-variant/20 shadow-xl">
           {[
             { icon: Info, label: "About Suraksha", onClick: () => onNavigate("about") },
             { icon: Lock, label: "Privacy Policy" },
             { icon: HelpCircle, label: "FAQ", onClick: () => onNavigate("faq") },
             { icon: ShieldCheck, label: "Biometric Lock", toggle: true },
             { icon: Globe, label: "Language", value: "English" }
           ].map((item, i) => (
             <button 
               key={i} 
               onClick={item.onClick}
               className="w-full px-6 py-4 flex items-center justify-between hover:bg-on-surface/5 transition-colors border-b border-outline-variant/20 last:border-0 text-left"
             >
               <div className="flex items-center gap-4">
                 <item.icon className="w-5 h-5 text-on-surface-variant" />
                 <span className="font-medium text-sm">{item.label}</span>
               </div>
               {item.toggle ? (
                 <div className="w-10 h-6 bg-primary rounded-full relative">
                   <div className="absolute right-1 top-1 w-4 h-4 bg-on-primary rounded-full" />
                 </div>
               ) : item.value ? (
                 <span className="text-xs font-bold text-primary">{item.value}</span>
               ) : (
                 <ChevronRight className="w-4 h-4 text-on-surface-variant" />
               )}
             </button>
           ))}
        </section>

        <button className="w-full py-4 text-red-400 font-bold text-sm bg-red-400/5 rounded-2xl hover:bg-red-400/10 transition-colors border border-red-500/10">
          Sign Out of Account
        </button>
      </div>
    </motion.div>
  );
};

const AboutSuraksha = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }} 
    animate={{ opacity: 1, y: 0 }} 
    className="bg-surface text-on-surface min-h-screen pb-32 overflow-y-auto"
  >
    {/* Hero Section */}
    <div className="bg-surface-container-low border-b border-outline-variant/20 px-6 py-12 text-center">
      <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20">
        <Shield className="w-10 h-10 text-on-primary" />
      </div>
      <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-4">Suraksha</h2>
      <p className="text-lg font-medium text-primary">India's First AI Legal Safety Companion</p>
    </div>

    <div className="p-6 space-y-12">
      {/* What is Suraksha */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-xl font-bold">What is Suraksha?</h3>
        </div>
        <p className="text-on-surface-variant leading-relaxed">
          Suraksha is built entirely on the <strong>Bharatiya Nyaya Sanhita (BNS)</strong>, <strong>Bharatiya Nagarik Suraksha Sanhita (BNSS)</strong>, and <strong>Bharatiya Sakshya Adhiniyam (BSA) 2023</strong> — India's new criminal justice laws that replaced the IPC, CrPC, and Indian Evidence Act.
        </p>
        <p className="text-on-surface-variant leading-relaxed">
          When you're in distress — facing harassment, cyber fraud, false accusations, or violence — your mind goes blank. Suraksha acts as your calm, knowledgeable legal first responder, guiding you step-by-step from panic to action.
        </p>
        <div className="bg-amber-500/10 border-l-4 border-amber-500 p-4 rounded-r-xl">
          <p className="text-xs text-amber-500 font-medium">
            ⚠️ <strong>Suraksha</strong> is a legal awareness and procedural guidance tool. It is <strong>NOT</strong> a substitute for a qualified advocate or lawyer. Always consult a licensed legal professional for your specific case.
          </p>
        </div>
      </section>

      {/* Who is it for */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <CircleUser className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-xl font-bold">Who Is It For?</h3>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {[
            { icon: User, label: "Women Facing Threats", desc: "Workplace harassment, domestic violence, rape, stalking, acid attacks, dowry abuse.", color: "bg-pink-500/10 text-pink-500" },
            { icon: ShieldCheck, label: "Men Facing False Accusations", desc: "False FIRs, blackmail, extortion, defamation — get evidence-based defense guidance.", color: "bg-blue-500/10 text-blue-500" },
            { icon: Monitor, label: "Cybercrime Victims", desc: "UPI fraud, sextortion, deepfake abuse, identity theft — immediate steps, not just sections.", color: "bg-slate-500/10 text-slate-500" },
            { icon: Share2, label: "Bystanders & Helpers", desc: "Witnessing an attack or child abuse? Know the emergency protocol, numbers to call, and how to help.", color: "bg-green-500/10 text-green-500" }
          ].map((item, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-2xl border border-outline-variant/10 hover:bg-surface-container-low transition-colors">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-on-surface">{item.label}</h4>
                <p className="text-sm text-on-surface-variant mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Data Policy */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Archive className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-xl font-bold">What Data Does Suraksha Collect?</h3>
        </div>
        <p className="text-on-surface-variant">We follow a strict minimum-data policy. Here's exactly what we collect and why:</p>
        
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-on-surface-variant/40 uppercase tracking-widest">Data You Provide</h4>
          <div className="space-y-6">
            <div>
              <p className="font-bold text-on-surface">Your Query / Description</p>
              <p className="text-sm text-on-surface-variant">The text you type describing your situation. Used only to classify the crime and generate guidance. Never stored on our servers without your consent.</p>
            </div>
            <div>
              <p className="font-bold text-on-surface">Evidence Vault Files</p>
              <p className="text-sm text-on-surface-variant">Photos, videos, audio, screenshots you upload. Stored encrypted on your device only. We have no access.</p>
            </div>
            <div>
              <p className="font-bold text-on-surface">FIR Form Data</p>
              <p className="text-sm text-on-surface-variant">Name, incident details, accused description. Stays on-device for draft generation. Not transmitted.</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-bold text-on-surface-variant/40 uppercase tracking-widest">Automatically Collected</h4>
          <div className="space-y-6">
            <div>
              <p className="font-bold text-on-surface">GPS / Location</p>
              <p className="text-sm text-on-surface-variant">Only when you use Emergency SOS or 'Find Nearest Resources'. Never tracked in background.</p>
            </div>
            <div>
              <p className="font-bold text-on-surface">Anonymous Usage Analytics</p>
              <p className="text-sm text-on-surface-variant">Which crime categories are searched (no text content), app crashes, feature usage. No personal identifiers.</p>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-highest rounded-3xl p-6 space-y-4">
          <h4 className="font-bold text-primary">What We NEVER Collect</h4>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 text-sm text-on-surface">
              <CheckCircle2 className="w-4 h-4 text-primary" /> No mandatory account creation
            </li>
            <li className="flex items-center gap-3 text-sm text-on-surface">
              <CheckCircle2 className="w-4 h-4 text-primary" /> No selling your data
            </li>
            <li className="flex items-center gap-3 text-sm text-on-surface">
              <CheckCircle2 className="w-4 h-4 text-primary" /> No biometric data
            </li>
          </ul>
        </div>
      </section>

      {/* User Rights */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Gavel className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-xl font-bold">Your Rights as a User</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: Search, label: "Right to Anonymity", desc: "Use all core features without creating an account." },
            { icon: AlertTriangle, label: "Right to Delete Data", desc: "Delete any case folder or entire app data at any time." },
            { icon: UploadCloud, label: "Right to Export", desc: "Download all your evidence/FIR drafts as a ZIP anytime." },
            { icon: FileText, label: "Right to Know", desc: "AI guidance cites specific BNS section numbers for every claim." }
          ].map((right, i) => (
            <div key={i} className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/10">
              <right.icon className="w-6 h-6 text-primary mb-3" />
              <h4 className="font-bold text-on-surface">{right.label}</h4>
              <p className="text-xs text-on-surface-variant mt-1">{right.desc}</p>
            </div>
          ))}
        </div>
        <div className="p-6 rounded-2xl border border-dashed border-outline-variant/40 text-center">
          <p className="text-xs font-bold text-on-surface-variant/40 uppercase tracking-widest mb-1">Grievance Redressal</p>
          <p className="text-sm font-medium">Grievance Officer: <span className="text-primary font-bold">grievance@suraksha.app</span></p>
        </div>
      </section>
    </div>
  </motion.div>
);

const FAQScreen = () => {
  const faqs = [
    { q: "Is Suraksha a law firm?", a: "No, Suraksha is an AI-powered legal awareness tool. We provide guidance based on BNS/BNSS but are not a substitute for legal counsel." },
    { q: "How is my data secured?", a: "All evidence files are encrypted using AES-256 on your device. We do not store your private media on our servers." },
    { q: "What is BNS 2023?", a: "Bharatiya Nyaya Sanhita (BNS) is the new criminal code of India that replaced the IPC in 2023." },
    { q: "Can I use the app offline?", a: "Emergency SOS and Vault access work offline. AI guidance requires an internet connection for real-time analysis." }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 pb-32 space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <HelpCircle className="w-8 h-8 text-primary" />
        <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
      </div>
      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-brand-card p-6 rounded-3xl border border-outline-variant/20">
            <h4 className="font-bold text-primary mb-2 flex gap-2">
              <span className="opacity-50">Q:</span> {faq.q}
            </h4>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              <span className="font-bold text-on-surface opacity-50">A:</span> {faq.a}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// --- Main App Component ---

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("suraksha-dark-mode");
    return saved ? JSON.parse(saved) : true; // Default to dark as requested previously
  });

  useEffect(() => {
    localStorage.setItem("suraksha-dark-mode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const renderScreen = () => {
    switch (screen) {
      case "home":
        return <Dashboard onAction={setScreen} darkMode={darkMode} />;
      case "legal-ai":
        return <LegalAIChat />;
      case "vault":
        return <EvidenceVault />;
      case "fir-assistant":
        return <FIRAssistant />;
      case "emergency":
        return <EmergencyScreen onBack={() => setScreen("home")} darkMode={darkMode} />;
      case "profile":
        return <Profile onNavigate={setScreen} />;
      case "safety-hub":
        return <SafetyHub />;
      case "resources":
        return <LegalResources />;
      case "cybercrime":
        return <CybercrimeCenter />;
      case "know-rights":
        return <KnowYourRights />;
      case "about":
        return <AboutSuraksha />;
      case "faq":
        return <FAQScreen />;
      default:
        return <Dashboard onAction={setScreen} />;
    }
  };

  const currentTitle = {
    "home": "Suraksha",
    "legal-ai": "Legal AI Advisor",
    "vault": "Evidence Vault",
    "profile": "My Profile",
    "safety-hub": "Safety Hub",
    "resources": "Legal Resources",
    "fir-assistant": "FIR Assistant",
    "emergency": "Emergency Assistance",
    "cybercrime": "Cybercrime Center",
    "know-rights": "Know Your Rights",
    "about": "About Suraksha",
    "faq": "FAQ"
  }[screen] || "Suraksha";

  return (
    <Layout 
      activeScreen={screen} 
      setActiveScreen={setScreen} 
      title={currentTitle}
      showBack={screen !== "home" && screen !== "profile" && screen !== "legal-ai" && screen !== "vault"}
      onBack={() => setScreen("home")}
      darkMode={darkMode}
      toggleDarkMode={toggleDarkMode}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
