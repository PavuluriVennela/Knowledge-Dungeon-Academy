import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  HelpCircle, 
  Send, 
  X, 
  Bot, 
  ArrowRight, 
  Compass, 
  AlertCircle, 
  BookOpen, 
  Coins, 
  Trophy, 
  Loader2 
} from "lucide-react";
import { PlayerState, UserCredentials } from "../types";

// Helpful pre-defined answers to act as beautiful fallbacks and high-speed local mock solutions 
// if the Gemini API key is not configured yet. This ensures a flawless user experience.
interface Message {
  role: "user" | "model";
  text: string;
}

interface MasterDungeonBotProps {
  playerState: PlayerState;
  user: UserCredentials | null;
  playerScore: number;
}

export default function MasterDungeonBot({ playerState, user, playerScore }: MasterDungeonBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Message[]>([
    {
      role: "model",
      text: "Greetings, scribe! I am the Master of Dungeon, guardian of these logical corridors. My mind holds the compilation keys to all binary mysteries.\n\nAsk me to **explain current questions**, **clarify abstract concepts**, or **guide your next moves** in our academy!"
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Auto scroll to latest chats
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, isOpen]);

  // Context gathering helpers
  const getContext = () => {
    const w = window as any;
    return {
      stats: playerState.stats,
      completedLevels: playerState.completedLevels || [],
      user: user,
      battle: w.activeQuestionText ? {
        questionText: w.activeQuestionText,
        options: w.activeQuestionOptions || [],
        explanation: w.activeQuestionExplanation || "",
        topic: w.activeCourseTitle || "",
        level: w.activeLevelTitle || ""
      } : null
    };
  };

  const handleSendMessage = async (textToSend?: string) => {
    const rawInput = textToSend || message;
    if (!rawInput.trim() || isLoading) return;

    const userMessage: Message = { role: "user", text: rawInput };
    setChatHistory(prev => [...prev, userMessage]);
    
    if (!textToSend) {
      setMessage("");
    }
    
    setIsLoading(true);
    setApiError(null);

    const context = getContext();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: rawInput,
          history: chatHistory,
          context: context
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to contact the Master of the Dungeon.");
      }

      setChatHistory(prev => [...prev, { role: "model", text: data.text }]);
    } catch (err: any) {
      console.warn("Failed to retrieve live Gemini AI answer:", err.message);
      
      // Setup detailed fallback replies based on what they clicked or asked
      let fallbackReply = "The magic link is currently severed. Scribe, make sure you configure your **GEMINI_API_KEY** in **Settings > Secrets** so we can form a true cognitive connection!";
      
      const lower = rawInput.toLowerCase();
      if (lower.includes("explain") && context.battle) {
        fallbackReply = `✨ **Master of Dungeon Explanation Sigil (Offline Hint)** ✨\n\nYou are tackling a challenge in the room **${context.battle.level}** under the **${context.battle.topic}** sector.\n\n**The Quest:** "${context.battle.questionText}"\n\n**My Academic Sage Advice:**\n- Read the options carefully. Consider how the compiler evaluates operations in memory from top to bottom.\n- Think about core syntax specifications and pointer scopes.\n- Remember: If you make custom mistakes, they cause structural feedback, but your Knight's Shield (available in the gold shop) or healers can absorb combat setbacks!\n\n*(Deploy your GEMINI_API_KEY in the platform's secret settings to receive deep interactive dynamic AI answers!)*`;
      } else if (lower.includes("next") || lower.includes("guild") || lower.includes("guide")) {
        const hasGold = playerState.stats.gold >= 70;
        const lowHp = playerState.stats.hp < 40;
        
        fallbackReply = `🔮 **Atlas of the Academy (Offline Pathfinding)** 🔮\n\nLooking at your statistics, apprentice:\n- **Current Level:** Level ${playerState.stats.level} (XP: ${playerState.stats.xp}/${playerState.stats.xpToNextLevel})\n- **Loot Pouches:** ${playerState.stats.gold} Gold coins\n\n**My Recommended Quest Path:**\n1. ${lowHp ? "⚠️ **Restoration Needed:** Your health pool is depleted. Visit the **Shop** page and drink a health potion or equip equipment!" : "🧭 **Enter Solo Corridors:** Click **Campaign Map** and challenge unlocked topic corridors."}\n2. ${hasGold ? "🛒 **Spend Excess Gold:** Head over to the **Arcane Shop** and purchase passive upgrades like the Spangled Boots or Knight's Shield to strengthen your dungeon battles!" : "🏆 **Hone Understanding:** Earn more gold by solving logic barriers correctly in one go."}\n3. 🌐 **Co-Op Lobby:** Click **Co-Op Dungeon Raids** to launch team raids along with automated classmates against difficult bosses!\n\n*(Configure GEMINI_API_KEY in Secrets for customized real-time AI training!)*`;
      } else if (lower.includes("topic") && context.battle) {
        fallbackReply = `📜 **Theoretical Overview: ${context.battle.topic}** 📜\n\nThis dungeon sector tests your comprehension of foundational architectural concepts.\n- **Theoretical foundation:** This module challenges you to think mathematically and check runtime behavior, stack processes, and compiler bindings.\n- **Crucial tip:** In logical processes, recursive queries require rigid terminal baselines to prevent stack leaks.\n\n*(Summon the full power of Gemini by supplying your GEMINI_API_KEY in AI Studio settings!)*`;
      }

      setChatHistory(prev => [...prev, { role: "model", text: fallbackReply }]);
      
      // Set the visual warning helper
      if (err.message && err.message.includes("GEMINI_API_KEY")) {
        setApiError("GEMINI_API_KEY is missing. Providing wise simulated offline replies.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Action triggers
  const triggerExplainQuestion = () => {
    const w = window as any;
    if (w.activeQuestionText) {
      handleSendMessage(`Explain active question: "${w.activeQuestionText}" which has options: ${JSON.stringify(w.activeQuestionOptions || [])}. Help me understand the topic conceptually but do not give me the answer outright so I can solve it!`);
    }
  };

  const triggerExplainTopic = () => {
    const w = window as any;
    if (w.activeCourseTitle) {
      handleSendMessage(`Provide a clear explanation of the topic: "${w.activeCourseTitle}" regarding level "${w.activeLevelTitle || ""}". Explain the design principles of this study area.`);
    }
  };

  const triggerNextSteps = () => {
    handleSendMessage("What should I do next? Guide me based on my current stats and cleared modules.");
  };

  const activeQuestion = (window as any).activeQuestionText;
  const activeTopic = (window as any).activeCourseTitle;

  return (
    <>
      {/* Floating Action Badge bottom-left */}
      <div className="fixed bottom-6 left-6 md:left-[280px] z-45" id="master-dungeon-assistant-widget">
        
        {/* Glowing pulsation rings */}
        {!isOpen && (
          <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-25 scale-110 pointer-events-none" />
        )}

        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setApiError(null);
          }}
          className={`relative p-4 rounded-full flex items-center justify-center shadow-2xl border transition-all ${
            isOpen 
              ? "bg-slate-900 border-rose-500/40 text-rose-400 rotate-90 scale-95 hover:bg-slate-950" 
              : "bg-indigo-600 hover:bg-indigo-500 border-indigo-400/40 text-white hover:scale-105 active:scale-95 duration-200"
          }`}
          title={isOpen ? "Close Dungeon Sagesse" : "Consult Master of Dungeon"}
          id="btn-master-dungeon-toggle"
        >
          {isOpen ? (
            <X size={20} />
          ) : (
            <div className="flex items-center gap-2 font-serif italic text-xs font-bold leading-none select-none tracking-wide px-1">
              <span className="text-lg animate-bounce">🧙‍♂️</span>
              <span className="hidden sm:inline font-sans font-extrabold uppercase tracking-widest text-[9px]">Master of Dungeon</span>
              <Sparkles size={11} className="text-amber-300 animate-pulse" />
            </div>
          )}
        </button>
      </div>

      {/* Slide-Up Chat Panel Drawer */}
      {isOpen && (
        <div 
          className="fixed bottom-24 left-6 md:left-[280px] w-[calc(100vw-3rem)] sm:w-[400px] max-h-[500px] h-[480px] bg-slate-950/95 border-2 border-indigo-500/30 rounded-3xl z-45 shadow-2xl flex flex-col overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200"
          id="master-dungeon-panel"
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-950/60 to-slate-900 border-b border-indigo-505/20 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-2xl select-none" id="master-bot-emoji">🧙‍♂️</span>
              <div>
                <h4 className="text-xs font-sans font-black text-slate-100 uppercase tracking-widest">Master of Dungeon</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  <span className="text-[9px] font-mono font-black text-indigo-400 uppercase tracking-wider">Academy Advisor AI</span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-slate-900 transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          {/* Missing API Key Warning Banner */}
          {apiError && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center gap-2 text-[10px] text-amber-300 font-mono">
              <AlertCircle size={12} className="shrink-0 text-amber-400" />
              <span className="truncate">Offline simulated replies enabled (no GEMINI_API_KEY detected).</span>
            </div>
          )}

          {/* Chat log viewport */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-800" id="master-chat-viewport">
            {chatHistory.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {msg.role === "model" && (
                  <div className="w-6 h-6 rounded-lg bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-[11px] shrink-0 font-serif select-none">
                    🧙‍♂️
                  </div>
                )}
                
                <div 
                  className={`p-3 rounded-2xl text-xs max-w-[82%] leading-relaxed ${
                    msg.role === "user" 
                      ? "bg-indigo-600 text-slate-100 font-sans" 
                      : "bg-[#0A0A0C] border border-slate-900 text-slate-300 whitespace-pre-wrap font-sans"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-2.5 items-center">
                <div className="w-6 h-6 rounded-lg bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-[11px] shrink-0 select-none">
                  🧙‍♂️
                </div>
                <div className="bg-[#0A0A0C] border border-slate-900 p-3 rounded-2xl text-[10px] text-slate-400 font-mono flex items-center gap-2">
                  <Loader2 size={12} className="animate-spin text-indigo-400" />
                  <span>The Dungeon Master is consulting academic codex archives...</span>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Sage Quick Actions Drawer */}
          <div className="p-3 border-t border-slate-900 bg-slate-950 flex flex-wrap gap-2 text-[10px] select-none shrink-0">
            {activeQuestion ? (
              <button
                onClick={triggerExplainQuestion}
                disabled={isLoading}
                className="bg-indigo-505/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition font-mono font-bold"
              >
                <HelpCircle size={11} className="text-indigo-400" />
                Explain Current Quest
              </button>
            ) : null}

            {activeTopic ? (
              <button
                onClick={triggerExplainTopic}
                disabled={isLoading}
                className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition font-mono font-bold"
              >
                <BookOpen size={11} className="text-emerald-400" />
                Explain "{activeTopic}" Topic
              </button>
            ) : null}

            <button
              onClick={triggerNextSteps}
              disabled={isLoading}
              className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition font-mono font-bold"
            >
              <Compass size={11} className="text-amber-400" />
              What should I do next?
            </button>
          </div>

          {/* Footer Input Form */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-slate-900 bg-[#060608] flex items-center gap-2 shrink-0"
            id="form-master-dungeon-chat"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={isLoading ? "Please wait..." : "Ask the Dungeon Academy Dean..."}
              disabled={isLoading}
              className="flex-1 bg-[#0A0A0C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition font-sans"
            />
            
            <button
              type="submit"
              disabled={!message.trim() || isLoading}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-slate-900 disabled:text-slate-600 transition flex items-center justify-center shrink-0"
              id="btn-submit-sage-chat"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
