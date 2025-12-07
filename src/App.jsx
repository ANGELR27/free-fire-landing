import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import {
    Crosshair,
    Flame,
    Zap,
    Trophy,
    Diamond,
    ChevronRight,
    Target,
    ShieldAlert,
    Frown,
    Menu,
    X,
    User,
    Gamepad2,
    Terminal,
    CheckCircle,
    Loader2,
    Skull,
    Ban,
    Lock,
    Globe,
    Coins,
    Hexagon,
    Upload,
    FileImage,
    Scan,
    AlertTriangle,
    Bot,
    MessageSquare,
    Send
} from 'lucide-react';

/* --- GEMINI API INTEGRATION --- */
const generateTacticalAdvice = async (userQuery) => {
    const apiKey = ""; // La clave se inyecta en tiempo de ejecución
    const systemPrompt = "Eres 'Cobra AI', una inteligencia artificial táctica avanzada del universo Free Fire. Tu objetivo es dar consejos breves, agresivos y estratégicos a los jugadores sobre cómo ganar en Battle Royale, usar armas o sobrevivir. Tu tono es militar, futurista y directo. Usa jerga de gamer (rushear, campear, booyah, loot). Responde en español. Máximo 2 frases.";

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: userQuery }] }],
                    systemInstruction: { parts: [{ text: systemPrompt }] }
                }),
            }
        );

        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "Error en el enlace de comunicaciones. Reintenta, soldado.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Sistemas de IA comprometidos. Intenta más tarde.";
    }
};

/* --- COMPONENTE DIAMANTE PROFESIONAL (SVG) --- */
const ProfessionalDiamond = ({ className, size = 40 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`drop-shadow-[0_0_15px_rgba(56,189,248,0.6)] ${className}`}
    >
        <path d="M50 5 L95 35 L50 95 L5 35 L50 5 Z" fill="url(#diamondGradientMain)" stroke="#bae6fd" strokeWidth="2" />
        <path d="M50 5 L50 95" stroke="#bae6fd" strokeWidth="1" strokeOpacity="0.5" />
        <path d="M5 35 L95 35" stroke="#bae6fd" strokeWidth="1" strokeOpacity="0.5" />
        <path d="M50 35 L5 35 L20 15 L50 5 L80 15 L95 35 L50 35 Z" fill="white" fillOpacity="0.2" />
        <path d="M50 95 L5 35 L25 35 L50 80 L75 35 L95 35 L50 95 Z" fill="black" fillOpacity="0.1" />
        <defs>
            <linearGradient id="diamondGradientMain" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7dd3fc" /> {/* sky-300 */}
                <stop offset="50%" stopColor="#0ea5e9" /> {/* sky-500 */}
                <stop offset="100%" stopColor="#0369a1" /> {/* sky-700 */}
            </linearGradient>
        </defs>
    </svg>
);

/* --- CONFIGURACIÓN DE TEMA --- */
const THEME = {
    bg: "bg-[#050505]",
    textMain: "text-white",
    accent: "text-yellow-400",
    accentBg: "bg-yellow-400",
    secondary: "text-red-600",
    glass: "backdrop-blur-2xl bg-black/60 border-b border-white/5 shadow-2xl",
    neonShadow: "shadow-[0_0_30px_rgba(250,204,21,0.5)]",
    redShadow: "shadow-[0_0_30px_rgba(220,38,38,0.5)]"
};

/* --- BASE DE DATOS SIMULADA --- */
const MISSIONS = [
    "Elimina a 10 enemigos en Modo Clasificatoria (BR)",
    "Haz 3 'Booyah' consecutivos en Duelo de Escuadras",
    "Inflige 2000 de daño con armas SMG",
    "Revive a 5 compañeros en una sola partida",
    "Sobrevive 15 minutos sin recibir daño en Purgatorio"
];

const RANKS = ["Heroico", "Gran Maestro", "Diamante IV", "Platino II"];
const AVATARS = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Zack"
];

/* --- ASSETS FRAMES --- */
const FRAME_URLS = [
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_000_delay-0.04s.webp",
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_006_delay-0.04s.webp",
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_035_delay-0.04s.webp",
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_042_delay-0.04s.webp",
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_118_delay-0.04s.webp",
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_156_delay-0.04s.webp",
    "https://grrumeqncmwlmmbwbclu.supabase.co/storage/v1/object/public/free%20fire/frame_198_delay-0.04s.webp"
];

/* --- UTILIDADES --- */
const simulateFetchPlayer = (uid) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                id: uid,
                name: `Survivor_${uid.slice(-4)}`,
                level: Math.floor(Math.random() * 40) + 30,
                rank: RANKS[Math.floor(Math.random() * RANKS.length)],
                avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
                mission: MISSIONS[Math.floor(Math.random() * MISSIONS.length)]
            });
        }, 2500);
    });
};

/* --- COMPONENTES AUXILIARES --- */
const NoiseOverlay = () => (
    <div className="fixed inset-0 pointer-events-none z-[60] opacity-[0.03] mix-blend-overlay">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" /></filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
    </div>
);

const ScrollFrameSequence = ({ progress }) => {
    const [currentFrame, setCurrentFrame] = useState(0);
    const smoothProgress = useSpring(progress, { stiffness: 200, damping: 30, restDelta: 0.001 });

    useTransform(smoothProgress, [0, 1], [0, FRAME_URLS.length - 1]).on("change", (latest) => {
        const frameIndex = Math.round(latest);
        if (frameIndex !== currentFrame && frameIndex < FRAME_URLS.length) setCurrentFrame(frameIndex);
    });

    return (
        <div className="relative w-full aspect-square max-h-[600px] md:max-h-[800px] flex justify-center items-center select-none pointer-events-none">
            {FRAME_URLS.map((url, index) => (
                <img key={index} src={url} alt={`Frame ${index}`} className={`absolute inset-0 w-full h-full object-contain drop-shadow-[0_20px_60px_rgba(0,0,0,0.9)] transition-opacity duration-75 will-change-opacity ${index === currentFrame ? 'opacity-100 z-10' : 'opacity-0 z-0'}`} loading="eager" />
            ))}
            <div className={`absolute inset-0 bg-yellow-400/10 blur-[100px] rounded-full transition-opacity duration-300 ${currentFrame > 2 ? 'opacity-30' : 'opacity-10'}`} />
        </div>
    );
};

/* --- HUD DEL JUGADOR --- */
const PlayerHUD = ({ player }) => {
    if (!player) return null;

    return (
        <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="fixed top-24 right-4 z-40 max-w-[280px] w-full"
        >
            <div className="bg-black/80 backdrop-blur-md border border-yellow-400/30 p-4 rounded-lg shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400/50 animate-[scan_2s_linear_infinite] opacity-50" />

                <div className="flex items-center gap-4 mb-3 border-b border-white/10 pb-3">
                    <div className="relative">
                        <img src={player.avatar} alt="Avatar" className="w-12 h-12 rounded bg-gray-800 border-2 border-yellow-400" />
                        <div className="absolute -bottom-1 -right-1 bg-black text-[10px] font-bold text-yellow-400 px-1 border border-yellow-400 rounded">
                            LVL {player.level}
                        </div>
                    </div>
                    <div>
                        <div className="text-white font-bold font-mono text-sm uppercase tracking-wider">{player.name}</div>
                        <div className="text-xs text-yellow-400 flex items-center gap-1">
                            <Trophy size={10} /> {player.rank}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="text-[10px] text-gray-500 font-mono uppercase mb-1 flex justify-between">
                        <span>Misión Activa</span>
                        <span className="text-red-500 animate-pulse">● EN PROGRESO</span>
                    </div>
                    <div className="text-xs text-white font-light border-l-2 border-yellow-400 pl-2 leading-tight">
                        {player.mission}
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/50" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/50" />
            </div>
        </motion.div>
    );
};

/* --- MODAL DE LOGIN --- */
const LoginModal = ({ isOpen, onClose, onLogin }) => {
    const [uid, setUid] = useState("");
    const [status, setStatus] = useState("idle");
    const [logs, setLogs] = useState([]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (uid.length < 5) return;

        setStatus("loading");
        setLogs(["Iniciando conexión segura...", "Cifrando paquetes...", "Contactando servidor Garena...", "Validando UID..."]);

        let step = 0;
        const interval = setInterval(() => {
            step++;
            if (step === 1) setLogs(prev => [...prev, "Descifrando estadísticas de usuario..."]);
            if (step === 2) setLogs(prev => [...prev, "Asignando misión diaria..."]);
            if (step === 3) clearInterval(interval);
        }, 600);

        const data = await simulateFetchPlayer(uid);

        setStatus("success");
        setLogs(prev => [...prev, "¡Acceso Autorizado!"]);

        setTimeout(() => {
            onLogin(data);
            onClose();
            setTimeout(() => {
                setStatus("idle");
                setUid("");
                setLogs([]);
            }, 500);
        }, 1000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                        onClick={status !== "loading" ? onClose : undefined}
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-lg shadow-[0_0_50px_rgba(250,204,21,0.2)] overflow-hidden"
                    >
                        <div className="bg-white/5 p-4 flex justify-between items-center border-b border-white/10">
                            <div className="flex items-center gap-2 text-yellow-400">
                                <Terminal size={18} />
                                <span className="font-mono font-bold tracking-widest text-sm">SYSTEM_LOGIN</span>
                            </div>
                            <button onClick={onClose} disabled={status === "loading"} className="text-gray-500 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-8">
                            {status === "idle" ? (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="text-center mb-6">
                                        <User size={48} className="text-gray-600 mx-auto mb-4" />
                                        <h3 className="text-2xl font-bold text-white uppercase italic">Identificación</h3>
                                        <p className="text-gray-400 text-xs mt-2">Ingresa tu UID de Jugador para sincronizar estadísticas y recibir tu misión.</p>
                                    </div>
                                    <div className="relative group">
                                        <input
                                            type="number"
                                            placeholder="Ej: 194857201"
                                            value={uid}
                                            onChange={(e) => setUid(e.target.value)}
                                            className="w-full bg-black border border-gray-700 text-white p-4 font-mono tracking-widest focus:border-yellow-400 focus:outline-none transition-colors rounded-sm"
                                            autoFocus
                                        />
                                        <div className="absolute right-4 top-4 text-gray-500 group-focus-within:text-yellow-400">
                                            <Gamepad2 size={20} />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full py-4 bg-yellow-400 text-black font-black uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center gap-2 clip-path-slant">
                                        INICIAR MISIÓN <ChevronRight size={18} />
                                    </button>
                                </form>
                            ) : (
                                <div className="font-mono text-xs space-y-2 h-[250px] flex flex-col justify-end pb-4 relative">
                                    <div className="absolute inset-0 opacity-10 bg-[url('https://media.giphy.com/media/U3qYN8S0j3bpK/giphy.gif')] bg-cover mix-blend-screen pointer-events-none" />
                                    {logs.map((log, i) => (
                                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={`${log.includes("Autorizado") ? "text-green-400 font-bold" : "text-gray-400"}`}>
                                            {">"} {log}
                                        </motion.div>
                                    ))}
                                    {status === "loading" && <div className="flex items-center gap-2 text-yellow-400 mt-4 animate-pulse"><Loader2 className="animate-spin" size={14} /> PROCESANDO...</div>}
                                    {status === "success" && <div className="flex items-center gap-2 text-green-400 mt-4 text-lg font-bold justify-center border-t border-white/10 pt-4"><CheckCircle size={24} /> CONECTADO</div>}
                                </div>
                            )}
                        </div>
                        <div className="bg-black p-2 text-center text-[10px] text-gray-700 font-mono border-t border-white/5">
                            SECURE CONNECTION // SSL ENCRYPTED
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

/* --- NUEVA SECCIÓN: ASISTENTE TÁCTICO IA (GEMINI) --- */
const TacticalAISection = () => {
    const [query, setQuery] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAsk = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setResponse(""); // Clear previous
        const aiResponse = await generateTacticalAdvice(query);
        setResponse(aiResponse);
        setLoading(false);
    };

    return (
        // CORRECCIÓN: z-20 añadido para asegurar que esté sobre el fondo fijo del Hero
        <section id="tactical-ai" className="py-24 bg-[#0a0a0a] border-t border-white/5 relative overflow-hidden z-20">
            {/* Background decoration */}
            <div className="absolute -left-20 top-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]" />

            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 px-4 py-1 rounded-full mb-4">
                            <Bot size={14} className="text-blue-400" />
                            <span className="text-blue-300 font-mono text-xs uppercase tracking-widest">Powered by Gemini ✨</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black uppercase text-white italic mb-4">
                            Asistente Táctico <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Cobra</span>
                        </h2>
                        <p className="text-gray-400 max-w-lg mx-auto">
                            Consulta estrategias de combate, mejores combinaciones de armas o consejos de supervivencia. La IA analizará tu situación.
                        </p>
                    </div>

                    <div className="bg-[#111] border border-white/10 rounded-xl overflow-hidden shadow-2xl relative">
                        {/* Header Terminal */}
                        <div className="bg-[#1a1a1a] p-3 flex items-center gap-2 border-b border-white/5">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            <span className="ml-4 font-mono text-xs text-gray-500">COBRA_TACTICAL_OS_V2.0</span>
                        </div>

                        <div className="p-6 md:p-8 min-h-[300px] flex flex-col">
                            {/* Output Area */}
                            <div className="flex-1 mb-6 space-y-4">
                                <div className="flex gap-4">
                                    <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center shrink-0">
                                        <Bot size={18} className="text-blue-400" />
                                    </div>
                                    <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-lg rounded-tl-none text-sm text-gray-300 leading-relaxed font-mono">
                                        Sistema en línea. Esperando consulta táctica, sobreviviente. ¿En qué puedo ayudarte hoy?
                                    </div>
                                </div>

                                {response && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex gap-4"
                                    >
                                        <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center shrink-0">
                                            <Bot size={18} className="text-blue-400" />
                                        </div>
                                        <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-lg rounded-tl-none text-sm text-white leading-relaxed font-mono shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                                            <span className="text-blue-400 font-bold block mb-1 text-xs">ANALYSIS_COMPLETE:</span>
                                            {response}
                                        </div>
                                    </motion.div>
                                )}

                                {loading && (
                                    <div className="flex gap-4">
                                        <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center shrink-0">
                                            <Bot size={18} className="text-blue-400" />
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-500 text-xs font-mono pt-2">
                                            <Loader2 className="animate-spin" size={14} /> Procesando datos de combate...
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Input Area */}
                            <form onSubmit={handleAsk} className="relative group">
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Ej: ¿Cuál es la mejor estrategia para Factory?"
                                    className="w-full bg-black border border-white/10 rounded-lg py-4 pl-4 pr-12 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors font-mono text-sm relative z-10"
                                />
                                <button
                                    type="submit"
                                    disabled={loading || !query.trim()}
                                    className="absolute right-2 top-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-20"
                                >
                                    <Send size={16} />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};


/* --- SECCIÓN RULETA PROFESIONAL (RIGGED + VERIFICACIÓN) --- */
const RouletteSection = () => {
    const [spinning, setSpinning] = useState(false);
    const [prizeName, setPrizeName] = useState("");
    const [rotation, setRotation] = useState(0);

    // Estados para el flujo de verificación
    const [verificationStep, setVerificationStep] = useState("idle"); // 'idle', 'required', 'uploading', 'verifying', 'completed'
    const [verificationLogs, setVerificationLogs] = useState([]);

    // Contador Global Simulado
    const [globalSpins, setGlobalSpins] = useState(995);

    useEffect(() => {
        const interval = setInterval(() => {
            setGlobalSpins(prev => prev + 1);
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const handleSpin = () => {
        if (spinning || prizeName) return;
        setSpinning(true);

        // --- LÓGICA DE CONDICIÓN TRUCADA (RIGGED) ---
        // Siempre gana algo (consolación), pero nunca el Jackpot de 200
        // Segmentos: 0=200DM, 1=50 Oro, 2=5 DM, 3=100 Oro, 4=10 DM
        const loseIndex = Math.floor(Math.random() * 4) + 1;

        // Mapeo de nombres de premios
        const prizes = ["", "50 ORO", "5 DIAMANTES", "FRAGMENTOS", "10 DIAMANTES"];
        const selectedPrize = prizes[loseIndex];

        const spins = 8;
        // Calcular el ángulo para aterrizar en el segmento elegido
        const segmentCenter = (loseIndex * 72) + 36;
        const randomOffset = Math.floor(Math.random() * 40) - 20;
        const targetSegmentDegree = 360 - (segmentCenter + randomOffset);

        const targetRotation = (spins * 360) + targetSegmentDegree;
        setRotation(targetRotation);

        setTimeout(() => {
            setSpinning(false);
            setPrizeName(selectedPrize);
            setVerificationStep("required"); // Activa el paso de verificación
        }, 4500);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setVerificationStep("uploading");

        // Simular subida y análisis
        setTimeout(() => {
            setVerificationStep("verifying");
            let step = 0;
            const interval = setInterval(() => {
                step++;
                if (step === 1) setVerificationLogs(prev => [...prev, "Escaneando imagen..."]);
                if (step === 2) setVerificationLogs(prev => [...prev, "Detectando metadata de partida..."]);
                if (step === 3) setVerificationLogs(prev => [...prev, "Analizando contador de Kills..."]);
                if (step === 4) setVerificationLogs(prev => [...prev, "Verificando modo Clasificatoria..."]);
                if (step === 5) {
                    clearInterval(interval);
                    setTimeout(() => {
                        setVerificationStep("completed");
                    }, 1000);
                }
            }, 800);
        }, 1500);
    };

    const resetGame = () => {
        setRotation(0);
        setPrizeName("");
        setVerificationStep("idle");
        setVerificationLogs([]);
    }

    // Helper para renderizar iconos según el índice
    const renderIcon = (i) => {
        if (i === 0) return <ProfessionalDiamond size={45} />;
        if (i === 1) return <Coins size={28} className="text-yellow-500 mb-1" />;
        if (i === 2) return <ProfessionalDiamond size={24} className="mb-1 opacity-70" />;
        if (i === 3) return <Hexagon size={28} className="text-purple-500 mb-1" />;
        if (i === 4) return <ProfessionalDiamond size={28} className="mb-1 opacity-90" />;
    };

    const renderText = (i) => {
        if (i === 0) return "200";
        if (i === 1) return "50";
        if (i === 2) return "5";
        if (i === 3) return "Frag";
        if (i === 4) return "10";
    };

    const renderLabel = (i) => {
        if (i === 0) return "";
        if (i === 1) return "ORO";
        if (i === 2) return "DM";
        if (i === 3) return "UNIV";
        if (i === 4) return "DM";
    };

    return (
        <section id="sorteo" className="py-32 relative bg-[#080808] overflow-hidden z-10">
            <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay" />

            <div className="container mx-auto px-4 text-center relative z-10">
                <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="mb-12">
                    <div className="inline-flex items-center gap-2 bg-neutral-900 border border-white/10 px-4 py-2 rounded-full mb-6">
                        <Globe size={14} className="text-blue-400 animate-pulse" />
                        <span className="text-gray-400 font-mono text-xs uppercase">Giros Globales: <span className="text-white font-bold">{globalSpins.toLocaleString()}</span></span>
                    </div>

                    <h2 className="text-4xl md:text-6xl font-black uppercase italic mb-6 text-white">
                        Roulette <span className="text-stroke-yellow text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600">Master</span>
                    </h2>
                    <p className="text-gray-400 max-w-xl mx-auto font-light leading-relaxed">
                        Gira la ruleta cibernética e intenta alinear los sectores para ganar el paquete de <span className="text-blue-400 font-bold glow-text">200 Diamantes</span>. ¿La suerte está de tu lado?
                    </p>
                </motion.div>

                <div className="flex flex-col lg:flex-row items-center justify-center gap-16 lg:gap-24">

                    {/* RULETA VISUAL */}
                    <div className="relative group perspective-1000">
                        <div className="absolute inset-[-40px] border border-white/5 rounded-full animate-[spin_20s_linear_infinite]" />
                        <div className="absolute inset-[-20px] border-2 border-dashed border-yellow-400/20 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                            <div className="w-8 h-12 bg-gradient-to-b from-red-600 to-red-800 clip-path-polygon flex items-center justify-center border border-red-400" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}>
                                <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                            </div>
                        </div>

                        <div
                            className="w-[320px] h-[320px] md:w-[450px] md:h-[450px] rounded-full border-[10px] border-[#222] shadow-[inset_0_0_50px_rgba(0,0,0,0.8),0_0_60px_rgba(0,0,0,0.5)] relative overflow-hidden transition-transform duration-[4500ms] cubic-bezier(0.15, 0, 0.15, 1) bg-[#111]"
                            style={{
                                transform: `rotate(${rotation}deg)`,
                                background: `conic-gradient(#FACC15 0deg 72deg, #1a1a1a 72deg 144deg, #2a0a0a 144deg 216deg, #1a1a1a 216deg 288deg, #2a0a0a 288deg 360deg)`
                            }}
                        >
                            {[0, 1, 2, 3, 4].map((i) => (
                                <div key={i} className="absolute w-full h-full top-0 left-0 flex justify-center pt-8 md:pt-12" style={{ transform: `rotate(${i * 72 + 36}deg)` }}>
                                    <div className="text-white font-bold text-center origin-center" style={{ transform: 'translateY(10px)' }}>
                                        <div className={`flex flex-col items-center rotate-180 ${i === 0 ? "scale-125" : "opacity-80"}`}>
                                            {i === 0 && <span className="text-black font-black text-2xl md:text-3xl drop-shadow-sm mb-1">{renderText(i)}</span>}
                                            {renderIcon(i)}
                                            {i !== 0 && <span className="text-white font-bold text-lg">{renderText(i)}</span>}
                                            {i !== 0 && <span className="text-[10px] font-mono uppercase tracking-widest mt-1 text-gray-400">{renderLabel(i)}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-[#111] rounded-full border-4 border-yellow-400 z-10 flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.8)]">
                                <div className="w-16 h-16 bg-[radial-gradient(circle_at_center,_#444_0%,_#000_100%)] rounded-full flex items-center justify-center border border-white/10">
                                    <div className="text-yellow-400 font-black text-xs">SPIN</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Panel de Resultados / Verificación */}
                    <div className="max-w-sm w-full text-left perspective-1000 min-h-[400px] flex items-center">

                        {/* ESTADO 1: INICIAL */}
                        {verificationStep === 'idle' && (
                            <div className="bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] border border-white/10 p-8 rounded-xl w-full relative overflow-hidden shadow-2xl">
                                <div className="flex justify-between items-start mb-6">
                                    <div><h3 className="text-lg font-bold text-white uppercase">Estado del Sistema</h3><p className="text-xs text-gray-500 font-mono">READY_TO_START...</p></div>
                                    <div className={`w-3 h-3 rounded-full bg-yellow-400 shadow-[0_0_10px_#facc15] animate-pulse`} />
                                </div>
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between text-xs font-mono text-gray-400 border-b border-white/5 pb-2"><span>JACKPOT</span><span className="text-blue-400 font-bold flex items-center gap-1"><ProfessionalDiamond size={16} /> 200 DM</span></div>
                                    <div className="flex justify-between text-xs font-mono text-gray-400 border-b border-white/5 pb-2"><span>PROBABILIDAD</span><span className="text-green-400">ALTA</span></div>
                                </div>
                                <button onClick={handleSpin} disabled={spinning} className={`w-full py-4 bg-yellow-400 text-black font-black uppercase tracking-widest text-sm hover:bg-white transition-all disabled:opacity-50 disabled:grayscale clip-path-slant shadow-[0_0_20px_rgba(250,204,21,0.3)] hover:shadow-[0_0_30px_rgba(250,204,21,0.6)]`}>{spinning ? "PROCESANDO..." : "GIRAR AHORA"}</button>
                            </div>
                        )}

                        {/* ESTADO 2: PREMIO OBTENIDO, REQUIERE VERIFICACIÓN */}
                        {verificationStep === 'required' && (
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#111] border border-red-500/50 p-6 rounded-xl w-full text-center relative overflow-hidden">
                                <div className="absolute inset-0 bg-red-900/10 animate-pulse" />
                                <div className="relative z-10">
                                    <Lock size={40} className="mx-auto text-red-500 mb-4" />
                                    <h3 className="text-2xl font-black text-white italic uppercase mb-2">¡Premio Bloqueado!</h3>
                                    <div className="my-4 p-3 bg-black/60 rounded border border-white/10">
                                        <div className="text-xs text-gray-500 font-mono uppercase">Recompensa Pendiente</div>
                                        <div className="text-xl text-yellow-400 font-bold">{prizeName}</div>
                                    </div>
                                    <div className="text-left text-xs text-gray-300 bg-red-500/10 p-3 rounded border-l-2 border-red-500 mb-6">
                                        <div className="flex items-center gap-2 font-bold mb-1 text-red-400"><AlertTriangle size={14} /> REQUISITO DE SEGURIDAD</div>
                                        Para desbloquear este código, sube una captura demostrando <span className="text-white font-bold">7 Kills en modo Clasificatoria</span>.
                                    </div>

                                    <label className="w-full py-4 bg-white text-black font-black uppercase tracking-widest text-sm hover:bg-gray-200 transition-all cursor-pointer flex items-center justify-center gap-2 rounded">
                                        <Upload size={18} /> SUBIR CAPTURA
                                        <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                                    </label>
                                </div>
                            </motion.div>
                        )}

                        {/* ESTADO 3: SUBIENDO Y VERIFICANDO */}
                        {(verificationStep === 'uploading' || verificationStep === 'verifying') && (
                            <motion.div className="bg-[#111] border border-blue-500/30 p-8 rounded-xl w-full relative overflow-hidden font-mono text-xs h-[300px] flex flex-col">
                                <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/U3qYN8S0j3bpK/giphy.gif')] bg-cover mix-blend-screen opacity-10 pointer-events-none" />
                                <div className="flex items-center gap-2 text-blue-400 mb-4 border-b border-blue-500/20 pb-2">
                                    <Scan className="animate-pulse" size={16} /> ANALIZANDO IMAGEN...
                                </div>
                                <div className="flex-1 space-y-2 overflow-hidden flex flex-col justify-end">
                                    {verificationLogs.map((log, i) => (
                                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-gray-400">
                                            {">"} {log}
                                        </motion.div>
                                    ))}
                                    <div className="text-blue-500 animate-pulse">{">"} _</div>
                                </div>
                            </motion.div>
                        )}

                        {/* ESTADO 4: COMPLETADO / CÓDIGO */}
                        {verificationStep === 'completed' && (
                            <motion.div initial={{ opacity: 0, rotateX: -20 }} animate={{ opacity: 1, rotateX: 0 }} className="bg-gradient-to-br from-green-900/20 to-black border border-green-500/50 p-8 rounded-xl w-full text-center relative overflow-hidden">
                                <div className="mb-4 inline-flex p-4 rounded-full bg-green-500/20 text-green-400 border border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.4)]"><CheckCircle size={40} /></div>
                                <h3 className="text-3xl font-black text-white italic uppercase mb-2">¡Verificado!</h3>
                                <p className="text-gray-400 text-xs mb-6">Tu captura cumple con los requisitos. Aquí tienes tu recompensa.</p>

                                <div className="my-6 bg-black/80 p-4 rounded border border-dashed border-yellow-400/50 relative group cursor-pointer hover:border-yellow-400 transition-colors">
                                    <p className="text-[10px] text-gray-400 font-mono uppercase mb-2">Código Oficial de Canje</p>
                                    <code className="text-xl font-mono text-yellow-400 font-bold tracking-widest select-all block">FF-2025-VNGD-WIN</code>
                                    <div className="absolute top-2 right-2 text-[10px] bg-yellow-400 text-black px-1 font-bold rounded">COPIAR</div>
                                </div>

                                <button onClick={resetGame} className="text-gray-500 hover:text-white text-xs underline decoration-gray-500 underline-offset-4">Jugar de Nuevo</button>
                            </motion.div>
                        )}

                    </div>

                </div>
            </div>
        </section>
    );
};

/* --- COMPONENTES PRINCIPALES (Navbar, Hero, Abilities, Footer sin cambios mayores) --- */

const Navbar = ({ player, onOpenLogin }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [eliteBtnText, setEliteBtnText] = useState("PASSE ELITE");
    const [isEliteLocked, setIsEliteLocked] = useState(false);

    const handleEliteClick = () => {
        setEliteBtnText("PRÓXIMAMENTE");
        setIsEliteLocked(true);
        setTimeout(() => {
            setEliteBtnText("PASSE ELITE");
            setIsEliteLocked(false);
        }, 2000);
    };

    return (
        <nav className={`fixed top-0 w-full z-50 ${THEME.glass} transition-all duration-500`}>
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2 group cursor-pointer">
                    <Flame className="text-yellow-400 group-hover:rotate-12 transition-transform duration-300" size={24} fill="#FACC15" />
                    <div className="font-black text-xl tracking-tighter italic uppercase text-white">
                        FREE <span className={THEME.accent}>FIRE</span>
                    </div>
                </div>
                <div className="hidden md:flex gap-10 text-xs font-bold font-mono text-gray-400 uppercase tracking-[0.2em]">
                    {['Inicio', 'Habilidades', 'Sorteo', 'Ranking'].map((item) => (
                        <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-yellow-400 transition-colors cursor-pointer relative group py-2">
                            {item} <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-yellow-400 transition-all duration-300 group-hover:w-full"></span>
                        </a>
                    ))}
                </div>
                <div className="flex items-center gap-4">
                    {player ? (
                        <div className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-green-400 border border-green-500/30 px-3 py-1 bg-green-500/10 rounded"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> ONLINE</div>
                    ) : (
                        <button onClick={onOpenLogin} className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white hover:text-yellow-400 transition-colors">Login</button>
                    )}
                    <button
                        onClick={handleEliteClick}
                        className={`${isEliteLocked ? "bg-red-600 shadow-[0_0_20px_rgba(220,38,38,0.5)]" : THEME.accentBg + " " + THEME.neonShadow} text-black font-black px-6 py-2.5 uppercase tracking-widest text-xs hover:scale-105 transition-all skew-x-[-12deg] duration-300`}
                    >
                        <span className="block skew-x-[12deg] flex items-center gap-2">
                            {isEliteLocked ? <Lock size={14} /> : <Diamond size={14} fill="black" />} {eliteBtnText}
                        </span>
                    </button>
                    <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>{isOpen ? <X /> : <Menu />}</button>
                </div>
            </div>
            <motion.div initial={false} animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }} className="md:hidden overflow-hidden bg-black/95 backdrop-blur-xl border-b border-white/10">
                <div className="flex flex-col p-6 gap-6 text-center">
                    {['Inicio', 'Habilidades', 'Sorteo', 'Ranking'].map((item) => (<a key={item} href={`#${item.toLowerCase()}`} onClick={() => setIsOpen(false)} className="text-sm font-bold uppercase tracking-widest text-gray-300 hover:text-yellow-400">{item}</a>))}
                    {!player && <button onClick={() => { setIsOpen(false); onOpenLogin(); }} className="text-yellow-400 font-bold uppercase tracking-widest border border-yellow-400 p-3">INICIAR SESIÓN</button>}
                </div>
            </motion.div>
        </nav>
    );
};

const Hero = ({ onStartMission }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    const yText = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
    const opacityText = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

    return (
        <section id="inicio" ref={ref} className="relative min-h-[140vh] bg-[#050505] overflow-visible z-10">
            {/* CORRECCIÓN: 'pointer-events-none' añadido aquí para evitar bloqueo de clics */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#1a1a1a_0%,_#000000_100%)] opacity-80" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay" />
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-purple-900/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-600/10 rounded-full blur-[100px]" />
            </div>
            <div className="relative z-10 container mx-auto px-4 pt-32 md:pt-48 pb-20">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
                    <div className="order-1 lg:order-1 lg:sticky lg:top-48 self-start">
                        <motion.div style={{ y: yText, opacity: opacityText }}>
                            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                                <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/5 mb-8 backdrop-blur-sm">
                                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-[pulse_2s_infinite]" />
                                    <span className="text-yellow-400 font-mono text-[10px] md:text-xs tracking-[0.2em] uppercase font-bold">Nuevo Evento Global</span>
                                </div>
                                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-[0.9] italic mb-8 text-white">Proyecto <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-500 to-yellow-600 drop-shadow-[0_0_25px_rgba(250,204,21,0.3)]">Cobra</span></h1>
                                <p className="text-gray-400 text-base md:text-lg max-w-lg mb-10 leading-relaxed font-light border-l-2 border-red-600 pl-6">La evolución definitiva ha comenzado. Ingresa tu ID para recibir tu misión clasificada y equipamiento táctico exclusivo.</p>
                                <div className="flex flex-wrap gap-4">
                                    <button onClick={onStartMission} className={`group relative px-8 py-4 bg-red-600 text-white font-bold uppercase tracking-widest overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] clip-path-slant ${THEME.redShadow}`}>
                                        <span className="relative z-10 flex items-center gap-3 text-xs md:text-sm"><Crosshair size={18} /> INICIAR MISIÓN</span>
                                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                                    </button>
                                    <button className="px-8 py-4 border border-white/10 hover:border-yellow-400/50 hover:bg-yellow-400/5 text-white font-bold uppercase tracking-widest transition-all text-xs md:text-sm flex items-center gap-3">VER TRAILER <ChevronRight size={16} /></button>
                                </div>
                            </motion.div>
                            <div className="mt-16 grid grid-cols-3 gap-8 border-t border-white/10 pt-8">
                                {[{ label: "Jugadores", val: "15M+" }, { label: "Premios", val: "∞" }, { label: "Tiempo", val: "24H" }].map((stat, i) => (<div key={i}><div className="text-2xl md:text-3xl font-black text-white italic">{stat.val}</div><div className="text-[10px] font-mono uppercase text-gray-500 tracking-widest">{stat.label}</div></div>))}
                            </div>
                        </motion.div>
                    </div>
                    <div className="order-2 lg:order-2 relative h-[50vh] lg:h-auto flex items-center justify-center">
                        <ScrollFrameSequence progress={scrollYProgress} />
                    </div>
                </div>
            </div>
        </section>
    );
};

const AbilityCard = ({ title, icon: Icon, desc, index }) => {
    return (
        <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ delay: index * 0.15, duration: 0.6 }} className="group relative h-full bg-[#0a0a0a] border border-white/5 p-8 overflow-hidden hover:border-yellow-400/40 transition-colors duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 w-14 h-14 mb-8 flex items-center justify-center bg-neutral-900 group-hover:bg-yellow-400 transition-colors duration-300 skew-x-[-10deg]"><Icon size={28} className="text-white group-hover:text-black skew-x-[10deg] transition-colors duration-300" strokeWidth={1.5} /></div>
            <h3 className="relative z-10 text-2xl font-bold text-white uppercase mb-4 italic group-hover:text-yellow-400 transition-colors">{title}</h3>
            <p className="relative z-10 text-gray-500 text-sm leading-7 group-hover:text-gray-300 transition-colors">{desc}</p>
            <div className="absolute bottom-4 right-4 flex gap-1 opacity-20"><div className="w-1 h-1 bg-white rounded-full" /><div className="w-1 h-1 bg-white rounded-full" /><div className="w-1 h-1 bg-white rounded-full" /></div>
        </motion.div>
    );
}

const Abilities = () => {
    return (
        <section id="habilidades" className="py-32 bg-[#050505] relative border-t border-white/5">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-end mb-20">
                    <div><span className="text-yellow-400 font-mono tracking-[0.2em] text-xs block mb-4">ARSENAL TÁCTICO</span><h2 className="text-4xl md:text-5xl font-black uppercase text-white italic leading-tight">Habilidades <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-600">Sobrenaturales</span></h2></div>
                    <div className="hidden md:block pb-2"><button className="text-sm text-gray-400 hover:text-white flex items-center gap-2 transition-colors uppercase tracking-widest font-bold">Ver Árbol de Habilidades <ChevronRight size={16} /></button></div>
                </div>
                <div className="grid md:grid-cols-3 gap-8">
                    <AbilityCard index={0} title="Paso Fantasma" icon={Target} desc="Al activar, el usuario se vuelve parcialmente invisible y su ruido de pasos se reduce en un 80% durante 6 segundos." />
                    <AbilityCard index={1} title="Sobrecarga" icon={Flame} desc="Las balas disparadas durante 3s tienen probabilidad de ignorar el 40% de la armadura enemiga." />
                    <AbilityCard index={2} title="Escudo Cinético" icon={ShieldAlert} desc="Genera un campo de fuerza frontal que absorbe 50 de daño y lo convierte en EP (Energy Points)." />
                </div>
            </div>
        </section>
    );
};

const Footer = () => (
    <footer className="bg-black pt-24 pb-12 border-t border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-1 bg-gradient-to-r from-transparent via-yellow-400/50 to-transparent" />
        <div className="container mx-auto px-4 flex flex-col items-center text-center">
            <h2 className="text-4xl md:text-5xl font-black uppercase text-white mb-10 italic tracking-tighter">¿Te atreves a <span className="text-red-600">Jugar</span>?</h2>
            <div className="flex gap-6 mb-16">
                {['Instagram', 'Discord', 'YouTube', 'Twitch'].map((social) => (<a key={social} href="#" className="group relative w-12 h-12 flex items-center justify-center border border-white/10 hover:border-yellow-400 transition-colors bg-white/5 hover:bg-yellow-400"><ChevronRight size={20} className="text-white group-hover:text-black transition-colors" /></a>))}
            </div>
            <div className="flex flex-col gap-4 text-gray-600 text-[10px] font-mono uppercase tracking-widest"><p>© 2025 FREE FIRE EXPERIENCE. FAN PROJECT.</p><div className="flex justify-center gap-8"><a href="#" className="hover:text-white transition-colors">Privacidad</a><a href="#" className="hover:text-white transition-colors">Términos</a><a href="#" className="hover:text-white transition-colors">Soporte</a></div></div>
        </div>
    </footer>
);

/* --- APP PRINCIPAL --- */
const LandingPage = () => {
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [playerData, setPlayerData] = useState(null);

    return (
        <div className={`${THEME.bg} text-white min-h-screen font-sans selection:bg-yellow-400 selection:text-black overflow-x-hidden`}>
            <NoiseOverlay />
            <PlayerHUD player={playerData} />
            <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onLogin={(data) => setPlayerData(data)} />
            <Navbar player={playerData} onOpenLogin={() => setIsLoginOpen(true)} />
            <main>
                <Hero onStartMission={() => setIsLoginOpen(true)} />
                <Abilities />
                <TacticalAISection />
                <RouletteSection />
            </main>
            <Footer />
            <div className="fixed bottom-8 right-8 md:hidden z-40 pointer-events-none">
                <button onClick={() => setIsLoginOpen(true)} className="pointer-events-auto bg-yellow-400 text-black p-4 shadow-[0_0_30px_rgba(250,204,21,0.6)] animate-bounce skew-x-[-10deg]">
                    <Diamond size={24} fill="black" className="skew-x-[10deg]" />
                </button>
            </div>
        </div>
    );
};

export default LandingPage;