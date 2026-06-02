import { LeaderboardEntry, PlayerState, UserCredentials } from "../types";
import React, { useState, useEffect } from "react";
import { 
  Award, 
  Trophy, 
  Users, 
  Zap, 
  Coins, 
  Search,
  Trash2,
  RefreshCw,
  Sword,
  TrendingUp,
  Clock,
  Sparkles,
  CheckCircle,
  XCircle,
  HelpCircle,
  Shield,
  Layers,
  ChevronRight,
  Flame,
  ArrowRight
} from "lucide-react";

interface LeaderboardPanelProps {
  leaderboard: LeaderboardEntry[];
  playerScore: number;
  setPlayerScore: React.Dispatch<React.SetStateAction<number>>;
  user: UserCredentials | null;
  playerState: PlayerState;
  setPlayerState: React.Dispatch<React.SetStateAction<PlayerState>>;
  leaderboardCleared: boolean;
  onToggleClearStandings: () => void;
}

const AVAILABLE_CLASSES = [
  "Syntax Weaver",
  "Logic Knight",
  "Memory Warden",
  "Recursion Druid",
  "Compiler Alchemist",
  "Systems Arch-Mage"
];

// Duel Riddles Collection to enrich dynamic gamification with excellent academic challenges
interface DuelRiddle {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DUEL_RIDDLES: DuelRiddle[] = [
  {
    question: "What is the average case search complexity of a hash table with good hashing?",
    options: ["O(1) Constant", "O(log N) Logarithmic", "O(N) Linear", "O(N log N) Linearithmic"],
    correctIndex: 0,
    explanation: "With optimal bucket hashes, lookups access keys directly in average constant lookup time, i.e. O(1)."
  },
  {
    question: "Which memory segment stores active internal execution frames and compiler variables?",
    options: ["Persistent Disk", "The Execution Heap", "The Execution Stack", "Shared Network Sockets"],
    correctIndex: 2,
    explanation: "Local frames, compiler links, and function primitive declarations reside sequentially on the thread Stack."
  },
  {
    question: "What danger represents a double-free bug in low-level languages like C++?",
    options: ["The processor cache restarts", "Memory leak from uncleared allocations", "Undefined system behavior or memory corruption", "A strict network socket block"],
    correctIndex: 2,
    explanation: "Freeing the exact same pointer reference twice can corrupt internal allocator lists, triggering heavy memory issues."
  },
  {
    question: "In asynchronous multi-threaded setups, what causes a 'Race Condition'?",
    options: ["One thread runs significantly faster than other cores", "Multiple threads modify shared variables concurrently without proper mutex locks", "The processor shuts down due to high temperature spikes", "Memory capacity limits are exceeded"],
    correctIndex: 1,
    explanation: "Unsychronized parallel writing blocks to identical memory scopes disrupt standard sequences, causing unpredictable state spikes."
  },
  {
    question: "What is the primary characteristic of strict REST API idempotent methods like GET or PUT?",
    options: ["Making duplicate identical calls yields the exact same side effects as a single transaction", "They execute faster with each iterative request", "They bypass normal server authentication protocols", "They automatically purge heap memory arrays"],
    correctIndex: 0,
    explanation: "Idempotent endpoints produce matching server structures, regardless of whether you hit them once or multiple times consecutively."
  }
];

export default function LeaderboardPanel({ 
  leaderboard, 
  playerScore, 
  setPlayerScore,
  user, 
  playerState,
  setPlayerState,
  leaderboardCleared,
  onToggleClearStandings
}: LeaderboardPanelProps) {
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClassFilter, setSelectedClassFilter] = useState("all");
  const [activeSubTab, setActiveSubTab] = useState<"points" | "gold" | "clash">("points");

  // Duel State
  const [activeDuelCompetitor, setActiveDuelCompetitor] = useState<any | null>(null);
  const [selectedDuelRiddle, setSelectedDuelRiddle] = useState<DuelRiddle | null>(null);
  const [selectedDuelOption, setSelectedDuelOption] = useState<number | null>(null);
  const [duelIsFinished, setDuelIsFinished] = useState(false);
  const [duelIsCorrect, setDuelIsCorrect] = useState(false);
  const [streakCount, setStreakCount] = useState(0);

  // Time remaining tracker for simulated compilation season
  const [timeRemaining, setTimeRemaining] = useState("5d 14h 22m");

  useEffect(() => {
    // Elegant countdown tick setup
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        const parts = prev.match(/(\d+)d\s+(\d+)h\s+(\d+)m/);
        if (parts) {
          let d = parseInt(parts[1]);
          let h = parseInt(parts[2]);
          let m = parseInt(parts[3]) - 1;
          if (m < 0) {
            m = 59;
            h -= 1;
            if (h < 0) {
              h = 23;
              d -= 1;
              if (d < 0) { d = 7; }
            }
          }
          return `${d}d ${h}h ${m}m`;
        }
        return "4d 12h 10m";
      });
    }, 60000); // Ticks every minute to preserve bandwidth and resources
    return () => clearInterval(interval);
  }, []);

  // Parse list, assigning rank sequence based on active sorting choice
  const getSortedListForTab = () => {
    const rawList = leaderboard.map(item => {
      const mockedGold = item.isPlayer 
        ? playerState.stats.gold 
        : Math.max(20, Math.floor(item.score * 0.45) + (parseInt(item.id.slice(0, 3) || "5", 10) || 5) % 150);
      return {
        ...item,
        goldSort: mockedGold
      };
    });
    
    if (activeSubTab === "gold") {
      rawList.sort((a, b) => b.goldSort - a.goldSort);
    } else {
      rawList.sort((a, b) => b.score - a.score);
    }

    return rawList.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  };

  const rankedList = getSortedListForTab();

  // Find user's standing placement
  const userRankIndex = rankedList.findIndex(item => item.isPlayer);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : 12;
  const totalCompetitorsCount = rankedList.length || 1;
  const rankPercentile = (userRank / totalCompetitorsCount) * 100;

  // Assign user tier status certificates based on percentile brackets
  const getUserRankTier = () => {
    if (userRank <= 1) return { title: "Dungeon Arch-Dean 🔮", color: "text-amber-400 border-amber-500/30 bg-amber-500/10", tier: "Crown" };
    if (userRank <= 3) return { title: "Immortal Architect 🛡️", color: "text-yellow-405 border-yellow-500/30 bg-yellow-500/10", tier: "Immortal" };
    if (rankPercentile <= 15) return { title: "Sect Master Sage 🧙‍♂️", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", tier: "Sage" };
    if (rankPercentile <= 40) return { title: "Professional Debugger ⚡", color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5", tier: "Specialist" };
    return { title: "Junior Compiler Cadet ⚔️", color: "text-slate-400 border-slate-700 bg-slate-950/40", tier: "Cadet" };
  };

  const currentTierInfo = getUserRankTier();

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1: return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case 2: return "bg-slate-300/10 text-slate-300 border-slate-300/20";
      case 3: return "bg-orange-600/10 text-orange-400 border-orange-500/35";
      default: return "bg-slate-950/60 text-slate-500 border-slate-800/80";
    }
  };

  // Filter individual player records based on search and selected class
  const filteredIndividuals = rankedList.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (item.class || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesClass = selectedClassFilter === "all" || 
                         (item.class || "").toLowerCase().includes(selectedClassFilter.toLowerCase());
    
    return matchesSearch && matchesClass;
  });

  // Aggregate Specialty Class scores for Clash Division statistics
  const getClassClashRatings = () => {
    const aggregates: Record<string, { total: number; count: number; avatar: string }> = {};
    
    // Seed avatars relative to speciality themes
    const avatars: Record<string, string> = {
      "Syntax Weaver": "🕸️",
      "Logic Knight": "🛡️",
      "Memory Warden": "🔋",
      "Recursion Druid": "🌱",
      "Compiler Alchemist": "🧪",
      "Systems Arch-Mage": "🌌"
    };

    AVAILABLE_CLASSES.forEach(c => {
      aggregates[c] = { total: 0, count: 0, avatar: avatars[c] || "📜" };
    });

    leaderboard.forEach(entry => {
      const cls = entry.class || "Syntax Weaver";
      if (aggregates[cls]) {
        aggregates[cls].total += entry.score;
        aggregates[cls].count += 1;
      }
    });

    return Object.entries(aggregates).map(([className, data]) => {
      const averageVal = data.count > 0 ? Math.round(data.total / data.count) : 0;
      return {
        className,
        totalScore: data.total,
        average: averageVal,
        count: data.count,
        avatar: data.avatar
      };
    }).sort((a, b) => b.totalScore - a.totalScore);
  };

  const classClashesList = getClassClashRatings();
  const highestClashTotal = Math.max(...classClashesList.map(c => c.totalScore), 1);

  // Triggering the Rival Duel
  const handleInitiateDuel = (competitor: any) => {
    // Draw a random educational riddle
    const idx = Math.floor(Math.random() * DUEL_RIDDLES.length);
    setSelectedDuelRiddle(DUEL_RIDDLES[idx]);
    setActiveDuelCompetitor(competitor);
    setSelectedDuelOption(null);
    setDuelIsFinished(false);
    setDuelIsCorrect(false);
  };

  const handleEvaluateDuelAnswer = (optionIdx: number) => {
    if (!selectedDuelRiddle || duelIsFinished) return;
    setSelectedDuelOption(optionIdx);
    setDuelIsFinished(true);

    const isCorrectChoice = optionIdx === selectedDuelRiddle.correctIndex;
    setDuelIsCorrect(isCorrectChoice);

    if (isCorrectChoice) {
      setStreakCount(prev => prev + 1);
      
      // Award playerScore and gold
      const goldReward = 20;
      const pointsReward = 15;

      setPlayerScore(prev => prev + pointsReward);
      setPlayerState(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          gold: prev.stats.gold + goldReward
        }
      }));
    } else {
      setStreakCount(0);
      // Optional minimal damage to pride, e.g. lose 5 gold
      setPlayerState(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          gold: Math.max(0, prev.stats.gold - 5)
        }
      }));
    }
  };

  return (
    <div className="space-y-6" id="dungeon-leaderboard-tab">
      
      {/* 1. Dynamic Narrative Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950/20 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-3xl flex flex-col lg:flex-row items-center justify-between shadow-2xl relative overflow-hidden epic-glow-emerald">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-6 -mb-6 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center space-x-4 relative z-10 w-full lg:w-auto">
          <div className="p-4 bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 rounded-2xl text-indigo-400 border border-indigo-500/30 shadow-xl shrink-0">
            <Trophy size={30} className="text-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif italic text-slate-100 text-xl font-extrabold tracking-wide uppercase">Academy Hall of Standings</h3>
              <span className="text-[9px] uppercase tracking-widest bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 px-2 py-0.5 rounded-full font-mono font-bold">Season 6</span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-1 leading-relaxed max-w-[500px]">
              Engage with other dynamic scholars across study branches. Toggle different sorting registers, view aggregate specialty battles, or engage nearby rivals in direct syntax duels!
            </p>
          </div>
        </div>

        {/* 2. Visual Status Certificate & Estimated Prizes */}
        <div className="mt-4 lg:mt-0 flex flex-wrap items-center gap-4 text-xs font-mono relative z-10 w-full lg:w-auto border-t lg:border-t-0 border-slate-800/80 pt-4 lg:pt-0">
          
          <div className="flex items-center gap-3 bg-slate-950/60 border border-slate-850 p-3 rounded-2xl shrink-0">
            <Clock size={16} className="text-indigo-400" />
            <div>
              <span className="block text-[8px] uppercase text-slate-500 tracking-wider">Tournament Reset In</span>
              <strong className="text-slate-200 text-xs tracking-tight">{timeRemaining}</strong>
            </div>
          </div>

          <div className={`p-3 rounded-2xl border flex items-center gap-2.5 shrink-0 ${currentTierInfo.color}`}>
            <span className="text-xl select-none">🏆</span>
            <div>
              <span className="block text-[8px] uppercase text-slate-500 tracking-wider">Your Standing Bracket ({userRank} of {totalCompetitorsCount})</span>
              <strong className="text-xs block mt-0.5">{currentTierInfo.title}</strong>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Register Category Selectors */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/60 pb-1" id="score-sort-metric-nav">
        
        <button 
          onClick={() => {
            setActiveSubTab("points");
            setSearchTerm("");
          }}
          className={`px-4 py-2 text-xs font-sans font-bold flex items-center gap-2 border-b-2 rounded-t-xl transition-all ${
            activeSubTab === "points" 
              ? "border-indigo-500 text-indigo-400 bg-indigo-505/5" 
              : "border-transparent text-slate-405 hover:text-slate-202 hover:bg-slate-900/40"
          }`}
        >
          <Zap size={14} />
          Points Ladder
        </button>

        <button 
          onClick={() => {
            setActiveSubTab("gold");
            setSearchTerm("");
          }}
          className={`px-4 py-2 text-xs font-sans font-bold flex items-center gap-2 border-b-2 rounded-t-xl transition-all ${
            activeSubTab === "gold" 
              ? "border-amber-500 text-amber-400 bg-amber-500/5" 
              : "border-transparent text-slate-405 hover:text-slate-250 hover:bg-slate-900/40"
          }`}
        >
          <Coins size={14} />
          Treasure Hoarders
        </button>

        <button 
          onClick={() => {
            setActiveSubTab("clash");
            setSearchTerm("");
          }}
          className={`px-4 py-2 text-xs font-sans font-bold flex items-center gap-2 border-b-2 rounded-t-xl transition-all ${
            activeSubTab === "clash" 
              ? "border-rose-500 text-rose-400 bg-rose-500/5" 
              : "border-transparent text-slate-405 hover:text-slate-250 hover:bg-slate-900/40"
          }`}
        >
          <Sword size={14} />
          Specialty Clashtrack
        </button>

      </div>

      {/* Specialty Clash Tab Rendering */}
      {activeSubTab === "clash" ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          
          <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-3xl space-y-3">
            <div>
              <h4 className="font-serif italic text-sm text-slate-100 flex items-center gap-2">
                <Layers size={15} className="text-indigo-400" />
                Aggregated Class Division War
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-0.5">
                Which curriculum discipline boasts the sharpest brains? Compiling total performance points of all active participants under specified specialties.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {classClashesList.map((cls, idx) => {
                const filledPercent = Math.min(100, Math.round((cls.totalScore / highestClashTotal) * 100));
                const userIsInClass = user?.guildClass === cls.className;

                return (
                  <div 
                    key={cls.className} 
                    className={`p-4 rounded-2xl border relative overflow-hidden transition-all ${
                      userIsInClass 
                        ? "bg-indigo-500/5 border-indigo-500/40 ring-1 ring-indigo-500/20" 
                        : "bg-slate-950/20 border-slate-850/80"
                    }`}
                  >
                    {/* Position Label badge */}
                    <div className="absolute top-2.5 right-3 text-[9px] font-mono uppercase bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-md font-bold text-slate-400 flex items-center gap-1">
                      <span>Division #{idx + 1}</span>
                      {userIsInClass && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />}
                    </div>

                    <div className="flex items-center space-x-3.5">
                      <span className="text-3xl select-none shrink-0">{cls.avatar}</span>
                      <div className="min-w-0 flex-1 pr-12">
                        <h5 className="font-sans font-black text-xs text-slate-200 flex items-center gap-1.5 truncate">
                          <span>{cls.className}</span>
                          {userIsInClass && (
                            <span className="text-[7.5px] uppercase bg-indigo-500 text-white rounded font-mono font-black px-1.5 py-0.5 tracking-wider shrink-0">Your Branch</span>
                          )}
                        </h5>
                        <p className="text-[10px] text-slate-500 mt-1 font-mono">{cls.count} registered scholars participating</p>
                      </div>
                    </div>

                    {/* Progress Bar comparing points */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                        <span>Total Power Score</span>
                        <strong className="text-slate-200">{cls.totalScore.toLocaleString()} PTS</strong>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full border border-slate-850 overflow-hidden relative">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            idx === 0 
                              ? "bg-gradient-to-r from-amber-505 to-emerald-400" 
                              : "bg-gradient-to-r from-indigo-500 to-indigo-400"
                          }`}
                          style={{ width: `${filledPercent}%` }}
                        />
                      </div>
                      <div className="text-right text-[8.5px] text-slate-500 font-mono">
                        Avg Point Weight: <span className="text-indigo-400 font-black">{cls.average} PTS / Scholar</span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850/60 text-center text-xs font-sans text-slate-400 max-w-xl mx-auto space-y-2">
            <span className="text-xl select-none block">🎭</span>
            <p className="italic">"Weave, compile, defend. In logic we trust, under compiler flags we stand."</p>
            <p className="text-[10px] font-mono text-slate-500">Every single point you score during campaigns or boss levels strengthens your division's war effort dynamically!</p>
          </div>

        </div>
      ) : (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          
          {/* Top Control Filters & Competitors Cleanup action */}
          <div className="bg-[#080d0b]/80 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-3 shadow-lg justify-between items-center" id="hall-of-fame-controls">
            
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <input 
                type="text"
                placeholder={activeSubTab === "gold" ? "Search gold hoarders..." : "Search scribe names..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#030504] border border-slate-800 rounded-xl px-3.5 py-2 pl-9 text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-sans"
              />
              <Search className="absolute left-3 top-3 text-slate-500" size={13} />
            </div>

            {/* Specialty class filter & competitors trigger */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-end">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 hidden md:inline">Scribe Class:</span>
                <select
                  value={selectedClassFilter}
                  onChange={(e) => setSelectedClassFilter(e.target.value)}
                  className="bg-[#030504] border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-xs focus:border-indigo-500 outline-none w-full sm:w-auto font-sans"
                >
                  <option value="all">All Specialties</option>
                  {AVAILABLE_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={onToggleClearStandings}
                className={`w-full sm:w-auto px-3.5 py-2 font-mono text-[10px] font-extrabold uppercase tracking-widest rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                  leaderboardCleared
                    ? "bg-amber-600/10 hover:bg-amber-500/20 border-amber-500/30 text-amber-300"
                    : "bg-rose-950/25 hover:bg-rose-900/30 border-rose-800/40 text-rose-400"
                }`}
                title={leaderboardCleared ? "Load other scribe competitors back" : "Wipe out competitor rosters"}
              >
                {leaderboardCleared ? (
                  <>
                    <RefreshCw size={11} />
                    Restore Competitors
                  </>
                ) : (
                  <>
                    <Trash2 size={11} />
                    Clear Rankings
                  </>
                )}
              </button>
            </div>

          </div>

          {/* 4. Highlight Podium Frame for the Top 3 inside active metric */}
          {searchTerm === "" && selectedClassFilter === "all" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3" id="hall-of-fame-podium-bracket">
              
              {/* Rank 2 Podium Card */}
              {rankedList[1] && (
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl text-center flex flex-col justify-between relative md:order-1 order-2 mt-4 md:mt-8 shadow-md">
                  <div className="absolute top-3 left-4 text-[9px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-slate-300/10 text-slate-300 border border-slate-300/20 font-bold">
                    2nd Place Silver
                  </div>
                  <div className="py-2">
                    <span className="text-4xl block mt-2 select-none">{rankedList[1].avatar}</span>
                    <h4 className="font-sans font-bold text-slate-100 mt-2.5 truncate flex items-center justify-center gap-1.5">
                      <span className="truncate">{rankedList[1].name}</span>
                      {rankedList[1].isPlayer && <span className="text-[8px] bg-indigo-500 text-white rounded px-1.5 py-0.5 font-bold uppercase shrink-0">YOU</span>}
                    </h4>
                    <p className="text-[10px] text-indigo-400 font-mono mt-0.5">{rankedList[1].class}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/40 flex flex-col items-center justify-center space-y-1">
                    <div className="text-sm font-mono text-slate-300 flex items-center gap-1.5 font-black">
                      <Trophy size={14} className="text-slate-300" />
                      {activeSubTab === "gold" ? `${rankedList[1].goldSort} G` : `${rankedList[1].score} PTS`}
                    </div>
                    
                    {/* Action Duel triggers */}
                    {!rankedList[1].isPlayer && (
                      <button
                        onClick={() => handleInitiateDuel(rankedList[1])}
                        className="text-[9px] font-mono font-black uppercase text-indigo-400 hover:text-indigo-305 flex items-center gap-1.5 pt-1.5 border border-transparent hover:border-indigo-500/20 px-2.5 py-1 rounded-lg"
                      >
                        <Sword size={11} className="text-indigo-455 animate-bounce" />
                        Duel Dueliste
                      </button>
                    )}
                  </div>

                </div>
              )}

              {/* Rank 1 Podium Card */}
              {rankedList[0] && (
                <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/20 border-2 border-yellow-500/80 p-6 rounded-3xl text-center flex flex-col justify-between relative md:order-2 order-1 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/5 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-sans font-black text-[9px] px-4 py-0.5 rounded-full tracking-widest uppercase">
                    RANK 1 Champion
                  </div>
                  <div className="py-4">
                    <span className="text-6xl block mt-1 select-none animate-pulse">{rankedList[0].avatar}</span>
                    <h4 className="font-sans font-black text-slate-100 text-base mt-2.5 truncate flex items-center justify-center gap-1.5">
                      <span className="truncate">{rankedList[0].name}</span>
                      {rankedList[0].isPlayer ? (
                        <span className="text-[8px] bg-indigo-500 text-white rounded px-1.5 py-0.5 font-bold uppercase shrink-0">YOU</span>
                      ) : (
                        <span className="shrink-0">👑</span>
                      )}
                    </h4>
                    <p className="text-[11px] text-yellow-505 font-mono mt-0.5 uppercase tracking-wider font-bold">{rankedList[0].class}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/60 flex flex-col items-center justify-center space-y-1.5">
                    <div className="text-base font-mono text-yellow-505 flex items-center gap-1.5 font-black">
                      <Trophy size={16} className="text-yellow-500 animate-bounce" />
                      {activeSubTab === "gold" ? `${rankedList[0].goldSort} G` : `${rankedList[0].score} PTS`}
                    </div>

                    {!rankedList[0].isPlayer && (
                      <button
                        onClick={() => handleInitiateDuel(rankedList[0])}
                        className="text-[9px] font-mono font-black uppercase text-yellow-555 hover:text-yellow-300 flex items-center gap-1.5 border border-yellow-500/20 px-3 py-1 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 transition duration-150"
                      >
                        <Sword size={11} className="text-yellow-400 animate-bounce" />
                        Duel the Champion
                      </button>
                    )}
                  </div>

                </div>
              )}

              {/* Rank 3 Podium Card */}
              {rankedList[2] && (
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl text-center flex flex-col justify-between relative md:order-3 order-3 mt-4 md:mt-12 shadow-sm">
                  <div className="absolute top-3 left-4 text-[9px] uppercase font-mono px-2 py-0.5 rounded-full bg-orange-655/10 text-orange-400 border border-orange-500/20 font-bold">
                    3rd Place Bronze
                  </div>
                  <div className="py-2">
                    <span className="text-4xl block mt-2 select-none">{rankedList[2].avatar}</span>
                    <h4 className="font-sans font-bold text-slate-100 mt-2.5 truncate flex items-center justify-center gap-1.5">
                      <span className="truncate">{rankedList[2].name}</span>
                      {rankedList[2].isPlayer && <span className="text-[8px] bg-indigo-505 text-white rounded px-1.5 py-0.5 font-bold uppercase shrink-0">YOU</span>}
                    </h4>
                    <p className="text-[10px] text-indigo-400 font-mono mt-0.5">{rankedList[2].class}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/40 flex flex-col items-center justify-center space-y-1">
                    <div className="text-sm font-mono text-orange-405 flex items-center gap-1.5 font-black">
                      <Trophy size={14} className="text-orange-500" />
                      {activeSubTab === "gold" ? `${rankedList[2].goldSort} G` : `${rankedList[2].score} PTS`}
                    </div>

                    {!rankedList[2].isPlayer && (
                      <button
                        onClick={() => handleInitiateDuel(rankedList[2])}
                        className="text-[9px] font-mono font-black uppercase text-indigo-400 hover:text-indigo-305 flex items-center gap-1.5 pt-1.5 border border-transparent hover:border-indigo-500/20 px-2.5 py-1 rounded-lg"
                      >
                        <Sword size={11} className="text-indigo-455 animate-bounce" />
                        Duel Dueliste
                      </button>
                    )}
                  </div>

                </div>
              )}

            </div>
          )}

          {/* 5. Fluid tabular ledger for other competitors list */}
          <div className="bg-[#080d0b] border border-slate-800 rounded-3xl overflow-hidden shadow-xl" id="leaderboard-remaining-table">
            
            <div className="px-6 py-4 border-b border-sidebar-slate bg-slate-950/40 flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest font-black">
              <span>Scribe Rank & Specialization</span>
              <div className="flex items-center gap-6">
                <span className="hidden sm:inline">Actions</span>
                <span>{activeSubTab === "gold" ? "Vault Treasure" : "Performance Rating"}</span>
              </div>
            </div>

            {filteredIndividuals.length === 0 ? (
              <div className="text-center py-12 text-slate-450 text-xs font-mono">
                No competitor entries found matching active filters.
              </div>
            ) : (
              <div className="divide-y divide-slate-850/50">
                {filteredIndividuals.map((item) => {
                  const isUser = item.isPlayer;

                  return (
                    <div 
                      key={item.id} 
                      className={`px-6 py-4 flex items-center justify-between text-xs font-mono transition-all duration-150 ${
                        isUser 
                          ? "bg-indigo-500/10 border-l-4 border-indigo-500/60 shadow-inner" 
                          : "hover:bg-slate-950/20"
                      }`}
                    >
                      <div className="flex items-center space-x-4 min-w-0">
                        <span className={`w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center border font-mono ${
                          getRankBadgeColor(item.rank)
                        }`}>
                          {item.rank}
                        </span>

                        <span className="text-2xl shrink-0 select-none">{item.avatar}</span>

                        <div className="truncate">
                          <span className={`font-sans font-bold leading-normal truncate flex items-center gap-1.5 ${
                            isUser ? "text-indigo-400 font-extrabold" : "text-slate-205"
                          }`}>
                            <span className="truncate">{item.name}</span>
                            {isUser && <span className="bg-indigo-500 text-white text-[8px] px-2 py-0.5 rounded font-mono font-black shrink-0 uppercase">YOU</span>}
                            {!isUser && item.isReal && (
                              <span className="bg-emerald-500/5 text-emerald-400 border border-emerald-500/20 text-[8px] px-1.5 py-0.5 rounded font-mono font-black shrink-0 inline-flex items-center gap-1 uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                LIVE
                              </span>
                            )}
                          </span>
                          
                          <div className="flex items-center gap-1.5 text-[9px] text-slate-500 truncate mt-1">
                            <span className="text-slate-500 uppercase tracking-wide">{item.class}</span>
                          </div>
                        </div>

                      </div>

                      <div className="flex items-center gap-4 sm:gap-8 shrink-0">
                        
                        {/* Duel challenge actionable link */}
                        {!isUser && (
                          <button
                            onClick={() => handleInitiateDuel(item)}
                            className="bg-indigo-500/5 hover:bg-indigo-500/15 text-[10px] font-mono text-indigo-400 hover:text-indigo-300 border border-indigo-500/25 px-2.5 py-1.5 rounded-xl transition items-center gap-1.5 flex"
                            title={`Engage ${item.name} in a speed logic game`}
                          >
                            <Sword size={11} className="text-indigo-400 animate-pulse" />
                            <span className="hidden sm:inline">Duel</span>
                          </button>
                        )}

                        <span className="font-extrabold text-slate-200 font-mono text-[13px] text-right min-w-[75px]">
                          {activeSubTab === "gold" ? (
                            <>
                              {item.goldSort} <span className="text-[9px] text-amber-500 font-normal">G</span>
                            </>
                          ) : (
                            <>
                              {item.score} <span className="text-[9px] text-slate-550 font-normal">PTS</span>
                            </>
                          )}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>
      )}

      {/* 6. Duel Riddle Interactive Frame Overlay Modal */}
      {activeDuelCompetitor && selectedDuelRiddle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border-2 border-indigo-500/40 p-6 rounded-3xl max-w-md w-full relative overflow-hidden shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-indigo-400 to-rose-500" />
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center space-x-3">
                <span className="text-3xl select-none">⚔️</span>
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-slate-500">Arena Duel Clash</h4>
                  <p className="text-xs font-sans font-extrabold text-slate-100 flex items-center gap-1 mt-0.5">
                    Defy <span className="text-indigo-400 italic">{activeDuelCompetitor.name}</span>
                  </p>
                </div>
              </div>
              
              {!duelIsFinished && (
                <button 
                  onClick={() => setActiveDuelCompetitor(null)}
                  className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-950 transition-colors"
                >
                  <XCircle size={18} />
                </button>
              )}
            </div>

            {/* Content & question display */}
            <div className="space-y-4 font-sans">
              
              <div className="bg-[#050907] border border-slate-850 p-4 rounded-2xl select-none text-center">
                <span className="text-xs font-mono block text-indigo-400 uppercase tracking-wider font-bold">Riddle Challenge</span>
                <p className="text-xs text-slate-200 leading-relaxed mt-2 font-bold font-sans">
                  "{selectedDuelRiddle.question}"
                </p>
              </div>

              {/* Answers Grid */}
              <div className="space-y-2.5">
                {selectedDuelRiddle.options.map((opt, oIdx) => {
                  const isSelected = selectedDuelOption === oIdx;
                  const isCorrect = oIdx === selectedDuelRiddle.correctIndex;
                  
                  let optionStyle = "border-slate-800 bg-[#030504] hover:bg-slate-950 cursor-pointer text-slate-300";
                  if (duelIsFinished) {
                    if (isCorrect) {
                      optionStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-300 pointer-events-none";
                    } else if (isSelected) {
                      optionStyle = "border-rose-505 bg-rose-500/10 text-rose-300 pointer-events-none";
                    } else {
                      optionStyle = "border-slate-850 bg-[#030504] opacity-40 pointer-events-none";
                    }
                  }

                  return (
                    <div 
                      key={oIdx}
                      onClick={() => handleEvaluateDuelAnswer(oIdx)}
                      className={`p-3 rounded-xl border text-xs font-sans font-bold flex items-center justify-between transition-all ${optionStyle}`}
                    >
                      <span>{opt}</span>
                      
                      {duelIsFinished && isCorrect && (
                        <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                      )}
                      {duelIsFinished && isSelected && !isCorrect && (
                        <XCircle size={14} className="text-rose-400 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Feedback Drawer */}
              {duelIsFinished && (
                <div className={`p-4 rounded-2xl border text-xs leading-relaxed font-sans space-y-2 animate-in slide-in-from-bottom-2 ${
                  duelIsCorrect 
                    ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300" 
                    : "bg-rose-500/5 border-rose-500/20 text-rose-300"
                }`}>
                  <div className="flex items-center gap-2">
                    {duelIsCorrect ? (
                      <>
                        <CheckCircle size={15} className="text-emerald-400 shrink-0" />
                        <strong className="uppercase font-mono text-[10px] tracking-wider text-emerald-400">OUT-COMPILED SUCCESS!</strong>
                      </>
                    ) : (
                      <>
                        <XCircle size={15} className="text-rose-400 shrink-0" />
                        <strong className="uppercase font-mono text-[10px] tracking-wider text-rose-400">MEMORIES LEAKED FAULT!</strong>
                      </>
                    )}
                  </div>
                  
                  <p className="text-[11px] text-slate-300">
                    {selectedDuelRiddle.explanation}
                  </p>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Reward Status:</span>
                    {duelIsCorrect ? (
                      <span className="text-amber-400 font-extrabold flex items-center gap-1">
                        +15 PTS & +20 GOLD!
                        <Sparkles size={11} className="text-yellow-400" />
                      </span>
                    ) : (
                      <span className="text-rose-400 font-bold">-5 Gold pride buffer</span>
                    )}
                  </div>
                  
                  {streakCount > 1 && duelIsCorrect && (
                    <div className="text-[9.5px] uppercase font-mono text-amber-505 font-black text-center pt-1.5 flex items-center justify-center gap-1">
                      <Flame size={12} className="animate-bounce" />
                      <span>{streakCount} DUEL WIN STREAK IN PLAY!</span>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setActiveDuelCompetitor(null)}
                      className="bg-slate-950 hover:bg-[#030504] text-slate-300 px-4 py-2 border border-slate-800 rounded-xl"
                    >
                      Close Arena
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-500 font-mono text-center pt-2 leading-relaxed max-w-lg mx-auto">
        Performance ratings are updated dynamically based on real-time and simulated dungeon activities. Clear competitor indexes using the wipe indicator to refine rankings.
      </p>

    </div>
  );
}
