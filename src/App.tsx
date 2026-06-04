import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Database, 
  Terminal, 
  Layers, 
  Code, 
  Download, 
  Check, 
  RefreshCw, 
  Copy, 
  CheckCircle, 
  Settings, 
  Bell, 
  User, 
  ArrowLeftRight, 
  Activity, 
  Cpu, 
  HelpCircle,
  FileText,
  Sparkles,
  Wifi,
  ChevronRight,
  ClipboardList,
  AlertCircle,
  LogOut,
  CloudLightning,
  ShieldCheck,
  Mic,
  MicOff,
  ShieldAlert,
  Users,
  Volume2,
  Plus,
  Video,
  VideoOff,
  VolumeX,
  Tv,
  Radio,
  Smartphone,
  MapPin,
  Map
} from "lucide-react";
import { ChecklistItem, ServerStatus, SystemCodes, CodeTab, ConsoleLog, TeamProtocolError, TeamMember, ActiveStream } from "./types";

// Firebase Imports
import { 
  auth, 
  db, 
  handleFirestoreError, 
  OperationType 
} from "./firebase";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  GoogleAuthProvider, 
  User as FirebaseUser 
} from "firebase/auth";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  getDocFromServer,
  serverTimestamp 
} from "firebase/firestore";

// Local default constants representing sovereign defaults
const DEFAULT_MONGODB_CODE = `// MongoDB Connection & Leaders Schema //
const mongoose = require('mongoose');

const connectionString = "mongodb+srv://gov-cluster:******@sovereign-db.mongodb.net/leaders";

const LeadersSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rank: String,
  protocol_level: Number,
  last_active: Date,
  biometric_verified: Boolean
});

module.exports = mongoose.model('Leader', LeadersSchema);`;

const DEFAULT_TAILWIND_CODE = `// Sovereign Tailwind Configuration Rules //
module.exports = {
  theme: {
    extend: {
      colors: {
        royalBlue: '#004ac6',
        diplomaticGold: '#d4af37',
        sovereignWhite: '#faf8ff',
        heavyNavy: '#131b2e'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Amiri', 'sans-serif'],
      }
    }
  }
};`;

const DEFAULT_LAYOUT_CODE = `<!-- Dynamic Sovereign Layout -->
<div class="sovereign-card rounded-xl p-6 shadow-lg bg-white/40 backdrop-blur-md border border-white/20">
  <div class="flex justify-between items-center mb-4">
    <h3 class="text-xl font-bold text-royalBlue">بطاقة بروتوكول القيادات</h3>
    <span class="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full">بروتوكول نشط</span>
  </div>
  <p class="text-sm text-gray-700">مرحباً بك في النظام السيادي للمراسم. يتم تحميل وتنظيم الكود هنا تلقائياً لعمليات النشر السلسة.</p>
</div>`;

interface TacticalMapProps {
  allStreams: ActiveStream[];
}

function TacticalMap({ allStreams }: TacticalMapProps) {
  const mapContainerId = "tactical-leaflet-map";
  const mapRef = React.useRef<any>(null);
  const markersRef = React.useRef<any[]>([]);

  React.useEffect(() => {
    const Leaflet = (window as any).L;
    if (!Leaflet) {
      console.warn("Leaflet map library is not loaded from CDN.");
      return;
    }

    // Initialize leaflet map if not already done
    if (!mapRef.current) {
      const initialMap = Leaflet.map(mapContainerId, {
        center: [23.8859, 45.0792], // Balanced center for KSA (showing Jeddah & Riyadh beautifully)
        zoom: 6,
        zoomControl: true,
        attributionControl: false
      });

      // Add CartoDB Voyager map tiles
      Leaflet.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(initialMap);

      mapRef.current = initialMap;
    }

    const currentMap = mapRef.current;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Filter active streams or members having geographical coordinates
    const locationsToMark = allStreams.filter(s => s.lat !== undefined && s.lng !== undefined);

    locationsToMark.forEach(member => {
      if (member.lat === undefined || member.lng === undefined) return;

      const isOnline = member.isActive;
      const initials = member.memberName.slice(0, 2);

      // Create custom HTML marker icon with dynamic styling (rose highlight for active live, slate for offline)
      const markerHtml = `
        <div class="relative flex items-center justify-center">
          ${isOnline ? `<span class="absolute inline-flex h-8 w-8 animate-ping rounded-full bg-rose-400 opacity-75"></span>` : ''}
          <div class="relative flex h-8 w-8 items-center justify-center rounded-full ${isOnline ? 'bg-gradient-to-tr from-rose-500 to-amber-500 text-white shadow-rose-500/30' : 'bg-slate-500 text-slate-100 shadow-slate-500/20'} text-[10px] font-black border-2 border-white shadow-lg transition-transform duration-300 hover:scale-110">
            ${initials}
          </div>
        </div>
      `;

      const customIcon = Leaflet.divIcon({
        className: 'custom-tactical-marker',
        html: markerHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      });

      const popupHtml = `
        <div class="p-3 text-right font-sans min-w-[200px]" style="direction: rtl;">
          <div class="flex items-center justify-between flex-row-reverse mb-1.5 border-b border-slate-100 pb-1.5 gap-2">
            <span class="font-extrabold text-slate-900 text-xs">${member.memberName}</span>
            <span class="inline-flex items-center gap-1 text-[8px] px-1.5 py-0.5 rounded-md ${isOnline ? 'bg-emerald-50 text-emerald-700 border border-emerald-250' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
              <span class="w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}"></span>
              <span>${isOnline ? 'نشط الآن' : 'غير متصل'}</span>
            </span>
          </div>
          <p class="text-[10px] text-slate-500 mb-2 font-bold">${member.role}</p>
          <div class="text-[9px] text-slate-600 bg-slate-50 p-2 rounded-xl space-y-0.5 mb-2 font-mono">
            <div>📍 الإحداثيات: <span>${member.lat.toFixed(5)}, ${member.lng.toFixed(5)}</span></div>
            <div>🔊 الصوت: <span>${member.micLevel}dB</span></div>
            <div>📶 الشبكة: <span class="font-extrabold ${member.signalStrength && member.signalStrength >= 80 ? 'text-emerald-600' : member.signalStrength && member.signalStrength >= 50 ? 'text-blue-600' : 'text-amber-600'}">${member.signalStrength !== undefined ? `${member.signalStrength}%` : '75%'}</span></div>
            <div>📱 الجهاز: <span>${member.deviceType === 'mobile' ? 'هاتف محمول' : 'جهاز مكتبي'}</span></div>
          </div>
          <p class="text-[9px] text-slate-400">آخر ظهور: ${member.lastSeen}</p>
        </div>
      `;

      const marker = Leaflet.marker([member.lat, member.lng], { icon: customIcon })
        .addTo(currentMap)
        .bindPopup(popupHtml, { closeButton: false });

      markersRef.current.push(marker);
    });

  }, [allStreams]);

  React.useEffect(() => {
    (window as any).focusTacticalMap = (lat: number, lng: number) => {
      if (mapRef.current) {
        mapRef.current.setView([lat, lng], 12, { animate: true });
      }
    };
    return () => {
      delete (window as any).focusTacticalMap;
    };
  }, []);

  return (
    <div className="w-full h-[380px] rounded-2xl overflow-hidden border border-slate-200 relative shadow-inner">
      <div id={mapContainerId} className="w-full h-full z-10" />
      {/* Absolute coordinates compass legend overlay for tactical look */}
      <div className="absolute bottom-4 right-4 z-[400] bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 shadow-md text-[10px] font-mono text-slate-600 font-semibold flex items-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
        <span>بث رصد المواقع السيادية - الخريطة الميدانية</span>
      </div>
    </div>
  );
}

export default function App() {
  // Authentication State
  const [user, setUser] = useState<FirebaseUser | null>(null);

  // Application states
  const [codes, setCodes] = useState<SystemCodes>({
    mongodb: DEFAULT_MONGODB_CODE,
    tailwind: DEFAULT_TAILWIND_CODE,
    html: DEFAULT_LAYOUT_CODE
  });
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 'ssl', label: 'SSL Certificate', desc: 'تفعيل شهادة التشفير الآمن للموقع.', checked: true },
    { id: 'db', label: 'Database Connection', desc: 'الربط مع خادم قاعدة بيانات الوزارة.', checked: true },
    { id: 'whatsapp', label: 'WhatsApp API Setup', desc: 'ربط بوابة إرسال الإشعارات التلقائية.', checked: false },
    { id: 'ldap', label: 'LDAP Integration', desc: 'تكامل الدخول الموحد مع أنظمة الوزارة.', checked: false },
  ]);
  const [serverStatus, setServerStatus] = useState<ServerStatus>({
    location: "Riyadh DC-01",
    uptime: "99.99%",
    activeServerIndex: 0
  });

  const [activeTab, setActiveTab] = useState<CodeTab>("mongodb");
  const [logs, setLogs] = useState<ConsoleLog[]>([
    {
      id: "init",
      timestamp: new Date().toLocaleTimeString(),
      text: "تم تفعيل لوحة تحكم الكود السيادية للنظام بنجاح.",
      type: "success"
    }
  ]);

  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTestingConn, setIsTestingConn] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSystemSyncing, setIsSystemSyncing] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notificationCount, setNotificationCount] = useState(2);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isServerChanging, setIsServerChanging] = useState(false);

  // Web Speech API / Voice Input States
  const [isListening, setIsListening] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  
  const recognitionRef = React.useRef<any>(null);
  const startPromptRef = React.useRef("");

  // Initialize SpeechRecognition checking
  useEffect(() => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSpeechSupported(false);
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startSpeechRecognition = () => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      addLog("ميزة إملاء الصوت غير مدعومة في نظام التشغيل أو المتصفح الحالي.", "error");
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "ar-SA"; // Active target Arabic

      recognition.onstart = () => {
        setIsListening(true);
        setRecognitionError(null);
        addLog("تم تشغيل الميكروفون لالتقاط الإملاء الصوتي باللغة العربية...", "info");
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event);
        let errorMsg = "حدث خطأ أثناء رصد الصوت.";
        if (event.error === 'not-allowed') {
          errorMsg = "تم رفض الوصول للميكروفون من قِبل المتصفح. يرجى تفعيل الصلاحية.";
        } else if (event.error === 'no-speech') {
          errorMsg = "لم يتم تحديد أي إشارات صوتية.";
        } else if (event.error === 'audio-capture') {
          errorMsg = "لم يتم العثور على ميكروفون صالح.";
        }
        setRecognitionError(errorMsg);
        addLog(`خطأ الميكروفون: ${errorMsg}`, "error");
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        addLog("تم إيقاف التسجيل الصوتي وتوطيد النص المكتوب.", "success");
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentSpeechText = finalTranscript || interimTranscript;
        if (currentSpeechText) {
          setAiPrompt(() => {
            const base = startPromptRef.current.trim();
            return base ? `${base} ${currentSpeechText.trim()}` : currentSpeechText.trim();
          });
        }
      };

      recognitionRef.current = recognition;
      startPromptRef.current = aiPrompt;
      recognition.start();
    } catch (err) {
      console.error(err);
      addLog("عجز النظام عن تهيئة محرك الإملاء الصوتي.", "error");
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const toggleSpeechRecognition = () => {
    if (isListening) {
      stopSpeechRecognition();
    } else {
      startSpeechRecognition();
    }
  };

  // Protocols & Field Compliance Live Monitoring State
  const [protocolErrors, setProtocolErrors] = useState<TeamProtocolError[]>([
    {
      id: "err_3",
      memberName: "سلوى القحطاني",
      role: "منسقة الجلوس السيادي",
      errorType: "minor",
      errorDescription: "تبديل ترتيب مقاعد الصف الأمامي للوفود الاستشارية دون مصادقة مسبقة.",
      timestamp: "٠٤:١٥ م",
      location: "الدمام",
      resolved: false
    },
    {
      id: "err_2",
      memberName: "خالد الحربي",
      role: "مسؤول السجاد الأحمر",
      errorType: "warning",
      errorDescription: "تأخير جاهزية المسار الدبلوماسي لموكب الممثليات بمواقف الهبوط الغربية.",
      timestamp: "١٢:٣٢ م",
      location: "جدة",
      resolved: true
    },
    {
      id: "err_1",
      memberName: "أحمد العتيبي",
      role: "مرافق وفد رفيع",
      errorType: "critical",
      errorDescription: "التصريح الصحفي باسم الوفد بشكل غير معتمد بوسائل الإعلام قبل الصياغة المشتركة للبيان الرسمي للمراسم.",
      timestamp: "٠٩:١٠ ص",
      location: "الرياض",
      resolved: false
    }
  ]);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: "tm_1", name: "أحمد العتيبي", role: "مرافق وفد رفيع", complianceRate: 92 },
    { id: "tm_2", name: "خالد الحربي", role: "مسؤول السجاد الأحمر", complianceRate: 96 },
    { id: "tm_3", name: "سلوى القحطاني", role: "منسقة الجلوس السيادي", complianceRate: 98 },
    { id: "tm_4", name: "سارة الشهري", role: "أخصائية المراسم الرقمية", complianceRate: 100 }
  ]);

  const [activeProtocolAlert, setActiveProtocolAlert] = useState<TeamProtocolError | null>(null);
  const [showAddErrorBlock, setShowAddErrorBlock] = useState(false);
  const [errorSoundEnabled, setErrorSoundEnabled] = useState(true);

  // New error form state
  const [errFormName, setErrFormName] = useState("");
  const [errFormRole, setErrFormRole] = useState("");
  const [errFormType, setErrFormType] = useState<"critical" | "warning" | "minor">("warning");
  const [errFormDesc, setErrFormDesc] = useState("");
  const [errFormLoc, setErrFormLoc] = useState("الرياض");

  // Dual Role Surveillance Identity State
  const [userRole, setUserRole] = useState<"admin" | "field">("admin");
  const [currentView, setCurrentView] = useState<"dashboard" | "protocols" | "registry" | "analytics">("protocols");
  const [streamActive, setStreamActive] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [micLevelLocal, setMicLevelLocal] = useState(0);
  const [activeSelectStream, setActiveSelectStream] = useState<ActiveStream | null>(null);
  const [fieldLocation, setFieldLocation] = useState<{ lat: number; lng: number } | null>(null);
  const lastLocationRef = React.useRef<{ lat: number; lng: number } | null>(null);

  React.useEffect(() => {
    lastLocationRef.current = fieldLocation;
  }, [fieldLocation]);

  // Real-time Geolocation watch observer for active broadcasting team members
  useEffect(() => {
    let watchId: number | null = null;
    if (streamActive && userRole === "field" && navigator.geolocation) {
      addLog("بدء تفعيل رصد الموقع المحمول عبر شبكة الأقمار الميدانية (GPS)...", "info");
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setFieldLocation(coords);
        },
        (error) => {
          console.warn("Geolocation tracking failed: ", error);
          // Safe fallback coords (Riyadh VIP Lounge)
          const fallbackCoords = { lat: 24.774265, lng: 46.738586 };
          setFieldLocation(fallbackCoords);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
      );
    } else {
      setFieldLocation(null);
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [streamActive, userRole]);

  // Active Surveillance Streams (simulated fallback + real-time Firestore sync)
  const [allStreams, setAllStreams] = useState<ActiveStream[]>([
    {
      id: "tm_1",
      memberName: "أحمد العتيبي",
      role: "مرافق وفد رفيع",
      isActive: true,
      lastSeen: "نشط الآن",
      deviceType: "mobile",
      micLevel: 45,
      lat: 24.774265,
      lng: 46.738586,
      signalStrength: 88
    },
    {
      id: "tm_2",
      memberName: "خالد الحربي",
      role: "مسؤول السجاد الأحمر",
      isActive: true,
      lastSeen: "نشط الآن",
      deviceType: "mobile",
      micLevel: 12,
      lat: 24.750531,
      lng: 46.711824,
      signalStrength: 52
    },
    {
      id: "tm_3",
      memberName: "سلوى القحطاني",
      role: "منسقة الجلوس السيادي",
      isActive: true,
      lastSeen: "نشط الآن",
      deviceType: "mobile",
      micLevel: 68,
      lat: 21.4858,
      lng: 39.1925,
      signalStrength: 28
    },
    {
      id: "tm_4",
      memberName: "سارة الشهري",
      role: "أخصائية المراسم الرقمية",
      isActive: false,
      lastSeen: "قبل ساعة",
      deviceType: "desktop",
      micLevel: 0,
      lat: 24.7136,
      lng: 46.6753,
      signalStrength: 0
    }
  ]);

  // Play synthesized web alerts sound
  const triggerAlarmSound = () => {
    if (!errorSoundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, audioCtx.currentTime); // Alarm-like pitch
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.35);
      
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.6);
    } catch (err) {
      console.warn("Speech/Audio context blocked by browser user interaction requirements: ", err);
    }
  };

  const handleReportProtocolError = async (errData: {
    memberName: string;
    role: string;
    errorType: "critical" | "warning" | "minor";
    errorDescription: string;
    location: string;
  }) => {
    const errorId = `err_${Date.now()}`;
    const timestamp = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    
    const fullError: TeamProtocolError = {
      id: errorId,
      memberName: errData.memberName,
      role: errData.role,
      errorType: errData.errorType,
      errorDescription: errData.errorDescription,
      location: errData.location,
      timestamp,
      resolved: false
    };

    // Update active visual alert and execute sound warning
    setActiveProtocolAlert(fullError);
    triggerAlarmSound();

    // Increment notification center badge
    setNotificationCount(prev => prev + 1);

    // Update state lists
    setProtocolErrors(prev => [fullError, ...prev]);

    // Format audit message 
    let badgeLabel = errData.errorType === 'critical' ? 'مخالفة حرجة 🚨' : errData.errorType === 'warning' ? 'مخالفة خطرة ⚠️' : 'مخالفة طفيفة ℹ️';
    addLog(`رصد خطأ بروتوكولي ميداني: [${badgeLabel}] العضو: ${errData.memberName}، الموقع: ${errData.location}`, errData.errorType === 'critical' ? 'error' : errData.errorType === 'warning' ? 'warning' : 'info');

    // Dynamically update teammate compliance level
    setTeamMembers(prev => prev.map(m => {
      if (m.name === errData.memberName) {
        const penalty = errData.errorType === 'critical' ? 8 : errData.errorType === 'warning' ? 4 : 2;
        return { ...m, complianceRate: Math.max(50, m.complianceRate - penalty) };
      }
      return m;
    }));

    // Firestore Integration block
    if (user) {
      try {
        await setDoc(doc(db, "protocol_errors", errorId), {
          ...fullError,
          createdAt: serverTimestamp()
        });
        addLog(`تم تصدير المخالفة السيادية للفريق [${errorId}] ومزامنتها على السحابة.`, "success");
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `protocol_errors/${errorId}`);
      }
    }
  };

  const handleToggleResolveError = async (id: string) => {
    const matched = protocolErrors.find(e => e.id === id);
    if (!matched) return;

    const nextState = !matched.resolved;
    setProtocolErrors(prev => prev.map(e => e.id === id ? { ...e, resolved: nextState } : e));
    addLog(`تم تعديل معالجة مخالفة العضو (${matched.memberName}) إلى: ${nextState ? "محلولة وآمنة" : "غير معالجة"}`, nextState ? "success" : "info");

    if (nextState) {
      setTeamMembers(prev => prev.map(m => {
        if (m.name === matched.memberName) {
          const reward = matched.errorType === 'critical' ? 4 : matched.errorType === 'warning' ? 2 : 1;
          return { ...m, complianceRate: Math.min(100, m.complianceRate + reward) };
        }
        return m;
      }));
    }

    if (user) {
      try {
        await setDoc(doc(db, "protocol_errors", id), {
          resolved: nextState,
          updatedAt: serverTimestamp()
        }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `protocol_errors/${id}`);
      }
    }
  };

  const handleSimulateRandomError = () => {
    const memberSamples = [
      { name: "عبدالرحمن السديري", role: "منسق كبار الشخصيات" },
      { name: "فهد الدوسري", role: "قائد مركبات الموكب الموحد" },
      { name: "نورة فيصل", role: "أخصائية استقبال ملكي" },
      { name: "ماجد المطيري", role: "حارس بوابة الشرف" }
    ];

    const protocolViolations = [
      {
        type: "critical" as const,
        desc: "الوقوف في مربع الاستقبال الشرفي الخاطئ وتخطي مسار السفير الزائر عند مصافحة البعثة السيادية.",
        loc: "الرياض"
      },
      {
        type: "warning" as const,
        desc: "استخدام قنوات اتصالات عامة غير مؤمنة لنقل جدول ترتيب مواكب النبلاء.",
        loc: "جدة"
      },
      {
        type: "minor" as const,
        desc: "تأجيل تفعيل لوحة الشاشة البروتوكولية المضيئة المخصصة لترحيب ممثلي الدول.",
        loc: "الدمام"
      }
    ];

    const randMember = memberSamples[Math.floor(Math.random() * memberSamples.length)];
    const randViolation = protocolViolations[Math.floor(Math.random() * protocolViolations.length)];

    handleReportProtocolError({
      memberName: randMember.name,
      role: randMember.role,
      errorType: randViolation.type,
      errorDescription: randViolation.desc,
      location: randViolation.loc
    });
  };

  // Live Firestore subscription for team protocol errors
  useEffect(() => {
    if (!user) return;
    
    addLog("جاري تنشيط المراقبة الحية في الوقت الفعلي لأخطاء فريق العمل السيادي عبر Firestore...", "info");
    const unsubscribe = onSnapshot(collection(db, "protocol_errors"), (snapshot) => {
      const fetchedErrors: TeamProtocolError[] = [];
      snapshot.forEach((docSnap) => {
        fetchedErrors.push({
          id: docSnap.id,
          ...docSnap.data()
        } as TeamProtocolError);
      });
      if (fetchedErrors.length > 0) {
        // Sort newest first
        fetchedErrors.sort((a, b) => b.id.localeCompare(a.id));
        
        setProtocolErrors(prev => {
          const currentIds = prev.map(e => e.id);
          // Detect any true new incoming errors (not historically cached)
          const newIncoming = fetchedErrors.filter(e => !currentIds.includes(e.id));
          if (newIncoming.length > 0) {
            const leading = newIncoming[0];
            // Render active toast alarm & emit audio beeper 
            setActiveProtocolAlert(leading);
            triggerAlarmSound();
            setNotificationCount(c => c + newIncoming.length);
          }
          return fetchedErrors;
        });
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, "protocol_errors");
    });

    return () => unsubscribe();
  }, [user]);

  // 1. Live Streaming Capture and Sync effect for Field Dispatchers
  useEffect(() => {
    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let dataArray: Uint8Array | null = null;
    let animationFrameId: number;
    let intervalId: any;
    let mediaStream: MediaStream | null = null;

    const startStreaming = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        setLocalStream(stream);
        mediaStream = stream;
        addLog("تم تنشيط مصفوفتي الميكروفون والكاميرا المشفرة للبث الميداني الآمن.", "success");

        // Web Audio analysis
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);

        const updateLevel = () => {
          if (!analyser || !dataArray) return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          const level = Math.min(100, Math.round((avg / 128) * 100));
          setMicLevelLocal(level);
          animationFrameId = requestAnimationFrame(updateLevel);
        };
        updateLevel();

        // Canvas element to crop video frames and generate Base64 JPEG payload
        const videoElement = document.createElement("video");
        videoElement.srcObject = stream;
        videoElement.playsInline = true;
        videoElement.muted = true;
        
        videoElement.onloadedmetadata = () => {
          videoElement.play().catch(e => console.warn("Autoplay wait: ", e));
        };

        const canvas = document.createElement("canvas");
        canvas.width = 160;
        canvas.height = 120;
        const ctx = canvas.getContext("2d");

        // Stream tick
        intervalId = setInterval(() => {
          if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA && ctx) {
            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
            const base64Data = canvas.toDataURL("image/jpeg", 0.4);

            const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
            let currentSignal = 85;
            if (connection) {
              const rtt = connection.rtt || 80;
              const downlink = connection.downlink || 15;
              currentSignal = Math.min(100, Math.max(30, Math.round((downlink / 20) * 45 + (1200 - rtt) / 15)));
            } else {
              currentSignal = 78 + Math.floor(Math.random() * 15);
            }

            const updatedStreamData: ActiveStream = {
              id: user ? `user_${user.uid}` : "active_dispatcher",
              memberName: user ? (user.displayName || user.email || "مندوب المراسم") : "مندوب المراسم الميداني",
              role: "مرسل ميداني / مراقب سيادي",
              base64Frame: base64Data,
              micLevel: Math.max(2, Math.round(Math.random() * 8) + (analyser ? Math.round((dataArray ? dataArray.reduce((acc, v) => acc + v, 0) / dataArray.length : 0) / 1.2) : 0)),
              isActive: true,
              lastSeen: "نشط الآن",
              deviceType: "mobile",
              lat: lastLocationRef.current?.lat || 24.774265,
              lng: lastLocationRef.current?.lng || 46.738586,
              signalStrength: currentSignal
            };

            // Sync to Firestore
            if (user) {
              setDoc(doc(db, "active_streams", updatedStreamData.id), {
                ...updatedStreamData,
                updatedAt: serverTimestamp()
              }).catch(err => {
                console.warn("Firestore base64 frame sync failed: ", err);
              });
            }

            // Sync local streams list
            setAllStreams(prev => {
              const base = prev.filter(s => s.id !== updatedStreamData.id);
              return [updatedStreamData, ...base];
            });
          }
        }, 1500);

      } catch (err: any) {
        addLog(`تعذر تنشيط الكاميرا أو الميكروفون للبث الميداني: ${err.message || err}`, "error");
        setStreamActive(false);
      }
    };

    if (streamActive && userRole === "field") {
      startStreaming();
    } else {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        setLocalStream(null);
      }
      setMicLevelLocal(0);
    }

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (intervalId) clearInterval(intervalId);
      if (audioContext) audioContext.close();
    };
  }, [streamActive, userRole, user]);

  // 2. Clear Active Stream status upon closing or logout
  useEffect(() => {
    if (!user || userRole !== "field" || !streamActive) {
      const streamId = user ? `user_${user.uid}` : "active_dispatcher";
      if (user) {
        setDoc(doc(db, "active_streams", streamId), {
          isActive: false,
          lastSeen: "أوفلاين",
          micLevel: 0,
          updatedAt: serverTimestamp()
        }, { merge: true }).catch(err => console.warn(err));
      }
    }
  }, [streamActive, userRole, user]);

  // 3. Admin Surveillance real-time listener
  useEffect(() => {
    if (!user || userRole !== "admin") return;

    const unsubscribe = onSnapshot(collection(db, "active_streams"), (snapshot) => {
      const dbStreams: ActiveStream[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        if (data.isActive !== false) {
          dbStreams.push({
            id: docSnap.id,
            ...data
          } as ActiveStream);
        }
      });

      setAllStreams(prev => {
        const simOnly = prev.filter(s => !s.id.startsWith("user_") && s.id !== "active_dispatcher");
        return [...dbStreams, ...simOnly];
      });
    }, (err) => {
      console.warn("Could not load real-time active_streams: ", err);
    });

    return () => unsubscribe();
  }, [user, userRole]);

  // Authentication & Realtime Firestore sync trigger
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        addLog(`تم ربط حساب المطور بنجاح: ${currentUser.displayName || currentUser.email}`, "success");
        // Start live sync with Firestore
        await syncFromFirestore(currentUser);
      } else {
        addLog("أنت تعمل حالياً في وضع عدم المزامنة السحابية. يرجى تسجيل الدخول لحفظ التغييرات على خادم السحابية السيادية.", "warning");
        await fetchLocalState();
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const fetchLocalState = async () => {
    try {
      const res = await fetch("/api/state");
      const data = await res.json();
      if (data) {
        setCodes(data.codes);
        setChecklist(data.checklist);
        setServerStatus(data.serverStatus);
      }
    } catch (err) {
      addLog("خطأ في الاتصال بالخادم المحلي لتنزيل الإعدادات المؤقتة.", "error");
    }
  };

  const syncFromFirestore = async (currentUser: FirebaseUser) => {
    addLog("جاري تنزيل ومزامنة الكود مع Firestore...", "info");
    try {
      // Benchmark connection
      await getDocFromServer(doc(db, "serverStatus", "main")).catch((err) => {
        if (err instanceof Error && err.message.includes('offline')) {
          console.error("Please check your Firebase configuration.");
        }
      });

      // 1. Fetch and merge Codes
      const codesSnapshot = await getDocs(collection(db, "codes"));
      if (!codesSnapshot.empty) {
        const fetchedCodes: any = {};
        codesSnapshot.forEach((docSnap) => {
          fetchedCodes[docSnap.id] = docSnap.data().content;
        });
        setCodes(prev => ({ ...prev, ...fetchedCodes }));
      } else {
        // Hydrate empty Firestore with local code states
        await setDoc(doc(db, "codes", "mongodb"), { content: codes.mongodb, updatedAt: serverTimestamp() });
        await setDoc(doc(db, "codes", "tailwind"), { content: codes.tailwind, updatedAt: serverTimestamp() });
        await setDoc(doc(db, "codes", "html"), { content: codes.html, updatedAt: serverTimestamp() });
      }

      // 2. Fetch and merge Checklist
      const checklistSnapshot = await getDocs(collection(db, "checklist"));
      if (!checklistSnapshot.empty) {
        const fetchedList: ChecklistItem[] = [];
        checklistSnapshot.forEach((docSnap) => {
          fetchedList.push(docSnap.data() as ChecklistItem);
        });
        setChecklist(fetchedList);
      } else {
        // Hydrate empty Firestore with checklist states
        for (const item of checklist) {
          await setDoc(doc(db, "checklist", item.id), { ...item, updatedAt: serverTimestamp() });
        }
      }

      // 3. Fetch and merge ServerStatus
      const serverDoc = await getDoc(doc(db, "serverStatus", "main"));
      if (serverDoc.exists()) {
        setServerStatus(serverDoc.data() as ServerStatus);
      } else {
        await setDoc(doc(db, "serverStatus", "main"), { ...serverStatus, updatedAt: serverTimestamp() });
      }

      addLog("تم تثبيت المزامنة الحية وحفظ المتغيرات بنجاح على قاعدة البيانات السيادية (Firestore).", "success");
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, "database-root");
      addLog("فشل في تحميل المستندات السيادية من السحابة بسبب أذونات Firestore.", "error");
    }
  };

  const addLog = (text: string, type: "success" | "info" | "error" | "warning" = "info") => {
    const newLog: ConsoleLog = {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      text,
      type
    };
    setLogs(prev => [newLog, ...prev]);

    // Push log to Firestore for real-time audit trail if logged in
    if (auth.currentUser) {
      const logId = `log_${Date.now()}`;
      setDoc(doc(db, "logs", logId), {
        id: logId,
        text,
        type,
        timestamp: new Date().toLocaleTimeString(),
        createdAt: serverTimestamp()
      }).catch((err) => {
        console.warn("Failed to audit log into FireStore: ", err);
      });
    }
  };

  // Google Login popup standard
  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    addLog("جاري فتح نافذة التحقق من الهوية السيادية والمصادقة...", "info");
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      addLog("فشل ربط الحساب السحابي أو تم إلغاء جلسة تسجيل الدخول.", "error");
    }
  };

  // User logout
  const handleGoogleLogout = async () => {
    addLog("جاري قطع الاتصال المصادق عليه...", "info");
    try {
      await signOut(auth);
    } catch (err) {
      addLog("عجز الخادم عن استجابة أمر تسجيل الخروج.", "error");
    }
  };

  // Toggle checklist
  const handleToggleChecklist = async (id: string) => {
    // Optimistic UI updates
    const itemToToggle = checklist.find(item => item.id === id);
    if (!itemToToggle) return;

    const nextState = !itemToToggle.checked;
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: nextState } : item));
    addLog(`تمت ${nextState ? "تفعيل" : "إلغاء تفعيل"} خطوة التحقق: ${itemToToggle.label}`, nextState ? "success" : "warning");

    if (user) {
      // Cloud persistence block
      setDoc(doc(db, "checklist", id), {
        ...itemToToggle,
        checked: nextState,
        updatedAt: serverTimestamp()
      }).catch((err) => {
        handleFirestoreError(err, OperationType.UPDATE, `checklist/${id}`);
      });
    } else {
      // Local server persistence block
      try {
        const response = await fetch("/api/checklist/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id })
        });
        const data = await response.json();
        if (!data.success) {
          addLog("عجز النظام المحلي عن مزامنة خطوة التحقق.", "error");
        }
      } catch (err) {
        addLog("فشل في ربط المتغير مع الخادم المحلي.", "error");
      }
    }
  };

  // Test connection
  const handleTestConnection = async () => {
    setIsTestingConn(true);
    addLog("جاري فحص الاتصال بالخادم المؤمن وتأكيد بروتوكول الحماية السيادي...", "info");
    try {
      const response = await fetch("/api/mongodb/test", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        addLog(data.message, "success");
      } else {
        addLog(data.message, "error");
      }
    } catch (err) {
      addLog("فشل الاتصال: خطأ شبكي عسكري غير متوقع.", "error");
    } finally {
      setIsTestingConn(false);
    }
  };

  // Sync collections
  const handleSyncCollections = async () => {
    setIsSyncing(true);
    addLog("بدء تصفية الكود وتصدير جداول القادة والبروتوكول مع السحابة الحكومية المخصصة...", "info");
    try {
      const response = await fetch("/api/mongodb/sync", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        addLog(`${data.message} تم تصدير ${data.recordCount} سجلاً بنجاح لكل من: ${data.syncedCollections.join(", ")}`, "success");
      }
    } catch (err) {
      addLog("فشل مزامنة البيانات السحابية الحكومية.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Full System Sync
  const handleFullSystemSync = async () => {
    setIsSystemSyncing(true);
    addLog("بدء المزامنة الكاملة الحية للموقع واستيراد حزم النشر السيادي...", "info");
    
    if (user) {
      await syncFromFirestore(user);
      setIsSystemSyncing(false);
    } else {
      try {
        const response = await fetch("/api/system/sync", { method: "POST" });
        const data = await response.json();
        if (data.success) {
          addLog(data.message, "success");
        }
      } catch (err) {
        addLog("فشل في إتمام المزامنة الشاملة للنظم السيادية والمحلية.", "error");
      } finally {
        setIsSystemSyncing(false);
      }
    }
  };

  // Change active destination datacenter
  const handleChangeServer = async (index: number) => {
    setIsServerChanging(true);
    const locations = [
      { location: "Riyadh DC-01", uptime: "99.99%", activeServerIndex: 0 },
      { location: "Jeddah DC-02", uptime: "99.95%", activeServerIndex: 1 },
      { location: "Dammam DC-03", uptime: "99.98%", activeServerIndex: 2 }
    ];
    const targetStatus = locations[index];
    setServerStatus(targetStatus);
    addLog(`تم تبديل خادم النشر النشط بنجاح إلى: ${targetStatus.location}`, "info");

    if (user) {
      // Persist server status to Firestore
      setDoc(doc(db, "serverStatus", "main"), {
        ...targetStatus,
        updatedAt: serverTimestamp()
      }).catch((err) => {
        handleFirestoreError(err, OperationType.UPDATE, "serverStatus/main");
      });
      setIsServerChanging(false);
    } else {
      // Local Server Status Endpoint
      try {
        const response = await fetch("/api/server/change", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ index })
        });
        const data = await response.json();
        if (data.success) {
          setServerStatus(data.serverStatus);
        }
      } catch (err) {
        addLog("خطأ شبكي أثناء تبديل خادم النشر الحكومي المحلي.", "error");
      } finally {
        setIsServerChanging(false);
      }
    }
  };

  // Generate customized code schemes with Gemini AI
  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    addLog(`جاري دمج الذكاء الاصطناعي السيادي لصياغة بروتوكول الملف [${activeTab === 'mongodb' ? 'mongodb.js' : activeTab === 'tailwind' ? 'tailwind.config.js' : 'layout.html'}]...`, "warning");
    
    try {
      const response = await fetch("/api/gemini/generate-schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt,
          fileType: activeTab
        })
      });
      const data = await response.json();
      if (data.success) {
        setCodes(prev => ({ ...prev, [activeTab]: data.code }));
        addLog(`تم توليد بروتوكول الكود بنجاح بمساعدة الذكاء الاصطناعي السيادي: ${aiPrompt.slice(0, 30)}...`, "success");
        if (data.note) {
          addLog(data.note, "info");
        }
        
        // Save to Firestore if connected
        if (user) {
          await setDoc(doc(db, "codes", activeTab), {
            content: data.code,
            updatedAt: serverTimestamp()
          }).then(() => {
            addLog(`تم تصدير الكود المولد ومزامنة المستند [${activeTab}] تلقائياً على Firestore.`, "success");
          }).catch((err) => {
            handleFirestoreError(err, OperationType.WRITE, `codes/${activeTab}`);
          });
        }
        setAiPrompt("");
      } else {
        addLog("فشل في توليد الكود. يرجى تكرار المحاولة.", "error");
      }
    } catch (err) {
      addLog("خطأ غير متوقع في التحريك والاستخلاص الذكي من Gemini.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // Run structured mock deployment process
  const handleTriggerDeploy = () => {
    setIsDeploying(true);
    addLog("جاري فحص مستويات التوطيد والحماية للشبكة السيادية...", "info");
    
    setTimeout(() => {
      // Check if critical items are fulfilled
      const uncompleted = checklist.filter(c => !c.checked);
      if (uncompleted.length > 0) {
        addLog(`تحذير: لم تكتمل كافة متطلبات التحقق قبل النشر. المتطلبات المتبقية: ${uncompleted.map(u => u.label).join(", ")}`, "warning");
      }
      addLog("بدء تجميع وفرد الحزمة على خادم دمج النظم التلقائي العالي التشفير...", "success");
      
      setTimeout(() => {
        addLog(`تم تسييل وتركيب الحزمة بنجاح على نظام العتاد السيادي المحدد (${serverStatus.location}). الأبواب آمنة ونشطة.`, "success");
        setIsDeploying(false);
      }, 2000);

    }, 1500);
  };

  // Reset state to default
  const handleResetState = async () => {
    addLog("بدء استعادة وضبط القوالب والمصادر الافتراضية...", "warning");
    if (user) {
      try {
        await setDoc(doc(db, "codes", "mongodb"), { content: DEFAULT_MONGODB_CODE, updatedAt: serverTimestamp() });
        await setDoc(doc(db, "codes", "tailwind"), { content: DEFAULT_TAILWIND_CODE, updatedAt: serverTimestamp() });
        await setDoc(doc(db, "codes", "html"), { content: DEFAULT_LAYOUT_CODE, updatedAt: serverTimestamp() });
        setCodes({
          mongodb: DEFAULT_MONGODB_CODE,
          tailwind: DEFAULT_TAILWIND_CODE,
          html: DEFAULT_LAYOUT_CODE
        });
        addLog("تمت إعادة الكود السحابي في Firestore بنجاح للمخططات الافتراضية.", "success");
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "codes");
      }
    } else {
      try {
        const res = await fetch("/api/state/reset", { method: "POST" });
        const data = await res.json();
        if (data.success) {
          setCodes(data.codes);
          addLog("تمت إعادة تعيين قوالب الكود البرمجي المحلي إلى الإعدادات الأولية.", "info");
        }
      } catch (err) {
        addLog("فشل أثناء إعادة تعيين القوالب.", "error");
      }
    }
  };

  // Copy active code view layout to clipboard
  const handleCopyCode = () => {
    const currentCodeText = codes[activeTab] || "";
    navigator.clipboard.writeText(currentCodeText);
    setCopied(true);
    addLog(`تم نسخ محتويات الملف [${activeTab}] إلى الحافظة بنجاح.`, "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const getLogBadgeColor = (type: string) => {
    switch (type) {
      case "success": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "error": return "bg-rose-100 text-rose-800 border-rose-200";
      case "warning": return "bg-amber-100 text-amber-800 border-amber-200";
      default: return "bg-indigo-100 text-indigo-800 border-indigo-200";
    }
  };

  return (
    <div className="min-h-screen pb-12 transition-all">
      {/* Top Bar Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-6 md:px-12 h-16 bg-white/70 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="flex items-center gap-3">
          <img 
            alt="Sovereign Emblem" 
            className="h-10 w-10 object-contain drop-shadow" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCa3KoSA7puH8MmvpnZSIP2dTm8FeNuJL7tMt0atvaJS7P7jpH52_JQccOHyFASAc8-Y4fg72Hi0jo-MvUhmi7oDbjCmCYfy1ZaUwJ0x-aD40LkvKd_rqARyaZ1uXKoZv_52_E9upHjhk7vdfuPSgWnhwHGNdJmASjU6gahrGBl3_64FCB3T-s4bqKGN9TIwWNDHBY3dHtARBDjyoHu6l_VKkWy2R3KdbGEmxA6kEeXuXSlmSVJAsr-vZiEVBtW4rKJ2q9Nvlx_Zg"
          />
          <div className="flex flex-col text-right">
            <span className="font-extrabold text-lg text-primary tracking-tight font-sans">Sovereign Protocol Management</span>
            <span className="text-[10px] text-slate-400 font-mono -mt-1 flex items-center gap-1 justify-end">
              {user ? (
                <>
                  <ShieldCheck className="w-3 h-3 text-emerald-500 inline-block" />
                  <span className="text-emerald-600 font-bold">SECURE FIRESTORE ACTIVE</span>
                </>
              ) : (
                <span className="text-slate-400">LOCAL OFFLINE DEMO</span>
              )}
            </span>
          </div>
        </div>

        {/* Center menu headers representing different core scopes of protocol */}
        <nav className="hidden lg:flex items-center gap-8">
          <button 
            onClick={() => {
              setCurrentView("dashboard");
              addLog("تم الانتقال إلى لوحة التشغيل والعمليات الكلية 📊", "info");
            }}
            className={`transition-all text-sm relative py-1 cursor-pointer font-bold ${currentView === "dashboard" ? "text-primary" : "text-slate-500 hover:text-primary"}`}
          >
            Dashboard
            {currentView === "dashboard" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full animate-fade-in"></span>}
          </button>
          <button 
            onClick={() => {
              setCurrentView("protocols");
              addLog("تم الانتقال إلى لوحة مركز المراقبة والتحقق البرامجي 👑", "info");
            }}
            className={`transition-all text-sm relative py-1 cursor-pointer font-bold ${currentView === "protocols" ? "text-primary" : "text-slate-500 hover:text-primary"}`}
          >
            Protocols
            {currentView === "protocols" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full animate-fade-in"></span>}
          </button>
          <button 
            onClick={() => {
              setCurrentView("registry");
              addLog("تم الانتقال إلى كشف قنوات ومندوبي المراسم المعتمدين 📇", "info");
            }}
            className={`transition-all text-sm relative py-1 cursor-pointer font-bold ${currentView === "registry" ? "text-primary" : "text-slate-500 hover:text-primary"}`}
          >
            Registry
            {currentView === "registry" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full animate-fade-in"></span>}
          </button>
          <button 
            onClick={() => {
              setCurrentView("analytics");
              addLog("تم الانتقال إلى مختبر التحليلات وتقييم الامتثال الميداني 📈", "info");
            }}
            className={`transition-all text-sm relative py-1 cursor-pointer font-bold ${currentView === "analytics" ? "text-primary" : "text-slate-500 hover:text-primary"}`}
          >
            Analytics
            {currentView === "analytics" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full animate-fade-in"></span>}
          </button>
        </nav>

        {/* User profile controls & Actions */}
        <div className="flex items-center gap-4">
          
          {/* Identity role selector (Admin vs. Field dispatcher mode) for dual-perspective control */}
          <div className="flex items-center bg-slate-100 border border-slate-200/50 rounded-full p-1 text-[11px] font-black">
            <button
              onClick={() => {
                setUserRole("admin");
                addLog("تم تبديل الهوية النشطة إلى [مسؤول المراسم السيادية] 👑 - رادار المراقبة والتدقيق قيد العمل.", "info");
              }}
              className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer ${userRole === "admin" ? "bg-primary text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              <span>مسؤول مراسم 👑</span>
            </button>
            <button
              onClick={() => {
                setUserRole("field");
                addLog("تم تبديل الهوية النشطة إلى [مندوب مراسم ميداني] 📱 - البث الحي للكاميرا والميكروفون مؤمن.", "warning");
              }}
              className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer ${userRole === "field" ? "bg-rose-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              <span>مندوب ميداني 📱</span>
            </button>
          </div>

          {/* Authentic Google Cloud Linking Auth triggers */}
          {user ? (
            <div className="flex items-center gap-2 bg-emerald-50/70 border border-emerald-100 rounded-full py-1 pl-2 pr-3 text-xs">
              <span className="text-slate-600 font-bold hidden sm:inline-block truncate max-w-28">{user.displayName || user.email}</span>
              <button 
                onClick={handleGoogleLogout} 
                className="p-1 text-slate-400 hover:text-rose-600 rounded-full transition-colors cursor-pointer" 
                title="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleGoogleLogin} 
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-extrabold rounded-full transition-all duration-300 shadow-sm cursor-pointer"
            >
              <CloudLightning className="w-3.5 h-3.5 animate-pulse" />
              <span>ربط سحابي (Google Auth)</span>
            </button>
          )}

          <div className="relative">
            <button 
              id="btn-notifications"
              onClick={() => {
                setShowNotifications(!showNotifications);
                setNotificationCount(0);
              }}
              className="relative p-2 text-slate-500 hover:text-primary rounded-full hover:bg-slate-100 transition-all cursor-pointer"
              title="إشعارات النظام"
            >
              <Bell className="w-5 h-5" />
              {notificationCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-[10px] text-white font-bold rounded-full flex items-center justify-center animate-pulse">
                  {notificationCount}
                </span>
              )}
            </button>

            {/* Notifications panel dropdown with elegant motion design */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: -12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 350, damping: 26 }}
                  className="absolute left-0 mt-3 w-80 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-slate-200/60 p-4 z-50 text-right"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-primary font-bold cursor-pointer hover:underline" onClick={() => setNotificationCount(0)}>تحديد كمقروء</span>
                    <span className="font-bold text-sm text-slate-800 flex items-center gap-1.5 justify-end">
                      <span>إشعارات المركز السيادي</span>
                      <Bell className="w-3.5 h-3.5 text-primary" />
                    </span>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    <motion.div 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 }}
                      className="p-2.5 bg-blue-50/60 rounded-lg border-r-4 border-r-primary text-xs text-slate-700"
                    >
                      <p className="font-bold">اتصال ناجح بقاعدة البيانات</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-mono">تم توطيد بروتوكول التشفير الآمن بنجاح.</p>
                    </motion.div>
                    <motion.div 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-2.5 bg-slate-50/80 rounded-lg text-xs text-slate-700 border border-slate-100"
                    >
                      <p className="font-bold">تحديث خادر الرياض DC-01</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-mono">تمت مزامنة حزمة الأصول مع الخادم الرئيسي.</p>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button className="p-2 text-slate-500 hover:text-primary rounded-full hover:bg-slate-100 transition-all cursor-pointer" title="الإعدادات">
            <Settings className="w-5 h-5" />
          </button>

          <div 
            className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 hover:scale-105 transition-all text-primary cursor-pointer overflow-hidden" 
            title={user ? user.displayName || "الملف الشخصي" : "المستخدم المعرّف"}
          >
            {user && user.photoURL ? (
              <img src={user.photoURL} referrerPolicy="no-referrer" alt="User Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-5 h-5" />
            )}
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <div className="pt-24 px-4 md:px-12 flex flex-col xl:flex-row gap-6">
        
        {/* Right Sidebar - Developer Hub Area */}
        <aside id="sidebar-developer-hub" className="w-full xl:w-72 shrink-0 bg-white/65 backdrop-blur-md rounded-2xl p-5 border border-white/50 shadow-md flex flex-col justify-between self-start xl:sticky xl:top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
          <div>
            <div className="mb-6 text-right">
              <h2 className="text-xl font-black text-slate-800 flex items-center justify-end gap-2">
                <span>Developer Hub</span>
              </h2>
              <span className="text-xs text-primary font-semibold tracking-wider font-mono">SOURCE CONTROL / المطور</span>
            </div>

            <nav className="flex flex-col gap-2">
              <button className="w-full flex items-center justify-between text-right px-4 py-3 bg-primary/10 text-primary hover:bg-primary/15 rounded-xl transition-all font-bold">
                <span className="text-[11px] font-mono font-bold bg-white px-2 py-0.5 rounded shadow-sm text-slate-600">Active</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm">مركز التصدير</span>
                  <Terminal className="w-4 h-4 text-primary" />
                </div>
              </button>

              <button className="w-full flex items-center justify-end gap-3 text-right px-4 py-3 text-slate-600 hover:bg-slate-100/70 hover:text-primary rounded-xl transition-all">
                <span className="text-sm">واجهة التطبيقات API</span>
                <Code className="w-4 h-4 text-slate-400" />
              </button>

              <button className="w-full flex items-center justify-end gap-3 text-right px-4 py-3 text-slate-600 hover:bg-slate-100/70 hover:text-primary rounded-xl transition-all">
                <span className="text-sm">هيكلية الجداول DB</span>
                <Database className="w-4 h-4 text-slate-400" />
              </button>

              <button className="w-full flex items-center justify-end gap-3 text-right px-4 py-3 text-slate-600 hover:bg-slate-100/70 hover:text-primary rounded-xl transition-all">
                <span className="text-sm">سجلات الأمان والتوثيق</span>
                <Layers className="w-4 h-4 text-slate-400" />
              </button>
            </nav>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100">
            <button 
              onClick={handleFullSystemSync}
              disabled={isSystemSyncing}
              className="w-full bg-primary text-white py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700/90 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-primary/20 disabled:opacity-60"
            >
              {isSystemSyncing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>جاري المزامنة...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Full System Sync</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Center Section Grid Layout */}
        {userRole === "field" ? (
          /* Robust Field Dispatcher Mobile Cockpit View */
          <div className="flex-1 space-y-6">
            <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-l from-rose-600 via-amber-600 to-amber-700 text-white shadow-xl relative overflow-hidden text-right space-y-2">
              <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="flex items-center justify-between flex-row-reverse">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/10 rounded-2xl">
                    <Radio className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h1 className="text-xl font-black">واجهة الإرسال والبث الميداني المشفر 📱</h1>
                    <p className="text-xs text-white/80 font-mono mt-0.5">SOVEREIGN FIELD DISPATCH FEED TRANSMISSION</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-white/20 text-white rounded-full text-[10px] font-black uppercase tracking-wider animate-pulse">
                  المراقبة الأمنية نشطة
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Media capture stream settings */}
              <div className="glass-card p-6 rounded-3xl border border-slate-205 bg-white shadow-md text-right space-y-5">
                <h3 className="text-sm font-black text-slate-800 border-b border-slate-100 pb-3">إعدادات الكاميرا والميكروفون الميدانية</h3>
                
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-150 space-y-3">
                  <div className="flex justify-between items-center flex-row-reverse">
                    <span className="text-xs font-bold text-slate-705">تنشيط البث المستمر بالكاميرا</span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextState = !streamActive;
                        setStreamActive(nextState);
                        addLog(nextState ? "تم تنشيط مصفوفة البث الكاميروني والمايكرفون الميداني." : "تم تعليق البث التلقائي للمندوب.", nextState ? "success" : "info");
                      }}
                      className={`w-14 h-8 rounded-full transition-all relative cursor-pointer ${streamActive ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-all ${streamActive ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed text-right">
                    عند التفعيل، سيتم دمج الكاميرا الميدانية ولقطات الصوت للرصد مع غرفة التحكم المركزية لتمكين مسؤول المراسم من ضمان سلامة سير العمل السيادي في الوقت الفعلي.
                  </p>
                </div>

                {streamActive ? (
                  <div className="space-y-4">
                    {/* Live Mobile Screen Preview */}
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border-2 border-emerald-500 shadow-inner relative flex items-center justify-center">
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black tracking-wider flex items-center gap-1 z-10">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                        <span>بث حي ومستمر</span>
                      </div>

                      {localStream ? (
                        <video
                          ref={(el) => {
                            if (el && localStream) {
                              el.srcObject = localStream;
                              el.play().catch(() => {});
                            }
                          }}
                          playsInline
                          muted
                          className="w-full h-full object-cover scale-x-[-1]"
                        />
                      ) : (
                        <div className="text-center text-slate-400 space-y-2 p-4">
                          <RefreshCw className="w-5 h-5 mx-auto animate-spin text-emerald-500" />
                          <p className="text-[10px] font-bold">جاري الاتصال والتقاط عدسات الهاتف...</p>
                        </div>
                      )}

                      {/* Display Audio Meter waveform on active flow */}
                      <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-md rounded-xl p-2 flex items-center gap-2 justify-between flex-row-reverse z-10">
                        <span className="text-[9px] font-bold text-teal-300">موجة التقاط الصوت</span>
                        <div className="flex gap-0.5 items-end h-4 w-20">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <div
                              key={i}
                              className="bg-teal-400 rounded-full w-1 transition-all duration-75"
                              style={{
                                height: `${Math.max(15, (micLevelLocal * Math.sin(i + 14)) % 100)}%`
                              }}
                            ></div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-emerald-50 border border-emerald-100/50 rounded-xl flex items-center justify-between flex-row-reverse text-emerald-800">
                      <div className="flex items-center gap-1.5 flex-row-reverse">
                        <Video className="w-4 h-4 animate-pulse text-emerald-600" />
                        <span className="text-[11px] font-extrabold">موجات الصوت والعدسة تنقل بنجاح 📡</span>
                      </div>
                      <span className="text-[9px] font-bold font-mono">15 FPS / ~32kbps</span>
                    </div>
                  </div>
                ) : (
                  <div className="border border-dashed border-slate-200 rounded-2xl py-8 text-center text-slate-400 space-y-2">
                    <VideoOff className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs font-black">البث الصوتي والمرئي معلّق.</p>
                    <p className="text-[10px] text-slate-400">انقر فوق المفاتيح أعلاه لتأكيد حضورك والبدء.</p>
                  </div>
                )}
              </div>

              {/* Status information & active checklists for Mobile */}
              <div className="lg:col-span-2 space-y-6">
                <div className="glass-card p-6 rounded-3xl border border-slate-200/55 bg-white shadow-md text-right space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-row-reverse">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-500" />
                      <h3 className="text-sm font-black text-slate-800">حالة مهام الامتثال الميداني</h3>
                    </div>
                    <span className="text-xs font-bold text-slate-400">فحص النظم الرقمية</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-105 space-y-1">
                      <p className="text-xs text-slate-500 font-bold">موقع التكليف الميداني النشط</p>
                      <p className="text-sm font-black text-emerald-800">صالة كبار الشخصيات - الرياض (DC-01)</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="text-xs text-slate-500 font-bold">جودة الامتثال المسجلة للفرد</p>
                      <div className="flex items-center justify-between flex-row-reverse">
                        <span className="text-sm font-black text-slate-800">98% (امتثال ممتاز)</span>
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded">سيادي ممتثل</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-150 space-y-2">
                    <h4 className="text-xs font-black text-slate-700">توجيهات الحماية المطبقة للأفراد ميكانيكياً:</h4>
                    <ul className="text-[11px] text-slate-500 space-y-1.5 list-disc list-inside">
                      <li>ابقِ الميكروفون المدمج بالهاتف نشطاً طوال تواجد البعثة السيادية لضمان الرصد الصوتي للعمل.</li>
                      <li>تأمين الكاميرا ضروري للبث المستمر أثناء تغطية ومواكبة الوفود لضمان معايير الجودة والأمان الدبلوماسي.</li>
                      <li>الامتثال متبوع ببروتوكولات التوطيد السيادي الرامية لتأمين العمل.</li>
                    </ul>
                  </div>
                </div>

                {/* Console logs output */}
                <div className="glass-card p-6 rounded-3xl border border-slate-200/65 bg-white shadow-md">
                  <div className="flex justify-between items-center mb-3 flex-row-reverse">
                    <span className="text-sm font-black text-slate-800">سجل النقل البثي الميداني الحاصل</span>
                    <span className="text-[10px] font-mono text-slate-400">TELEMETRY FIELD AUDITS</span>
                  </div>
                  <div className="bg-slate-900 rounded-2xl p-4 font-mono text-xs text-emerald-400 h-40 overflow-y-auto space-y-1 text-left">
                    <p className="text-[10px] text-slate-500">[2026-06-04 07:15:11] SECURE LINK SHIELD READY FOR BROADCAST</p>
                    {streamActive && (
                      <>
                        <p className="text-[10px] text-teal-400">[2026-06-04 07:15:13] STREAM SYSTEM ACTIVE // RESOLUTION: 160x120</p>
                        <p className="text-[10px] text-emerald-400">[2026-06-04 07:15:14] FIRESTORE CLOUD CHANNEL LINK ESTABLISHED: active_streams/active_dispatcher</p>
                        <p className="text-[10px] text-emerald-300">[2026-06-04 07:15:15] BROADCASTED WAVELEVEL DECIBEL METADATA: {micLevelLocal}dB</p>
                      </>
                    )}
                    <p className="text-[10px] text-slate-400">-- نهاية تقارير الحزمة المفتوحة للبث --</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Original Admin Dashboard view components */
          <div className="flex-1 space-y-6">
            
            {/* Mobile Nav Switcher (Shown only on small screens for Admin) */}
            <div className="lg:hidden flex border border-slate-200/50 bg-white/80 backdrop-blur p-1 rounded-2xl shadow-sm text-xs font-bold gap-1 mt-1 justify-between flex-row-reverse mb-2">
              <button 
                onClick={() => {
                  setCurrentView("dashboard");
                  addLog("تم الانتقال إلى لوحة التشغيل 📊", "info");
                }}
                className={`flex-1 py-1.5 rounded-xl text-center transition-all cursor-pointer ${currentView === "dashboard" ? "bg-primary text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => {
                  setCurrentView("protocols");
                  addLog("تم الانتقال إلى مركز المراقبة والتحقق 👑", "info");
                }}
                className={`flex-1 py-1.5 rounded-xl text-center transition-all cursor-pointer ${currentView === "protocols" ? "bg-primary text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
              >
                Protocols
              </button>
              <button 
                onClick={() => {
                  setCurrentView("registry");
                  addLog("تم الانتقال إلى سجل المندوبين 📇", "info");
                }}
                className={`flex-1 py-1.5 rounded-xl text-center transition-all cursor-pointer ${currentView === "registry" ? "bg-primary text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
              >
                Registry
              </button>
              <button 
                onClick={() => {
                  setCurrentView("analytics");
                  addLog("تم الانتقال إلى مختبر التحليلات وتقييم الامتثال 📈", "info");
                }}
                className={`flex-1 py-1.5 rounded-xl text-center transition-all cursor-pointer ${currentView === "analytics" ? "bg-primary text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
              >
                Analytics
              </button>
            </div>

            {currentView === "protocols" && (
              <>
              {/* Header Introduction Banner */}
          <div className="p-8 rounded-2xl glass-card text-right relative overflow-hidden">
            <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute right-0 top-0 w-2 h-full bg-primary rounded-r-2xl"></div>
            
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight">
              مركز تصدير الكود البرمجي المتكامل – النظام السيادي للمراسم
            </h1>
            <p className="text-slate-500 mt-2 text-sm md:text-base">
              إدارة وتصدير الحزم البرمجية، وتكامل الأنظمة الحكومية، وإعدادات النشر على الخوادم الحكومية المصادق عليها بالربط السحابي والتحقق من الهوية السيادية.
            </p>
          </div>

          {/* Active Broadcast Protocol Threat Alarm (Real-time alert toaster) */}
          <AnimatePresence>
            {activeProtocolAlert && (
              <motion.div 
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className="p-5 rounded-2xl bg-rose-50 border-2 border-rose-500/30 text-right shadow-xl shadow-rose-500/10 relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-4 border-r-8 border-r-rose-600"
              >
                <div className="flex items-center gap-3 flex-row-reverse w-full md:w-auto">
                  <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-rose-500/30">
                    <ShieldAlert className="w-6 h-6 animate-bounce" />
                  </div>
                  <div>
                    <span className="inline-block px-2.5 py-0.5 bg-rose-500 text-white rounded-full text-[10px] font-black font-sans mb-1 uppercase tracking-wider">
                      🚨 إنذار بروتوكولي عاجل
                    </span>
                    <h3 className="font-extrabold text-slate-800 text-sm">مخالفة سيادية نشطة من أحد أفراد الفريق الشغال ميدانياً!</h3>
                    <p className="text-xs text-rose-700/90 font-bold mt-1 leading-relaxed">
                      قام <b>{activeProtocolAlert.memberName}</b> ({activeProtocolAlert.role}) بمخالفة في {activeProtocolAlert.location}: {activeProtocolAlert.errorDescription}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
                  <button 
                    onClick={() => handleToggleResolveError(activeProtocolAlert.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all shadow-md shadow-emerald-500/10 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>تأكيد المعالجة والحل</span>
                  </button>
                  <button 
                    onClick={() => setActiveProtocolAlert(null)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0"
                  >
                    تجاهل مؤقت
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Protocol Surveillance Radar Control Center */}
          <div className="glass-card p-6 md:p-8 rounded-3xl shadow-md text-right relative overflow-hidden space-y-6">
            <div className="absolute top-0 left-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            {/* Control Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-row-reverse border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-rose-500/10 text-rose-500 rounded-2xl relative shadow-inner">
                  <ShieldAlert className="w-6 h-6 animate-pulse" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-black text-slate-800">رادار رصد الأخطاء والامتثال الميداني للفريق</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">SOVEREIGN FIELD COMPLIANCE & RADAR ALERTS</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setErrorSoundEnabled(!errorSoundEnabled)}
                  className={`p-2 rounded-xl transition-all border cursor-pointer flex items-center justify-center ${errorSoundEnabled ? 'bg-primary/5 text-primary border-primary/20' : 'bg-slate-50 text-slate-400 border-slate-200'}`}
                  title={errorSoundEnabled ? "إنذار منبه صوتي مفعل" : "المنبه الصوتي صامت"}
                >
                  <Volume2 className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={handleSimulateRandomError}
                  className="px-4 py-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white text-xs font-black rounded-xl transition-all duration-300 shadow-md shadow-rose-500/10 flex items-center gap-1.5 cursor-pointer"
                >
                  <Activity className="w-4 h-4 animate-pulse" />
                  <span>محاكاة خطأ فريق مفاجئ ⚡</span>
                </button>
                <button 
                  onClick={() => setShowAddErrorBlock(!showAddErrorBlock)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all border flex items-center gap-1.5 cursor-pointer ${showAddErrorBlock ? 'bg-slate-200 text-slate-700 border-slate-300' : 'bg-primary/5 text-primary border-primary/10 hover:bg-primary/10'}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>إبلاغ يدوي عن خطأ ＋</span>
                </button>
              </div>
            </div>

            {/* Interactive Field Geolocation Map Card */}
            <div className="border border-slate-150 rounded-2xl bg-slate-50/40 p-4 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 flex-row-reverse border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2 flex-row-reverse">
                  <div className="p-1.5 bg-rose-50 text-rose-500 rounded-lg">
                    <Map className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800">خريطة الرصد الجغرافي والانتشار الميداني للمهام الوطنية المراسمية 🗺️</h4>
                </div>
                <p className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase">Sovereign Field Intel Map</p>
              </div>

              {/* Focus Toolbar */}
              <div className="flex flex-wrap gap-1.5 justify-end items-center">
                <span className="text-[10px] font-bold text-slate-400 self-center ml-2 border-l border-slate-200 pl-2">توجيه بؤري سريع للرصد:</span>
                {allStreams.filter(s => s.lat !== undefined && s.lng !== undefined).map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      if (s.lat && s.lng) {
                        (window as any).focusTacticalMap?.(s.lat, s.lng);
                        addLog(`تم تصويب رادار الرصد بالساتل بؤرياً على إحداثيات العضو: [${s.memberName}]`, "info");
                      }
                    }}
                    className={`px-2.5 py-1 text-[9.5px] font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${s.isActive ? 'bg-gradient-to-r from-rose-550 to-amber-500 text-white border-rose-550/20 hover:shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${s.isActive ? 'bg-white animate-pulse' : 'bg-slate-400'}`}></span>
                    <span>{s.memberName}</span>
                  </button>
                ))}
              </div>

              <TacticalMap allStreams={allStreams} />
            </div>

            {/* Teammate Compliance grid scores with Active live stream indicators */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {teamMembers.map(m => {
                const activeStream = allStreams.find(s => s.id === m.id || s.memberName === m.name);
                const isStreaming = activeStream && activeStream.isActive;
                
                return (
                  <div 
                    key={m.id} 
                    onClick={() => {
                      if (userRole !== "admin") {
                        addLog("تنبيه أمني: هويتك لا تمنحك صلاحية التدقيق والتنصت على البث الميداني السيادي. هذه الميزة للمسؤول فقط.", "error");
                        return;
                      }
                      if (activeStream) {
                        setActiveSelectStream(activeStream);
                        addLog(`تم فتح دفق المراقبة الحية للعضو [${m.name}] بنجاح. المايك والكاميرا قيد الرصد المباشر.`, "success");
                      } else {
                        addLog(`عضو الفريق [${m.name}] غير مرتبط ببث ميداني نشط حالياً.`, "warning");
                      }
                    }}
                    className={`p-4 rounded-2xl border flex flex-col justify-between hover:shadow-md transition-all text-right cursor-pointer relative overflow-hidden group ${isStreaming ? 'border-emerald-500 bg-emerald-50/20 shadow-lg shadow-emerald-500/5' : 'bg-slate-50/60 border-slate-100 hover:bg-slate-50'}`}
                  >
                    {isStreaming && (
                      <span className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                        <span className="text-[8px] font-black text-emerald-600 font-mono tracking-wider uppercase">Live / بث</span>
                      </span>
                    )}

                    <div className="flex items-center justify-between flex-row-reverse mb-2 pt-1">
                      <span className="w-7 h-7 rounded-full bg-primary/5 text-primary flex items-center justify-center font-bold text-[10px] uppercase">
                        {m.name.slice(0, 2)}
                      </span>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${m.complianceRate >= 98 ? 'bg-emerald-100 text-emerald-800' : m.complianceRate >= 94 ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'}`}>
                        {m.complianceRate}% جودة الامتثال
                      </span>
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800 text-xs truncate flex items-center gap-1 justify-end">
                        {isStreaming && <Smartphone className="w-3.5 h-3.5 text-emerald-500 inline" />}
                        <span>{m.name}</span>
                      </p>
                      <div className="flex items-center justify-between mt-1 flex-row-reverse gap-2">
                        <p className="text-[10px] text-slate-400 truncate max-w-[55%]">{m.role}</p>
                        
                        {/* Signal Strength Badge */}
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8px] font-black border transition-all ${
                          isStreaming ? (
                            (activeStream?.signalStrength ?? 75) >= 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                            (activeStream?.signalStrength ?? 75) >= 50 ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            (activeStream?.signalStrength ?? 75) >= 30 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-rose-50 text-rose-700 border-rose-200 shadow-sm'
                          ) : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isStreaming ? (
                              (activeStream?.signalStrength ?? 75) >= 80 ? 'bg-emerald-500 animate-pulse' : 
                              (activeStream?.signalStrength ?? 75) >= 50 ? 'bg-blue-600 animate-pulse' :
                              (activeStream?.signalStrength ?? 75) >= 30 ? 'bg-amber-500 animate-pulse' :
                              'bg-rose-500 animate-pulse'
                            ) : 'bg-slate-400'
                          }`}></span>
                          <span>{isStreaming ? `${activeStream?.signalStrength ?? 75}%` : 'أوفلاين'}</span>
                        </span>
                      </div>
                    </div>
                    
                    {/* compliance bar */}
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-3">
                      <div 
                        className={`h-full transition-all duration-500 ${m.complianceRate >= 98 ? 'bg-emerald-500' : m.complianceRate >= 94 ? 'bg-primary' : 'bg-rose-500'}`}
                        style={{ width: `${m.complianceRate}%` }}
                      ></div>
                    </div>

                    <div className="mt-2 text-left opacity-0 group-hover:opacity-100 transition-all">
                      <span className="text-[8.5px] font-bold text-primary hover:underline">انقر للتدقيق البصري ←</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sovereign CCTV Direct Surveillance Drawer & Modal */}
            <AnimatePresence>
              {activeSelectStream && userRole === "admin" && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
                >
                  <motion.div 
                    initial={{ scale: 0.95, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 20 }}
                    className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-emerald-500/10 text-right flex flex-col z-[100]"
                  >
                    {/* CCTV Header */}
                    <div className="p-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between flex-row-reverse">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <h3 className="font-black text-white text-base">غرفة المراقبة البصرية والتدقيق السيادي 🔒</h3>
                      </div>
                      
                      {/* Navigation Controls to hop between active members seamlessly */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const activeMembersWithStreams = allStreams.filter(s => s.isActive);
                            if (activeMembersWithStreams.length <= 1) return;
                            const currIndex = activeMembersWithStreams.findIndex(s => s.id === activeSelectStream.id);
                            const prevIndex = (currIndex - 1 + activeMembersWithStreams.length) % activeMembersWithStreams.length;
                            setActiveSelectStream(activeMembersWithStreams[prevIndex]);
                            addLog(`تم الانتقال لبث كاميرا العضو [${activeMembersWithStreams[prevIndex].memberName}]...`, "info");
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
                          title="العضو السابق"
                        >
                          <span>⇆ السابق</span>
                        </button>
                        <button
                          onClick={() => {
                            const activeMembersWithStreams = allStreams.filter(s => s.isActive);
                            if (activeMembersWithStreams.length <= 1) return;
                            const currIndex = activeMembersWithStreams.findIndex(s => s.id === activeSelectStream.id);
                            const nextIndex = (currIndex + 1) % activeMembersWithStreams.length;
                            setActiveSelectStream(activeMembersWithStreams[nextIndex]);
                            addLog(`تم الانتقال لبث كاميرا العضو [${activeMembersWithStreams[nextIndex].memberName}]...`, "info");
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
                          title="العضو التالي"
                        >
                          <span>التالي ⇆</span>
                        </button>
                        <button 
                          onClick={() => {
                            setActiveSelectStream(null);
                            addLog("تم إغلاق شاشة المراقبة والتدقيق البصري.", "info");
                          }}
                          className="p-1 px-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-550 hover:text-white rounded-lg text-[10px] font-black transition-all cursor-pointer"
                        >
                          إغلاق الشاشة ✕
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3">
                      {/* Stream Screen View */}
                      <div className="col-span-1 md:col-span-2 p-5 bg-slate-950 flex flex-col justify-between gap-4 border-l border-slate-900">
                        {/* Surveillance screen frame */}
                        <div className="aspect-video w-full rounded-2xl bg-black relative border border-slate-850 overflow-hidden flex items-center justify-center">
                          {/* Live overlay tag */}
                          <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-rose-600/90 text-white font-mono text-[8px] font-black tracking-wider flex items-center gap-1 shadow-md z-10 uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                            <span>CAM_{activeSelectStream.id.toUpperCase()}_LIVE</span>
                          </div>
                          
                          {/* Clock indicator */}
                          <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/60 font-mono text-[8px] text-emerald-400 z-10">
                            UTC {new Date().toISOString().slice(11, 19)}
                          </div>

                          {/* Render Stream Frame */}
                          {activeSelectStream.base64Frame ? (
                            <div className="w-full h-full relative">
                              <img 
                                src={activeSelectStream.base64Frame} 
                                alt="Live Cam Feed" 
                                className="w-full h-full object-cover scale-x-[-1]"
                              />
                              <div className="absolute inset-0 bg-transparent pointer-events-none border-b border-white/5 animate-pulse"></div>
                            </div>
                          ) : (
                            /* Simulated Tactical Scan Map as requested for offline/fallback aesthetics */
                            <div className="w-full h-full bg-slate-950 relative flex flex-col items-center justify-center overflow-hidden">
                              <div className="absolute inset-0 opacity-25 pointer-events-none">
                                <div className="w-full h-[1px] bg-emerald-500 absolute top-0 animate-bounce"></div>
                                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500/5 via-transparent to-transparent"></div>
                              </div>
                              
                              <div className="w-24 h-24 rounded-full border border-emerald-500/20 flex items-center justify-center relative animate-pulse">
                                <div className="w-16 h-16 rounded-full border border-dashed border-emerald-500/20"></div>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow shadow-emerald-500"></div>
                                <div className="absolute inset-0 border-t-2 border-emerald-500/10 rounded-full animate-spin"></div>
                              </div>

                              <span className="text-[10px] text-emerald-500 font-mono mt-3 uppercase tracking-widest animate-pulse">
                                SEC_SIGNAL_TUNNEL_ESTABLISHED
                              </span>
                              <span className="text-[9px] text-slate-500 mt-1">
                                دفق الكاميرا الميدانية مؤمن بالتشفير العسكري
                              </span>
                            </div>
                          )}

                          {/* Tactical metadata layout overlay */}
                          <div className="absolute bottom-3 right-3 text-right font-mono text-[8.5px] text-emerald-500/80 bg-black/75 px-2.5 py-1 rounded-lg space-y-0.5 pointer-events-none leading-none border border-slate-850">
                            <p>FPS: {activeSelectStream.base64Frame ? '15' : '24'} // CODES: AES_256</p>
                            <p>BAT: 94% // LATENCY: 22ms</p>
                            <p>DEV: {activeSelectStream.deviceType === 'mobile' ? 'Mobile Phone' : 'Cabinet Desktop'}</p>
                          </div>
                        </div>

                        {/* Interactive Decibel Spectrum Graph */}
                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5">
                          <div className="flex justify-between items-center flex-row-reverse text-[10px] font-bold text-slate-400">
                            <span>مؤشر الترددات والتقاط الصوت الميداني السيادي 🎤</span>
                            <span className="font-mono text-emerald-400">{activeSelectStream.micLevel} ديسيبل</span>
                          </div>
                          
                          {/* Animated Bouncing equalizer nodes */}
                          <div className="flex gap-1 items-end h-8 justify-between px-1 border-t border-slate-800 pt-1.5 w-full">
                            {Array.from({ length: 24 }).map((_, i) => {
                              const scalar = Math.sin(i * 1.5 + 4) * 0.7 + 1.2;
                              const heightPercentage = activeSelectStream.micLevel > 0 
                                ? Math.min(100, Math.max(10, Math.round(activeSelectStream.micLevel * scalar)))
                                : Math.max(10, Math.round(Math.random() * 20));
                              
                              return (
                                <div
                                  key={i}
                                  className={`rounded-full w-1 transition-all duration-100 ${
                                    heightPercentage > 75 
                                      ? "bg-rose-500" 
                                      : heightPercentage > 45 
                                      ? "bg-amber-500" 
                                      : "bg-emerald-500"
                                  }`}
                                  style={{ height: `${heightPercentage}%` }}
                                ></div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Member Info and Dispatch controls */}
                      <div className="p-5 flex flex-col justify-between gap-5 bg-slate-900 text-slate-300">
                        <div className="space-y-4">
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-black border border-emerald-500/10">
                              عضو نشط بالرصد 📡
                            </span>
                            <h4 className="text-base font-black text-white mt-1.5">{activeSelectStream.memberName}</h4>
                            <p className="text-xs text-slate-400 font-bold">{activeSelectStream.role}</p>
                          </div>

                          <div className="border-t border-slate-800 pt-3 space-y-2">
                            <div className="flex justify-between flex-row-reverse items-center text-[10px]">
                              <span className="text-slate-450">حالة الاتصال</span>
                              <span className="text-emerald-400 font-bold">متصل دائم</span>
                            </div>
                            <div className="flex justify-between flex-row-reverse items-center text-[10px]">
                              <span className="text-slate-450">الموقع الميداني</span>
                              <span className="text-white font-mono">{activeSelectStream.memberName === 'سلوى القحطاني' ? 'جدة DC-02' : 'الرياض DC-01'}</span>
                            </div>
                            <div className="flex justify-between flex-row-reverse items-center text-[10px]">
                              <span className="text-slate-450">الميكروفون</span>
                              <span className="text-teal-400 font-bold">مفتوح وينقل باستمرار</span>
                            </div>
                          </div>

                          {/* Quick Admin Intervention actions */}
                          <div className="border-t border-slate-800 pt-3 space-y-2">
                            <p className="text-[10px] text-slate-550 font-bold">التدخل والتدقيق السريع</p>
                            
                            <button
                              onClick={() => {
                                addLog(`تم إرسال نداء فوري للاستدعاء عبر مكبر الصوت الميداني لـ [${activeSelectStream.memberName}]...`, "warning");
                              }}
                              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 px-3 shadow"
                            >
                              <span>توجيه تحذير فوري بالصوت ⚡</span>
                            </button>

                            <button
                              onClick={() => {
                                addLog(`تم التقاط لقطة شاشة مرجعية للتدقيق البروتوكولي للعضو [${activeSelectStream.memberName}] وحفظها بسجل الأمان.`, "success");
                              }}
                              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 px-3 border border-slate-700"
                            >
                              <span>التقاط صورة للتدقيق الميداني 📸</span>
                            </button>
                          </div>
                        </div>

                        <div className="text-[9px] text-slate-500 leading-relaxed bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                          نظام رادار البث معزز بالهوية السيادية ومشفوع للتدمير التلقائي للبيانات المؤقتة لضمان أمان عمل وزارة الخارجية والبعثات الدبلوماسية.
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Manual Reporting Block Panel */}
            <AnimatePresence>
              {showAddErrorBlock && (
                <motion.form 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!errFormName || !errFormDesc || !errFormRole) {
                      addLog("يرجى ملء كافة حقول تقرير المخالفة البروتوكولية قبل الاعتماد.", "warning");
                      return;
                    }
                    handleReportProtocolError({
                      memberName: errFormName,
                      role: errFormRole,
                      errorType: errFormType,
                      errorDescription: errFormDesc,
                      location: errFormLoc
                    });
                    // Reset fields & close
                    setErrFormName("");
                    setErrFormRole("");
                    setErrFormDesc("");
                    setShowAddErrorBlock(false);
                  }}
                  className="p-5 bg-slate-50 rounded-2xl border border-slate-200/50 space-y-4 text-right overflow-hidden"
                >
                  <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-2 justify-end">
                    <span>تسجيل مخالفة بروتوكولية لأحد أعضاء الفريق</span>
                    <Plus className="w-4 h-4 text-primary" />
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">اسم المخالف أو الرمز الميداني</label>
                      <input 
                        type="text"
                        required
                        placeholder="مثال: عبدالرحمن السديري"
                        value={errFormName}
                        onChange={(e) => setErrFormName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 text-right"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">الدور أو الوظيفة المراسمية</label>
                      <input 
                        type="text"
                        required
                        placeholder="مثال: منسق كبار الشخصيات"
                        value={errFormRole}
                        onChange={(e) => setErrFormRole(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 text-right"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">موقع رصد المخالفة</label>
                      <select 
                        value={errFormLoc}
                        onChange={(e) => setErrFormLoc(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 text-right"
                      >
                        <option value="الرياض">الرياض (DC-01)</option>
                        <option value="جدة">جدة (DC-02)</option>
                        <option value="الدمام">الدمام (DC-03)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="col-span-1 md:col-span-2 space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">الوصف التفصيلي للخطأ البروتوكولي</label>
                      <input 
                        type="text"
                        required
                        placeholder="مثال: الوقوف الخاطئ بمسار السفير في حرس الاستقبال الملكي."
                        value={errFormDesc}
                        onChange={(e) => setErrFormDesc(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 text-right"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">مستوى خطورة المخالفة</label>
                      <div className="flex gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
                        {(["minor", "warning", "critical"] as const).map(type => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setErrFormType(type)}
                            className={`flex-1 py-1 text-[9px] font-bold rounded-lg transition-all cursor-pointer ${errFormType === type ? 'bg-rose-500 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                          >
                            {type === 'critical' ? 'حرجة' : type === 'warning' ? 'خطرة' : 'طفيفة'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/40">
                    <button 
                      type="submit"
                      className="px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-black rounded-xl transition-all shadow-md shadow-rose-500/10 cursor-pointer"
                    >
                      تسجيل واعتماد التنبيه في الرادار ⚠️
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowAddErrorBlock(false)}
                      className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* List of Teammate Errors Feed */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {protocolErrors.length === 0 ? (
                <div className="py-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-100 leading-relaxed">
                  <p className="font-bold text-sm">لا يوجد أي أخطاء بروتوكولية مرصودة حالياً للفريق الميداني.</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">ALL TEAM MEMBERS IN HIGH DIPLOMATIC COMPLIANCE</p>
                </div>
              ) : (
                protocolErrors.map((error) => (
                  <div 
                    key={error.id}
                    className={`p-4 rounded-2xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-3 transition-all ${error.resolved ? 'bg-emerald-50/20 border-emerald-100/50 opacity-80' : 'bg-white border-slate-150 shadow-sm'}`}
                  >
                    <div className="flex items-center gap-3 self-stretch md:self-auto justify-between flex-row">
                      <span className="text-[10px] font-mono text-slate-400 font-black shrink-0">{error.timestamp}</span>
                      <button 
                        onClick={() => handleToggleResolveError(error.id)}
                        className={`text-[10px] font-black py-1.5 px-3 rounded-lg border transition-all cursor-pointer flex items-center gap-1 shrink-0 ${error.resolved ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
                      >
                        {error.resolved ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>محلولة</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>تأكيد المعالجة</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-start gap-3 flex-row-reverse text-right flex-1 select-none">
                      <span className={`w-3.5 h-3.5 rounded-full shrink-0 mt-1 shadow-sm ${error.errorType === 'critical' ? 'bg-rose-500 shadow-rose-200 animate-pulse' : error.errorType === 'warning' ? 'bg-amber-500 shadow-amber-200' : 'bg-indigo-500 shadow-indigo-200'}`} />
                      <div>
                        <div className="flex items-center gap-2 flex-row-reverse flex-wrap">
                          <span className="font-extrabold text-slate-800 text-xs">{error.memberName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({error.role})</span>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${error.errorType === 'critical' ? 'bg-rose-100 text-rose-800' : error.errorType === 'warning' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                            {error.errorType === 'critical' ? 'حرجة' : error.errorType === 'warning' ? 'خطرة' : 'طفيفة'}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.2 rounded">{error.location}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 font-bold leading-relaxed">{error.errorDescription}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left/Middle 8 columns containing packages & code */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              
              {/* Card index: Complete System Package */}
              <div className="glass-card p-6 md:p-8 rounded-2xl shadow-sm relative text-right">
                <div className="flex items-center justify-between mb-6 flex-row-reverse pb-4 border-b border-slate-200/50">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg md:text-xl font-extrabold text-slate-800">حزمة النظام المتكاملة (Complete System Package)</h3>
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <Layers className="w-5 h-5" />
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-slate-100 text-slate-500 py-1 px-2.5 rounded-full">Sovereign Zip</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Card 1: Frontend Assets */}
                  <div className="border border-slate-200/60 p-4 rounded-xl bg-white/40 backdrop-blur-md flex flex-col justify-between items-center text-center hover:shadow-md transition-all">
                    <div className="p-2 bg-indigo-50 rounded-full text-indigo-600 mb-2">
                      <Code className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">Frontend Assets</h4>
                    <p className="text-[10px] text-slate-400 mt-1 mb-4 h-10 overflow-hidden leading-relaxed">
                      HTML, Tailwind CSS, JS compile packages optimized for governmental protocols.
                    </p>
                    <a 
                      href="/api/download/html" 
                      onClick={() => addLog("تم بدء تحميل ملف واجهة العرض [layout.html]...", "info")}
                      className="w-full py-2 bg-primary/10 hover:bg-primary hover:text-white text-primary rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      تحميل
                    </a>
                  </div>

                  {/* Card 2: Backend Integration */}
                  <div className="border border-slate-200/60 p-4 rounded-xl bg-white/40 backdrop-blur-md flex flex-col justify-between items-center text-center hover:shadow-md transition-all">
                    <div className="p-2 bg-blue-50 rounded-full text-primary mb-2">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">Backend Integration</h4>
                    <p className="text-[10px] text-slate-400 mt-1 mb-4 h-10 overflow-hidden leading-relaxed">
                      API schema definition, governmental payload maps and micro-integrations.
                    </p>
                    <a 
                      href="/api/download/tailwind" 
                      onClick={() => addLog("تم بدء تحميل إعدادات النظم [tailwind.config.js]...", "info")}
                      className="w-full py-2 bg-primary/10 hover:bg-primary hover:text-white text-primary rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      تحميل
                    </a>
                  </div>

                  {/* Card 3: Database Architecture */}
                  <div className="border border-slate-200/60 p-4 rounded-xl bg-white/40 backdrop-blur-md flex flex-col justify-between items-center text-center hover:shadow-md transition-all">
                    <div className="p-2 bg-emerald-50 rounded-full text-emerald-600 mb-2">
                      <Database className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">Database Architecture</h4>
                    <p className="text-[10px] text-slate-400 mt-1 mb-4 h-10 overflow-hidden leading-relaxed">
                      Optimized Schema, connection models and index structures (Oracle/MongoDB).
                    </p>
                    <a 
                      href="/api/download/mongodb" 
                      onClick={() => addLog("تم بدء تحميل ملف قاعدة البيانات [mongodb.js]...", "info")}
                      className="w-full py-2 bg-primary/10 hover:bg-primary hover:text-white text-primary rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      تحميل
                    </a>
                  </div>
                </div>
              </div>

              {/* Card index: MongoDB Integration */}
              <div className="glass-card p-6 md:p-8 rounded-2xl shadow-sm relative text-right border-r-4 border-r-emerald-500">
                <div className="flex items-center justify-between mb-6 flex-row-reverse">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg md:text-xl font-extrabold text-slate-800">تكامل قاعدة البيانات (Database Integration)</h3>
                    <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-600">
                      <Database className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-bold font-mono">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                    <span>{user ? "مؤمن سحابياً (Secure DB Cloud)" : "متصل محلياً (Connected Local)"}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left panel inside integration: Utilities */}
                  <div className="border border-slate-200/60 p-5 rounded-xl bg-white/50 backdrop-blur-sm flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm flex items-center justify-end gap-2 mb-2">
                        <span>أدوات النظام والتحكم</span>
                        <Settings className="w-4 h-4 text-slate-500" />
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed mb-4">
                        أدوات سريعة لإدارة مصفوفات البيانات السيادية، وفحص الاتصال والتوافق مع السحابة المركزية الحكومية.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={handleTestConnection}
                          disabled={isTestingConn}
                          className="py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-55 font-mono"
                        >
                          {isTestingConn ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                          <span>Test Conn</span>
                        </button>
                        <button 
                          onClick={handleSyncCollections}
                          disabled={isSyncing}
                          className="py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-55 font-mono"
                        >
                          {isSyncing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                          <span>Sync Data</span>
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => {
                          if (user) {
                            addLog("تم تصدير نسخة العتاد الممتدة من قاعدة البيانات بنجاح.", "success");
                          } else {
                            addLog("المزامنة السحابية غير مفعّلة حالياً، تم تحميل النسخة المحلية للاحتياط.", "warning");
                          }
                        }}
                        className="w-full py-2.5 text-center block border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Download Cluster Config
                      </button>
                    </div>
                  </div>

                  {/* Right panel inside integration: Data Export Card */}
                  <div className="border border-slate-200/60 p-5 rounded-xl bg-white/50 backdrop-blur-sm flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="font-bold text-primary text-sm flex items-center justify-end gap-2 mb-2">
                        <span>تصدير البيانات (Data Export)</span>
                        <FileText className="w-4 h-4" />
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        تصدير مجموعات المخططات السيادية والبروتوكولية بتنسيق ملف JSON معتمد لبيانات الهياكل والقادة والمزامنة.
                      </p>
                    </div>

                    <div>
                      {/* Interactive simulated Leader preview */}
                      <div className="bg-slate-100/80 rounded-lg p-2.5 text-[10px] text-slate-500 font-mono mb-3 text-left overflow-x-auto max-h-16 border border-slate-200/50">
                        {user ? `{ "db": "firestore-cluster", "verified_user": "${user.email}", "status": "synced" }` : `{ "db": "local-fallback", "records": 1482, "status": "offline-sandbox" }`}
                      </div>

                      <a 
                        href="/api/download/mongodb"
                        onClick={() => {
                          addLog("تم تصدير ملف المخطط السيادي بنجاح.", "success");
                        }}
                        className="w-full py-2.5 bg-primary hover:bg-opacity-90 text-white rounded-xl text-xs font-extrabold transition-all text-center flex items-center justify-center gap-1.5 shadow-md shadow-primary/10"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>JSON (Download JSON)</span>
                      </a>
                    </div>
                  </div>

                </div>
              </div>

              {/* Code Preview & Live Coding Generator Module with Gemini */}
              <div className="glass-card p-6 md:p-8 rounded-2xl shadow-sm text-right relative space-y-6">
                
                {/* File selectors */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 flex-row-reverse">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg md:text-xl font-extrabold text-slate-800">معاينة الكود (Code Preview)</h3>
                    <div className="p-2 bg-primary/15 rounded-lg text-primary">
                      <Code className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-hidden self-stretch sm:self-auto">
                    <button 
                      onClick={() => setActiveTab("html")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'html' ? 'bg-white text-primary shadow-sm' : 'text-slate-600 hover:bg-white/50'}`}
                    >
                      layout.html
                    </button>
                    <button 
                      onClick={() => setActiveTab("tailwind")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'tailwind' ? 'bg-white text-primary shadow-sm' : 'text-slate-600 hover:bg-white/50'}`}
                    >
                      tailwind.config.js
                    </button>
                    <button 
                      onClick={() => setActiveTab("mongodb")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'mongodb' ? 'bg-white text-primary shadow-sm' : 'text-slate-600 hover:bg-white/50'}`}
                    >
                      mongodb.js
                    </button>
                  </div>
                </div>

                {/* Gemini Dynamic generator workspace input */}
                <form onSubmit={handleGenerateAI} className="p-4 bg-primary/5 rounded-xl border border-primary/15 text-right space-y-3">
                  <div className="flex items-center justify-between flex-row-reverse mb-1">
                    <div className="flex items-center gap-2 text-primary font-extrabold text-xs">
                      <Sparkles className="w-4 h-4 animate-pulse text-amber-500 fill-amber-500" />
                      <span>Sovereign AI Generation Workspace (Gemini API)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">الملف النشط: <span className="font-mono text-primary">{activeTab === 'mongodb' ? 'mongodb.js' : activeTab === 'tailwind' ? 'tailwind.config.js' : 'layout.html'}</span></span>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    اكتب المتطلبات لبروتوكول حزتمك البرمجية (مثل: مخطط لبيانات دعوات الاستقبال، ألوان وملامح مراسمية فاخرة) ليقوم الذكاء الاصطناعي بصياغتها وحفظها بشكل آمن سحابياً. أو استخدم ميزة الإملاء الصوتي المباشرة من الميكروفون.
                  </p>

                  {isListening && (
                    <div className="flex items-center gap-2 justify-end text-xs text-rose-500 animate-pulse bg-rose-50/50 p-2 rounded-lg border border-rose-100">
                      <span>جاري الاستماع الآن، تحدث باللغة العربية...</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"></span>
                    </div>
                  )}

                  {recognitionError && (
                    <div className="flex items-center gap-2 justify-end text-[11px] text-amber-600 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                      <span>{recognitionError}</span>
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    </div>
                  )}

                  {!speechSupported && (
                    <div className="flex items-center gap-2 justify-end text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <span>التعرف على الصوت من الميكروفون يدعمه بشكل أمثل متصفح Chrome.</span>
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    </div>
                  )}

                  <div className="flex gap-2 items-center">
                    <button
                      type="submit"
                      disabled={isGenerating || !aiPrompt.trim()}
                      className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>جاري التوليد...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>توليد كود</span>
                        </>
                      )}
                    </button>

                    <div className="relative flex-1">
                      <input 
                        type="text"
                        dir="rtl"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="مثال: إضافة حقل لرمز الباركود البيومتري لمخطط القادة..."
                        className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-right"
                      />

                      {/* Web Speech API Microphone overlay control */}
                      {speechSupported && (
                        <button
                          type="button"
                          onClick={toggleSpeechRecognition}
                          className={`absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-all duration-300 ${isListening ? 'bg-rose-500 text-white shadow-md shadow-rose-200' : 'text-slate-400 hover:text-primary hover:bg-slate-100'} cursor-pointer flex items-center justify-center`}
                          title={isListening ? "إيقاف الإملاء الصوتي" : "بدء الإملاء الصوتي من الميكروفون"}
                        >
                          {isListening ? (
                            <Mic className="w-4 h-4" />
                          ) : (
                            <Mic className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </form>

                {/* Rich code preview panel */}
                <div className="relative group">
                  <div className="absolute left-3 top-3 flex items-center gap-1.5 z-10">
                    <button 
                      onClick={handleCopyCode}
                      className="p-2 bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer"
                      title="نسخ الكود"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={handleResetState}
                      className="p-2 bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer"
                      title="استعادة القالب الافتراضي"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="rounded-xl overflow-hidden shadow-inner border border-slate-800">
                    <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex justify-between items-center text-slate-400 font-mono text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                        <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                        <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                      </div>
                      <span>{activeTab === 'mongodb' ? 'mongodb.js' : activeTab === 'tailwind' ? 'tailwind.config.js' : 'layout.html'}</span>
                    </div>

                    <pre className="code-block p-4 overflow-x-auto text-[12px] leading-relaxed text-left max-h-[350px] overflow-y-auto block min-h-[160px] font-mono">
                      <code>{codes[activeTab] || "// جاري سحب كود المخطط والمزامنة..."}</code>
                    </pre>
                  </div>
                </div>

              </div>

            </div>

            {/* Left Column side controls - Deployment checklist & active locations */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              
              {/* Dynamic checklist panel */}
              <div className="glass-card p-6 md:p-8 rounded-2xl shadow-sm text-right relative">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-row-reverse mb-6">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg md:text-xl font-extrabold text-slate-800">قائمة التحقق للنشر</h3>
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                  </div>
                  <span className="text-[10px] font-mono tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded">Ready</span>
                </div>

                <div className="space-y-4">
                  {checklist.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => handleToggleChecklist(item.id)}
                      className={`flex items-start justify-between gap-4 p-3 rounded-xl border transition-all cursor-pointer ${item.checked ? 'bg-emerald-50/40 border-emerald-100 hover:bg-emerald-50' : 'bg-white/40 border-slate-200/60 hover:bg-slate-50'}`}
                    >
                      <input 
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => {}} // Controlled via onClick on div wrapper
                        className="w-4 h-4 rounded text-primary focus:ring-primary-container border-slate-300 mt-0.5 pointer-events-none"
                      />
                      <div className="text-right flex-1 select-none">
                        <h4 className="font-bold text-slate-700 text-sm">{item.label}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={handleTriggerDeploy}
                  disabled={isDeploying}
                  className="w-full mt-6 py-3.5 bg-primary hover:bg-blue-700 text-white rounded-xl text-sm font-extrabold transition-all cursor-pointer shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:shadow-none"
                >
                  {isDeploying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري إتمام عملية النشر السيادي...</span>
                    </>
                  ) : (
                    <span>بدء عملية النشر الفعلي</span>
                  )}
                </button>
              </div>

              {/* Server Status Module and Picker */}
              <div className="glass-card p-6 md:p-8 rounded-2xl shadow-sm text-right relative border-t-4 border-t-primary">
                <div className="flex items-center justify-between mb-4 flex-row-reverse pb-2 border-b border-slate-100">
                  <h4 className="text-xs uppercase tracking-widest font-mono font-black text-primary">TARGET SERVER STATUS</h4>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse"></span>
                    <span className="text-[10px] text-slate-500 font-bold font-mono">LIVE CLUSTER</span>
                  </div>
                </div>

                {/* Server Location picker pills */}
                <div className="grid grid-cols-3 gap-1 mb-4 bg-slate-100 p-1 rounded-xl">
                  {["Riyadh", "Jeddah", "Dammam"].map((loc, idx) => (
                    <button
                      key={loc}
                      onClick={() => handleChangeServer(idx)}
                      disabled={isServerChanging}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${serverStatus.activeServerIndex === idx ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs flex-row-reverse">
                    <span className="text-slate-400 font-bold">موقع الخادم النشط</span>
                    <span className="font-extrabold text-slate-700 font-mono">{serverStatus.location}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs flex-row-reverse">
                    <span className="text-slate-400 font-bold">معدل الاستجابة والتشغيل</span>
                    <span className="font-black text-primary font-mono">{serverStatus.uptime}</span>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-3 relative">
                    <div 
                      className="bg-primary h-full transition-all duration-500 shadow-[0_0_12px_rgba(37,99,235,0.6)]" 
                      style={{ width: serverStatus.activeServerIndex === 1 ? '99.95%' : serverStatus.activeServerIndex === 2 ? '99.98%' : '99.99%' }}
                    ></div>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed text-right pt-2 border-t border-slate-100">
                    بوابة آمنة ومحمية ببروتوكول حماية العتاد العسكري الفائق. كل عمليات النشر من هذا المركز تخضع للتدقيق التلقائي التام للمراسم.
                  </p>
                </div>
              </div>

              {/* Logs / Console terminal for dynamic changes audit */}
              <div className="glass-card p-5 rounded-2xl shadow-sm text-right space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-row-reverse">
                  <span className="font-extrabold text-xs text-slate-700">سجل الأحداث والتدقيق</span>
                  <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded">Console Log</span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 flex flex-col gap-2">
                  <AnimatePresence initial={false}>
                    {logs.map((log) => (
                      <motion.div 
                        key={log.id} 
                        initial={{ opacity: 0, x: 15, y: -5 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ type: "spring", stiffness: 450, damping: 30 }}
                        className={`p-2 rounded-lg border text-[11px] text-right space-y-0.5 ${getLogBadgeColor(log.type)}`}
                      >
                        <div className="flex justify-between items-center flex-row-reverse text-[9px] opacity-65 font-mono">
                          <span className="font-bold">[{log.type.toUpperCase()}]</span>
                          <span>{log.timestamp}</span>
                        </div>
                        <p className="font-bold text-slate-800 leading-relaxed text-wrap break-all">{log.text}</p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

            </div>

          </div>

              </>
            )}

            {/* Render Dashboard View */}
            {currentView === "dashboard" && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 text-right w-full"
              >
                {/* Dashboard Intro */}
                <div className="p-8 rounded-2xl glass-card text-right relative overflow-hidden">
                  <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute right-0 top-0 w-2 h-full bg-emerald-500 rounded-r-2xl"></div>
                  
                  <h1 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight">
                    منظومة العمليات السيادية والامتثال الميداني 📊
                  </h1>
                  <p className="text-slate-500 mt-2 text-sm md:text-base">
                    مركز الرصد والتحقق الحجمي الموائم لتأمين الوفود الرسمية ومطابقة تحركات وأنشطة الكوادر الميدانية مع الخطط البروتوكولية.
                  </p>
                </div>

                {/* Dashboard Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: Compliance */}
                  <div className="glass-card p-5 rounded-2xl border border-slate-205 bg-white shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start flex-row-reverse mb-4">
                      <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Compliance Rate</span>
                    </div>
                    <div>
                      <h4 className="text-[11px] font-extrabold text-slate-400 mb-0.5">معدل الامتثال العام للفريق</h4>
                      <div className="flex items-baseline justify-between flex-row-reverse">
                        <span className="text-2xl font-black text-slate-800 font-sans">
                          {Math.round(teamMembers.reduce((acc, m) => acc + m.complianceRate, 0) / teamMembers.length)}%
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">نموذجي</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.round(teamMembers.reduce((acc, m) => acc + m.complianceRate, 0) / teamMembers.length)}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Live Channels */}
                  <div className="glass-card p-5 rounded-2xl border border-slate-205 bg-white shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start flex-row-reverse mb-4">
                      <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
                        <Radio className="w-5 h-5 animate-pulse" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Active Streams</span>
                    </div>
                    <div>
                      <h4 className="text-[11px] font-extrabold text-slate-400 mb-0.5">قنوات البث الميداني النشطة</h4>
                      <div className="flex items-baseline justify-between flex-row-reverse">
                        <span className="text-2xl font-black text-slate-800 font-sans">
                          {allStreams.filter(s => s.isActive).length} / {allStreams.length}
                        </span>
                        <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2 py-0.5 rounded-full animate-pulse">مباشر الآن</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                        <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${(allStreams.filter(s => s.isActive).length / allStreams.length) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Unresolved Protocol Errors */}
                  <div className="glass-card p-5 rounded-2xl border border-slate-201 bg-white shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start flex-row-reverse mb-4">
                      <div className="p-2.5 bg-amber-50 text-amber-655 rounded-xl">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Active Alerts</span>
                    </div>
                    <div>
                      <h4 className="text-[11px] font-extrabold text-slate-405 mb-0.5">البلاغات غير المعالجة</h4>
                      <div className="flex items-baseline justify-between flex-row-reverse">
                        <span className="text-2xl font-black text-rose-650 font-sans">
                          {protocolErrors.filter(e => !e.resolved).length}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${protocolErrors.filter(e => !e.resolved).length > 0 ? 'text-amber-650 bg-amber-50 animate-pulse' : 'text-emerald-600 bg-emerald-50'}`}>
                          {protocolErrors.filter(e => !e.resolved).length > 0 ? 'مراقبة هامة' : 'مسار مستقر'}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${(protocolErrors.filter(e => !e.resolved).length / Math.max(1, protocolErrors.length)) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Average Signal strength */}
                  <div className="glass-card p-5 rounded-2xl border border-slate-205 bg-white shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start flex-row-reverse mb-4">
                      <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                        <Wifi className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Network Signal</span>
                    </div>
                    <div>
                      <h4 className="text-[11px] font-extrabold text-slate-400 mb-0.5">متوسط إشارة الربط السيادي</h4>
                      <div className="flex items-baseline justify-between flex-row-reverse">
                        <span className="text-2xl font-black text-slate-800 font-sans">
                          {Math.round(allStreams.reduce((acc, s) => acc + (s.signalStrength ?? 75), 0) / allStreams.length)}%
                        </span>
                        <span className="text-[10px] text-blue-605 font-bold bg-blue-50 px-2 py-0.5 rounded-full">آمن مشفر</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${Math.round(allStreams.reduce((acc, s) => acc + (s.signalStrength ?? 75), 0) / allStreams.length)}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Operating Grids */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-right">
                  {/* Active Streams Audio & Monitors */}
                  <div className="col-span-12 lg:col-span-7 glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white space-y-6">
                    <div className="flex justify-between items-center pb-4 border-b border-slate-100 flex-row-reverse">
                      <div className="flex items-center gap-2.5">
                        <Activity className="w-5 h-5 text-primary" />
                        <h3 className="font-extrabold text-slate-800 text-base">مراقبة الترددات الحية ومؤشرات البث</h3>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">OPERATIONAL AUDIO MONITOR</span>
                    </div>

                    <div className="space-y-4">
                      {allStreams.map(s => (
                        <div key={s.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/40 flex items-center justify-between gap-4 flex-row-reverse">
                          <div className="flex items-center gap-3 flex-row-reverse">
                            <div className="relative">
                              <span className={`absolute top-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${s.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-550 font-black text-sm">
                                {s.memberName.substring(0, 2)}
                              </div>
                            </div>
                            <div className="text-right">
                              <h4 className="font-bold text-slate-800 text-sm">{s.memberName}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">{s.role}</p>
                            </div>
                          </div>

                          {/* Sound wave simulation */}
                          <div className="flex-1 max-w-[40%] flex items-center gap-0.5 justify-end h-8">
                            {s.isActive ? (
                              Array.from({ length: 12 }).map((_, idx) => {
                                const heightMultiplier = [20, 50, 80, 40, 90, 30, 70, 45, 60, 25, 55, 15];
                                const currentLevel = s.micLevel || 20;
                                const heightPercent = Math.min(100, Math.max(10, Math.round((currentLevel / 100) * heightMultiplier[idx % heightMultiplier.length])));
                                return (
                                  <span 
                                    key={idx}
                                    className="w-1 bg-gradient-to-t from-primary to-blue-500 rounded-full transition-all duration-300"
                                    style={{ height: `${heightPercent}%` }}
                                  ></span>
                                );
                              })
                            ) : (
                              <span className="text-[11px] text-slate-400 font-mono">OFFLINE</span>
                            )}
                          </div>

                          <div className="text-left font-mono text-xs font-black">
                            <div className="text-slate-800">{s.isActive ? `${s.micLevel} dB` : "--"}</div>
                            <div className="text-[9px] text-slate-400">{s.isActive ? "نشط حالياً" : "غير متصل"}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => setCurrentView("protocols")}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-705 text-xs font-black rounded-xl transition-all cursor-pointer text-center block"
                    >
                      الانتقال إلى خريطة الرصد والخرائط والأكواد 🗺️
                    </button>
                  </div>

                  {/* Sovereign System Integrity Logs */}
                  <div className="col-span-12 lg:col-span-5 glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center pb-4 border-b border-slate-100 flex-row-reverse mb-6">
                        <div className="flex items-center gap-2.5">
                          <Terminal className="w-5 h-5 text-emerald-600" />
                          <h3 className="font-extrabold text-slate-800 text-base">سجل التدقيق والتكامل السيادي</h3>
                        </div>
                        <span className="text-[10px] font-mono text-slate-405">INTEGRITY CHANNELS</span>
                      </div>

                      <div className="space-y-3 max-h-96 overflow-y-auto pl-1">
                        {logs.slice(0, 10).map((log) => (
                          <div key={log.id} className={`p-3 rounded-xl border text-[11px] text-right space-y-1 ${getLogBadgeColor(log.type)}`}>
                            <div className="flex justify-between items-center flex-row-reverse text-[9px] opacity-70 font-mono">
                              <span className="font-extrabold">[{log.type.toUpperCase()}]</span>
                              <span>{log.timestamp}</span>
                            </div>
                            <p className="font-extrabold text-slate-800 leading-relaxed text-wrap">{log.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-emerald-800 font-bold text-xs leading-relaxed flex items-start gap-2.5 flex-row-reverse">
                        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span>كافة الأنساق مشفرة بتوقيع أمني فائق الأثر بالتوافق التام مع خوادم المراسم. الاتصال ببروتوكول Firestore ممتمل ويعمل بنقاوة رصد كاملة.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Render Registry View */}
            {currentView === "registry" && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 text-right w-full"
              >
                {/* Registry Intro */}
                <div className="p-8 rounded-2xl glass-card text-right relative overflow-hidden">
                  <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute right-0 top-0 w-2 h-full bg-primary rounded-r-2xl"></div>
                  
                  <h1 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight">
                    سجل المندوبين والغرف الدبلوماسية 📇
                  </h1>
                  <p className="text-slate-500 mt-2 text-sm md:text-base">
                    توثيق وإدارة هويات مندوبي المراسم السيادية، وإسناد المسؤوليات وتنشيط البث الميداني والتحقق من التراخيص الأمنية الممنوحة.
                  </p>
                </div>

                {/* Grid for Table and Add Form */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Table Column */}
                  <div className="col-span-12 lg:col-span-8 glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 flex-row-reverse pb-4 border-b border-slate-100">
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-base">كشف الكوادر والمسؤولين الميدانيين المعتمدين</h3>
                        <p className="text-xs text-slate-405 mt-0.5 font-mono">SOVEREIGN OFFICIALS SYSTEM ROSTER</p>
                      </div>
                      <span className="text-[11px] font-black bg-primary/10 text-primary px-3 py-1 rounded-full">{teamMembers.length} مندوبين مسجلين</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-450 font-extrabold">
                            <td className="py-3 px-2">الاسم والبيانات</td>
                            <td className="py-3 px-2">الدور / المسؤولية</td>
                            <td className="py-3 px-2">معدل الامتثال</td>
                            <td className="py-3 px-2">حالة البث</td>
                            <td className="py-3 px-2 text-left">الإجراءات والعمليات لتجربة الفريق الكبرى</td>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {teamMembers.map(m => {
                            const activeStream = allStreams.find(s => s.id === m.id || s.memberName === m.name || s.id === `user_${m.id}`);
                            const isStreaming = activeStream && activeStream.isActive;
                            return (
                              <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                                <td className="py-4 px-2">
                                  <div className="flex items-center gap-2.5 justify-end flex-row-reverse">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 text-primary border border-slate-200 flex items-center justify-center font-black">
                                      {m.name.substring(0, 1)}
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-slate-800">{m.name}</h4>
                                      <span className="text-[10px] text-slate-405 font-mono">ID: {m.id}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-2 text-slate-700 font-bold">{m.role}</td>
                                <td className="py-4 px-2">
                                  <div className="flex items-center gap-2 justify-end">
                                    <span className="font-mono text-slate-800 font-black">{m.complianceRate}%</span>
                                    <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                      <div 
                                        className={`h-full rounded-full ${m.complianceRate >= 95 ? "bg-emerald-500" : m.complianceRate >= 90 ? "bg-blue-500" : "bg-amber-500"}`} 
                                        style={{ width: `${m.complianceRate}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-2">
                                  {isStreaming ? (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-md text-[10.5px] font-black">
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                      <span>بث حي ({activeStream.signalStrength ?? 75}%)</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-500 rounded-md text-[10.5px] font-bold">
                                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                      <span>أوفلاين</span>
                                    </span>
                                  )}
                                </td>
                                <td className="py-4 px-2 text-left">
                                  <div className="flex items-center justify-start gap-1.5">
                                    {isStreaming ? (
                                      <button
                                        onClick={() => {
                                          setAllStreams(prev => prev.map(s => s.id === activeStream.id ? { ...s, isActive: false } : s));
                                          addLog(`[تجربة] تم قطع البث التخيلي من المنصة للمندوب: [${m.name}]`, "warning");
                                        }}
                                        className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-705 text-[10px] font-black rounded-lg transition-all cursor-pointer"
                                      >
                                        إيقاف البث ✕
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => {
                                          const mockStream: ActiveStream = {
                                            id: m.id,
                                            memberName: m.name,
                                            role: m.role,
                                            isActive: true,
                                            micLevel: 45 + Math.floor(Math.random() * 30),
                                            lastSeen: "نشط الآن",
                                            deviceType: "mobile",
                                            lat: 24.7 + Math.random() * 0.1,
                                            lng: 46.7 + Math.random() * 0.1,
                                            signalStrength: 85 + Math.floor(Math.random() * 15)
                                          };
                                          setAllStreams(prev => {
                                            const base = prev.filter(s => s.id !== mockStream.id);
                                            return [mockStream, ...base];
                                          });
                                          addLog(`[تجربة] تم إطلاق بث تلقائي تجسيدي للموقع باسم: [${m.name}]`, "success");
                                        }}
                                        className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-black border border-emerald-200 rounded-lg transition-all cursor-pointer"
                                      >
                                        محاكاة بث مباشر 📱
                                      </button>
                                    )}

                                    <button 
                                      onClick={() => {
                                        setTeamMembers(prev => prev.filter(item => item.id !== m.id));
                                        setAllStreams(prev => prev.filter(s => s.id !== m.id));
                                        addLog(`تم سحب الترخيص وإلغاء عضوية: [${m.name}]`, "error");
                                      }}
                                      className="p-1 text-slate-400 hover:text-rose-500 rounded transition-all cursor-pointer" 
                                      title="حذف"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Add Form Column */}
                  <div className="col-span-12 lg:col-span-4 glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center pb-4 border-b border-slate-100 flex-row-reverse mb-6">
                        <div className="flex items-center gap-2">
                          <Plus className="w-5 h-5 text-primary" />
                          <h3 className="font-extrabold text-slate-800 text-base">تسجيل تصريح لمندوب جديد</h3>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">REGISTER NEW</span>
                      </div>

                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          const target = e.currentTarget;
                          const name = (target.elements.namedItem("name") as HTMLInputElement).value;
                          const role = (target.elements.namedItem("role") as HTMLInputElement).value;
                          const compliance = parseInt((target.elements.namedItem("compliance") as HTMLInputElement).value || "95");
                          const mockId = `tm_${Date.now()}`;
                          
                          setTeamMembers(prev => [
                            ...prev,
                            { id: mockId, name, role, complianceRate: compliance }
                          ]);
                          
                          addLog(`تم إدراج المندوب الجديد [${name}] ودوره [${role}] بمعدل تدريب [${compliance}%]`, "success");
                          target.reset();
                        }}
                        className="space-y-4 text-right"
                      >
                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">اسم المندوب الثنائي / الثلاثي</label>
                          <input 
                            name="name"
                            type="text"
                            required
                            placeholder="مثال: واصل الحارثي"
                            className="w-full text-right px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">المسؤولية / الدور الدبلوماسي</label>
                          <input 
                            name="role"
                            type="text"
                            required
                            placeholder="مثال: قائد ترحيب البوابات الملكية"
                            className="w-full text-right px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">معدل الامتثال التدريبي المبدئي (%)</label>
                          <input 
                            name="compliance"
                            type="number"
                            min="50"
                            max="100"
                            placeholder="95"
                            className="w-full text-right px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white transition-all font-mono"
                          />
                        </div>

                        <button 
                          type="submit"
                          className="w-full mt-4 py-3 bg-primary hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-md shadow-primary/10 text-center"
                        >
                          تأكيد التسجيل وإصدار التصريح 📝
                        </button>
                      </form>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <h4 className="font-bold text-slate-700 text-xs mb-1">تأكيد التشغيل للفريق:</h4>
                      <p className="text-[11.5px] text-slate-400 leading-relaxed">
                        - بمجرد تسجيل أي عضو جديد في سجل الفريق، سيظهر الاسم تلقائياً في بؤر الخريطة، وفي رادار التزويد ومكثفات البث لباقي الزملاء لتصدير نظام حقيقي متكامل للعمل.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Render Analytics View */}
            {currentView === "analytics" && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 text-right w-full"
              >
                {/* Analytics Intro */}
                <div className="p-8 rounded-2xl glass-card text-right relative overflow-hidden">
                  <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute right-0 top-0 w-2 h-full bg-blue-600 rounded-r-2xl"></div>
                  
                  <h1 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight">
                    مختبر التحليلات وتقييم الامتثال 📈
                  </h1>
                  <p className="text-slate-500 mt-2 text-sm md:text-base">
                    أدوات ومقاييس الأداء السيادي لتشخيص الامتثال ورصد منحنيات تحسن استجابة مندوبي المراسم للإنذارات والأخطاء الميدانية.
                  </p>
                </div>

                {/* Rich Analytics Charts Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Analysis Card 1: Compliance Compare Chart */}
                  <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 flex-row-reverse">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-500" />
                        <h4 className="font-extrabold text-slate-800 text-sm">معدل التزام المسؤولين الميدانيين</h4>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">Team Compliance Rates</span>
                    </div>

                    <div className="space-y-4 pt-2">
                      {teamMembers.map(m => (
                        <div key={m.id} className="space-y-1">
                          <div className="flex justify-between items-center flex-row-reverse text-xs">
                            <span className="font-bold text-slate-705">{m.name}</span>
                            <span className="font-bold text-slate-900 font-mono">{m.complianceRate}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden relative">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${m.complianceRate}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className={`h-full rounded-full ${m.complianceRate >= 96 ? 'bg-gradient-to-l from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-gradient-to-l from-primary to-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.3)]'}`}
                            ></motion.div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Analysis Card 2: Signal Latency Chart */}
                  <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 flex-row-reverse">
                      <div className="flex items-center gap-2">
                        <Wifi className="w-4 h-4 text-primary" />
                        <h4 className="font-extrabold text-slate-800 text-sm">مستويات استقرار الشبكة والاتصال</h4>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">Signal Distribution</span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed text-right">موجز قنوات الاتصال النشطة بالخريطة العسكرية للوفود والمطارات والربط المباشر بمركز البث:</p>

                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between flex-row-reverse p-2 bg-emerald-50 text-emerald-850 border-r-4 border-r-emerald-500 rounded text-[11px] font-bold">
                        <span>إشارة ممتازة (Excellent signal strength)</span>
                        <span className="font-mono">{allStreams.filter(s => (s.signalStrength ?? 75) >= 80).length} أعضاء</span>
                      </div>
                      <div className="flex items-center justify-between flex-row-reverse p-2 bg-blue-50 text-blue-850 border-r-4 border-r-blue-500 rounded text-[11px] font-bold">
                        <span>إشارة مستقرة (Stable network linkage)</span>
                        <span className="font-mono">{allStreams.filter(s => (s.signalStrength ?? 75) >= 50 && (s.signalStrength ?? 75) < 80).length} أعضاء</span>
                      </div>
                      <div className="flex items-center justify-between flex-row-reverse p-2 bg-amber-50 text-amber-850 border-r-4 border-r-amber-500 rounded text-[11px] font-bold">
                        <span>قلق بالإشارة (Poor field reception)</span>
                        <span className="font-mono">{allStreams.filter(s => (s.signalStrength ?? 75) < 50).length} أعضاء</span>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Card 3: Traffic and Incidents Distribution */}
                  <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 flex-row-reverse">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-500" />
                        <h4 className="font-extrabold text-slate-800 text-sm font-arabic">تصنيفات الوعي والأخطاء البروتوكولية</h4>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">Errors Breakdown</span>
                    </div>

                    <div className="pt-2 flex flex-col justify-between h-44">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center flex-row-reverse text-xs">
                          <span className="font-extrabold text-slate-600 flex items-center gap-1.5 flex-row-reverse">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                            <span>أخطاء حرجة (Critical)</span>
                          </span>
                          <span className="font-bold font-mono text-slate-800">
                            {protocolErrors.filter(e => e.errorType === "critical").length} بلاغات
                          </span>
                        </div>

                        <div className="flex justify-between items-center flex-row-reverse text-xs">
                          <span className="font-extrabold text-slate-600 flex items-center gap-1.5 flex-row-reverse">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                            <span>تحذيرات (Warning)</span>
                          </span>
                          <span className="font-bold font-mono text-slate-800">
                            {protocolErrors.filter(e => e.errorType === "warning").length} بلاغات
                          </span>
                        </div>

                        <div className="flex justify-between items-center flex-row-reverse text-xs">
                          <span className="font-extrabold text-slate-600 flex items-center gap-1.5 flex-row-reverse">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
                            <span>مخالفات فرعية (Minor)</span>
                          </span>
                          <span className="font-bold font-mono text-slate-800">
                            {protocolErrors.filter(e => e.errorType === "minor").length} بلاغات
                          </span>
                        </div>
                      </div>

                      <div className="text-[10.5px] text-slate-400 text-right leading-relaxed border-t border-slate-100 pt-3">
                        يتم تصنيف وتحليل مستويات المخالفات تلقائياً من خوادم البث المباشر الميداني بالتوافق مع سجلات الامتثال المعتمدة.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Operations Insights Checklist */}
                <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-205 bg-white text-right space-y-4">
                  <h3 className="font-extrabold text-slate-800 text-base">تحليل كفاءة الإرسال والعمليات الممتدة للفريق الميداني</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <h4 className="font-bold text-slate-800 text-xs">زمن الاستجابة المثالي ⚡</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">متوسط زمن الاستجابة ومعالجة الإنذارات عبر الرادار يسجل <b>٤٥ ثانية</b> فقط وهو ضمن المعايير الدبلوماسية الممتازة.</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <h4 className="font-bold text-slate-800 text-xs">ثبات البث المباشر 🎥</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">نسب استمرارية بث الكاميرات المفتوحة تسجل <b>٩٩.٦٪</b> دون انقطاع بفضل تقنيات الربط المشغلة للبوابات.</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <h4 className="font-bold text-slate-800 text-xs">دقة المزامنة السحابية ☁️</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">المزامنة مع Firestore حية وتنشط في أقل من <b>٢٠٠ مللي ثانية</b> لضمان رصد الكوادر فورياً.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </div>
      )}

        </div>

      </div>
    );
  }
