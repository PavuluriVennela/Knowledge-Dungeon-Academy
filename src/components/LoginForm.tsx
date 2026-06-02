import React, { useState } from "react";
import { UserCredentials } from "../types";
import { 
  Key, 
  Sparkles, 
  ShieldAlert, 
  HelpCircle, 
  Lock, 
  Skull, 
  FolderLock, 
  Binary, 
  Terminal,
  Activity
} from "lucide-react";

interface LoginFormProps {
  onLoginSuccess: (credentials: UserCredentials) => void;
  initialCredentials?: UserCredentials | null;
  leaderboard?: any[];
}

export default function LoginForm({ onLoginSuccess, leaderboard = [] }: LoginFormProps) {
  const [username, setUsername] = useState("Adept Neophyte");
  const [guildClass, setGuildClass] = useState("Syntax Weaver");
  const [title, setTitle] = useState("Compiler Initiate");
  const [avatar, setAvatar] = useState("🧙‍♂️");
  const [password, setPassword] = useState("compiler101");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-fill other fields if checking existing local users on name blur or input change
  const handleNameInput = (nameVal: string) => {
    setUsername(nameVal);
    
    // Check if we can pre-populate class, title, avatar for the user (convenience fallback)
    const cleanKey = nameVal.trim().toLowerCase();
    if (!cleanKey) return;

    const savedAccounts = localStorage.getItem("dungeon_academy_user_accounts");
    if (savedAccounts) {
      try {
        const accounts = JSON.parse(savedAccounts);
        const match = accounts[cleanKey];
        if (match && match.credentials) {
          setGuildClass(match.credentials.guildClass || "Syntax Weaver");
          setTitle(match.credentials.title || "Compiler Initiate");
          setAvatar(match.credentials.avatar || "🧙‍♂️");
        }
      } catch (e) {
        // ignore
      }
    }
  };

  // Styled selection elements
  const AVAILABLE_CLASSES = [
    "Syntax Weaver",
    "Logic Knight",
    "Memory Warden",
    "Recursion Druid",
    "Compiler Alchemist",
    "Systems Arch-Mage"
  ];

  const AVAILABLE_TITLES = [
    "Compiler Initiate",
    "Lvl 14 Apprentice",
    "Adept Scribe",
    "Grand archivist",
    "Vault Guardian",
    "Quantum Explorer"
  ];

  const AVAILABLE_AVATARS = [
    { glyph: "🧙‍♂️", label: "Wizard" },
    { glyph: "🧝‍♀️", label: "Elf" },
    { glyph: "🥷", label: "Shadow" },
    { glyph: "🐉", label: "Dragon" },
    { glyph: "🤖", label: "Automaton" },
    { glyph: "👾", label: "Alien Sprite" },
    { glyph: "⚡", label: "Quantum Bolt" },
    { glyph: "🦁", label: "Guardian Cat" }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = username.trim();
    if (!trimmedName) {
      setErrorMsg("Scribe Mage requires a name to unlock the repository.");
      return;
    }

    if (trimmedName.length < 3) {
      setErrorMsg("Scribe name is too short; minimum length is 3 symbols.");
      return;
    }

    if (!password) {
      setErrorMsg("Password credentials cannot be blank.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      // 1. Check local simulated multi-user account database
      const savedAccountsStr = localStorage.getItem("dungeon_academy_user_accounts");
      let localAccounts: Record<string, any> = {};
      if (savedAccountsStr) {
        try {
          localAccounts = JSON.parse(savedAccountsStr);
        } catch (e) {
          // ignore
        }
      }

      const cleanKey = trimmedName.toLowerCase();
      const localMatch = localAccounts[cleanKey];

      // 2. Check live online scoreboard records of other scribes
      const liveMatch = leaderboard.find(
        (p) => p.name.toLowerCase() === cleanKey
      );

      // Verify passwords if any matching credentials exist
      if (localMatch && localMatch.credentials) {
        const expected = localMatch.credentials.password || "";
        if (expected && password !== expected) {
          setErrorMsg("Passcode mismatch! The Vault remains sealed. Correct credentials are required for this Scribe name.");
          setIsSubmitting(false);
          return;
        }
      } else if (liveMatch) {
        const expected = liveMatch.password || "";
        if (expected && password !== expected) {
          setErrorMsg("Passcode mismatch! The Vault remains sealed. Correct credentials are required for this Scribe name.");
          setIsSubmitting(false);
          return;
        }
      }

      // If user logs in with an existing account, reuse their credentials
      const finalClass = (localMatch && localMatch.credentials?.guildClass) || guildClass;
      const finalTitle = (localMatch && localMatch.credentials?.title) || title;
      const finalAvatar = (localMatch && localMatch.credentials?.avatar) || avatar;

      setIsSubmitting(false);
      onLoginSuccess({
        username: trimmedName,
        password: password, // Keep the secure reference key
        guildClass: finalClass,
        avatar: finalAvatar,
        title: finalTitle,
        lastLogin: new Date().toLocaleTimeString()
      });
    }, 850);
  };

  return (
    <div className="max-w-md mx-auto my-12 p-8 bg-[#0C0C0F] border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden" id="magic-login-card">
      
      {/* Decorative magical border highlights from the theme */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-amber-600 via-indigo-600 to-emerald-600" />
      <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-6 -mb-6 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />

      {/* Decorative top circular pattern */}
      <div className="absolute inset-0 opacity-[0.03] dot-pattern pointer-events-none" />

      <div className="text-center space-y-2 mb-6 relative z-10">
        <div className="w-14 h-14 mx-auto bg-amber-600/10 border-2 border-amber-600/80 rounded flex items-center justify-center shadow-lg shadow-amber-900/20 mb-3 rotate-45 group">
          <div className="w-6 h-6 bg-[#0A0A0B] rounded-sm rotate-45 flex items-center justify-center text-amber-500">
            <span className="text-xs font-mono font-black select-none">🧙</span>
          </div>
        </div>

        <h2 className="text-2xl font-serif italic text-slate-100 uppercase tracking-tight">Vault Credentials Authorization</h2>
        <p className="text-xs text-slate-450 font-sans leading-relaxed">
          Access the <span className="text-slate-350 font-mono">Archives of the Lost Compiler</span> catalog sequence.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10" id="login-submission-structure">
        {errorMsg && (
          <div className="p-3.5 bg-rose-950/40 border border-rose-500/30 rounded-xl text-xs text-rose-350 flex items-start gap-2.5 animate-pulse" id="login-error-log">
            <ShieldAlert size={16} className="text-rose-500 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Username field */}
        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">Apprentice Name</label>
          <div className="relative">
            <input 
              type="text" 
              value={username}
              onChange={(e) => handleNameInput(e.target.value)}
              placeholder="e.g. Adept Scribe"
              className="w-full bg-[#0A0A0B] border border-slate-800 rounded-xl px-4 py-2.5 pl-10 text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-sans"
              id="field-username"
            />
            <Activity className="absolute left-3.5 top-3.5 text-slate-500" size={13} />
          </div>
        </div>

        {/* Secret vault pass */}
        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">Vault Security Passcode</label>
          <div className="relative">
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#0A0A0B] border border-slate-800 rounded-xl px-4 py-2.5 pl-10 text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono"
              id="field-password"
            />
            <Lock className="absolute left-3.5 top-3.5 text-slate-500" size={13} />
          </div>
        </div>

        {/* Subclass/Specialty config */}
        <div className="grid grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">Scribe Specialty</label>
            <select
              value={guildClass}
              onChange={(e) => setGuildClass(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 text-xs outline-none focus:border-indigo-500 scrollbar-none font-sans"
              id="field-guild-class"
            >
              {AVAILABLE_CLASSES.map((cls) => (
                <option key={cls} value={cls} className="bg-[#0C0C0F]">{cls}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">Academic title</label>
            <select
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 text-xs outline-none focus:border-indigo-500 scrollbar-none font-sans"
              id="field-title"
            >
              {AVAILABLE_TITLES.map((t) => (
                <option key={t} value={t} className="bg-[#0C0C0F]">{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Selector for beautiful Emojis */}
        <div className="space-y-2 pt-2">
          <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold text-center">Resonance Glyph (Avatar)</label>
          <div className="grid grid-cols-4 gap-2.5" id="glyph-grid-picker">
            {AVAILABLE_AVATARS.map((av) => (
              <button
                type="button"
                key={av.glyph}
                onClick={() => setAvatar(av.glyph)}
                className={`p-2.5 border rounded-xl text-xl flex items-center justify-center transition-all ${
                  avatar === av.glyph
                    ? "bg-slate-900 border-indigo-500 scale-105 shadow-md shadow-indigo-550/10 text-slate-200"
                    : "bg-[#0A0A0B] border-slate-850 hover:bg-slate-900/40 text-slate-500"
                }`}
                title={av.label}
              >
                {av.glyph}
              </button>
            ))}
          </div>
        </div>

        {/* Tips section */}
        <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl text-[10px] text-slate-450 leading-normal flex items-start gap-2.5">
          <FolderLock className="text-amber-500 shrink-0 mt-0.5" size={13} />
          <span>Entering real-time database identifiers. Your authentication details will survive reload procedures via localStorage locks.</span>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-slate-50 font-sans font-bold text-xs uppercase tracking-widest rounded-xl transition duration-200 shadow-[0_0_15px_rgba(217,119,6,0.15)] flex items-center justify-center gap-2 mt-4"
          id="btn-login-submit"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-902 border-t-transparent rounded-full animate-spin shrink-0" />
              <span>Verifying Sigils...</span>
            </>
          ) : (
            <>
              <Key size={14} />
              <span>Unlock Archive Portal</span>
            </>
          )}
        </button>

      </form>

    </div>
  );
}
