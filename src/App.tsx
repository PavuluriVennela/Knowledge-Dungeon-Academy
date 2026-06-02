import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sword, 
  Map, 
  User, 
  ShoppingBag, 
  Trophy, 
  TrendingUp, 
  Hammer,
  Shield, 
  Coins, 
  ArrowLeft,
  ChevronRight,
  Sparkles,
  HelpCircle,
  Skull,
  Award,
  Zap,
  Volume2,
  VolumeX,
  RefreshCw,
  Trash2
} from "lucide-react";

import { Course, Level, PlayerState, LeaderboardEntry, UserCredentials } from "./types";
import { PRESET_COURSES, SHOP_ITEMS, BASE_BADGES, INITIAL_LEADERBOARD } from "./data/courses";

import CampaignMap from "./components/CampaignMap";
import DungeonBattle from "./components/DungeonBattle";
import TeamRaids from "./components/TeamRaids";
import Shop from "./components/Shop";
import LeaderboardPanel from "./components/LeaderboardPanel";
import AnalyticsPanel from "./components/AnalyticsPanel";
import CourseCreator from "./components/CourseCreator";
import CharacterSheet from "./components/CharacterSheet";
import LoginForm from "./components/LoginForm";
import MasterDungeonBot from "./components/MasterDungeonBot";
import { isFirebaseConfigured, authenticateAnonymously, savePlayerStats, getPlayerStats, subscribeToPlayers, reconstructPlayerState } from "./lib/firebase";

const INITIAL_PLAYER_STATE: PlayerState = {
  stats: {
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    gold: 50, // Start with some initial gold for 1 potion!
    hp: 100,
    maxHp: 100,
    questionsAnswered: 0,
    correctAnswers: 0,
    consecutiveCorrect: 0,
    weakAreas: [],
    strongAreas: []
  },
  inventory: SHOP_ITEMS,
  badges: BASE_BADGES,
  unlockedLevels: [],
  completedLevels: [],
  courseProgress: {},
  difficultyMultiplier: 1.0
};

function getInitialValue<T>(key: string, accountField: string, fallback: T): T {
  try {
    const savedUser = localStorage.getItem("dungeon_academy_user_credentials");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      const accountsStr = localStorage.getItem("dungeon_academy_user_accounts");
      if (accountsStr) {
        const accounts = JSON.parse(accountsStr);
        const account = accounts[parsedUser.username.toLowerCase()];
        if (account && account[accountField] !== undefined) {
          return account[accountField];
        }
      }
    }
  } catch (e) {
    // ignore
  }
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "campaign" | "character" | "raids" | "shop" | "leaderboard" | "analytics" | "forge"
  >("campaign");

  // Active game contexts
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);
  const [battleState, setBattleState] = useState<"idle" | "battling" | "victory" | "defeat">("idle");
  const [victoryRewards, setVictoryRewards] = useState<{ gold: number; xp: number; points: number; itemReward?: string } | null>(null);

  // States with Local Storage backup
  const [playerState, setPlayerState] = useState<PlayerState>(() => {
    return getInitialValue("dungeon_academy_player", "playerState", INITIAL_PLAYER_STATE);
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    const raw = getInitialValue("dungeon_academy_courses", "courses", PRESET_COURSES);
    try {
      const customIds = raw.map((c: Course) => c.id);
      const standardMissing = PRESET_COURSES.filter(c => !customIds.includes(c.id));
      return [...standardMissing, ...raw];
    } catch {
      return PRESET_COURSES;
    }
  });

  const [answerLog, setAnswerLog] = useState<{ questionId: string; courseId: string; title: string; correct: boolean; timestamp: string }[]>(() => {
    return getInitialValue("dungeon_academy_answers", "answerLog", []);
  });

  const [playerScore, setPlayerScore] = useState<number>(() => {
    const val = getInitialValue("dungeon_academy_score", "playerScore", 0);
    return typeof val === "number" ? val : parseInt(String(val)) || 0;
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem("dungeon_academy_leaderboard");
    if (saved) return JSON.parse(saved);
    const clearedDefault = localStorage.getItem("dungeon_academy_leaderboard_cleared");
    const isCleared = clearedDefault !== null ? clearedDefault === "true" : true;
    return isCleared ? [] : INITIAL_LEADERBOARD;
  });

  const [leaderboardCleared, setLeaderboardCleared] = useState<boolean>(() => {
    const saved = localStorage.getItem("dungeon_academy_leaderboard_cleared");
    return saved !== null ? saved === "true" : true;
  });

  const [ambientSound, setAmbientSound] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const [user, setUser] = useState<UserCredentials | null>(() => {
    const saved = localStorage.getItem("dungeon_academy_user_credentials");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<"idle" | "syncing" | "synced" | "error" | "local">(
    isFirebaseConfigured ? "idle" : "local"
  );

  // Trigger Firebase Anonymous Session and Cloud State Restoration on Login
  useEffect(() => {
    if (user && isFirebaseConfigured) {
      setCloudSyncStatus("syncing");
      authenticateAnonymously(user.username).then(async (uid) => {
        if (uid) {
          setFirebaseUid(uid);
          try {
            const data = await getPlayerStats(uid);
            if (data) {
              const { playerState: restoredState, score: restoredScore } = reconstructPlayerState(data);
              setPlayerState(restoredState);
              if (restoredScore > 0) {
                setPlayerScore(restoredScore);
              }
              setCloudSyncStatus("synced");
            } else {
              // Initial cloud database seed
              await savePlayerStats(uid, user, playerState, playerScore);
              setCloudSyncStatus("synced");
            }
          } catch (e) {
            console.error("Firebase fetch error:", e);
            setCloudSyncStatus("error");
          }
        } else {
          setCloudSyncStatus("error");
        }
      });
    } else {
      setFirebaseUid(null);
      setCloudSyncStatus(isFirebaseConfigured ? "idle" : "local");
    }
  }, [user]);

  // Load and swap user details whenever the current active user changes!
  useEffect(() => {
    if (user) {
      const cleanKey = user.username.toLowerCase();
      const accountsStr = localStorage.getItem("dungeon_academy_user_accounts");
      if (accountsStr) {
        try {
          const accounts = JSON.parse(accountsStr);
          const account = accounts[cleanKey];
          if (account) {
            if (account.playerState) setPlayerState(account.playerState);
            if (account.playerScore !== undefined) setPlayerScore(account.playerScore);
            if (account.answerLog) setAnswerLog(account.answerLog);
            if (account.courses) setCourses(account.courses);
          } else {
            // New user not yet saved, initialize empty defaults
            setPlayerState(INITIAL_PLAYER_STATE);
            setPlayerScore(0);
            setAnswerLog([]);
            setCourses(PRESET_COURSES);
          }
        } catch (e) {
          console.error("Failed to swap user database records:", e);
        }
      }
    } else {
      // If no user is logged in, reset states to defaults
      setPlayerState(INITIAL_PLAYER_STATE);
      setPlayerScore(0);
      setAnswerLog([]);
      setCourses(PRESET_COURSES);
    }
  }, [user]);

  // Keep the separate users accounts database updated
  useEffect(() => {
    if (user) {
      const cleanKey = user.username.toLowerCase();
      const accountsStr = localStorage.getItem("dungeon_academy_user_accounts") || "{}";
      try {
        const accounts = JSON.parse(accountsStr);
        accounts[cleanKey] = {
          credentials: user,
          playerState,
          playerScore,
          answerLog,
          courses
        };
        localStorage.setItem("dungeon_academy_user_accounts", JSON.stringify(accounts));
      } catch (e) {
        console.error("Failed to update user database:", e);
      }
    }
  }, [user, playerState, playerScore, answerLog, courses]);

  // Synchronize gameplay changes directly to the live Firestore Database
  useEffect(() => {
    if (firebaseUid && isFirebaseConfigured && user) {
      setCloudSyncStatus("syncing");
      savePlayerStats(firebaseUid, user, playerState, playerScore)
        .then(() => setCloudSyncStatus("synced"))
        .catch((err) => {
          console.error("Failed to sync automatically:", err);
          setCloudSyncStatus("error");
        });
    }
  }, [playerState, firebaseUid, playerScore, user]);

  // Sync to Local Storage
  useEffect(() => {
    localStorage.setItem("dungeon_academy_player", JSON.stringify(playerState));
  }, [playerState]);

  useEffect(() => {
    localStorage.setItem("dungeon_academy_courses", JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem("dungeon_academy_answers", JSON.stringify(answerLog));
  }, [answerLog]);

  useEffect(() => {
    localStorage.setItem("dungeon_academy_score", playerScore.toString());
  }, [playerScore]);

  useEffect(() => {
    localStorage.setItem("dungeon_academy_leaderboard", JSON.stringify(leaderboard));
  }, [leaderboard]);

  useEffect(() => {
    localStorage.setItem("dungeon_academy_leaderboard_cleared", leaderboardCleared.toString());
  }, [leaderboardCleared]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("dungeon_academy_user_credentials", JSON.stringify(user));
    } else {
      localStorage.removeItem("dungeon_academy_user_credentials");
    }
  }, [user]);

  // Synchronize dynamic leaderboard data (Real-Time Cloud sync + Local/Simulated Fallback)
  useEffect(() => {
    if (isFirebaseConfigured && firebaseUid) {
      // 1. Firebase Live Rankings Mode
      const unsubscribe = subscribeToPlayers((livePlayers) => {
        // Map Firestore player documents to dynamic LeaderboardEntry objects
        const liveEntries: LeaderboardEntry[] = livePlayers.map((p) => {
          const isMe = p.userId === firebaseUid;
          return {
            id: p.userId || "player-item",
            rank: 0,
            name: isMe && user ? user.username : (p.username || "Apprentice Scribe"),
            class: isMe && user ? `${user.title} (${user.guildClass})` : `${p.title || "Novice"} (${p.guildClass || "Syntax Weaver"})`,
            score: isMe ? playerScore : Number(p.score ?? 0),
            avatar: isMe && user ? user.avatar : (p.avatar || "🔮"),
            isPlayer: isMe,
            isReal: true,
            password: p.password || ""
          };
        });

        // Ensure the current active player is featured
        const hasMe = liveEntries.some(item => item.isPlayer);
        if (!hasMe) {
          liveEntries.push({
            id: "player-item",
            rank: 0,
            name: user ? user.username : "Scribe Mage (YOU)",
            class: user ? `${user.title} (${user.guildClass})` : `Lvl ${playerState.stats.level} Apprentice`,
            score: playerScore,
            avatar: user ? user.avatar : "🧙‍♂️",
            isPlayer: true,
            isReal: true
          });
        }

        // Mix in mock background players for beautiful full saturation
        const nonRealMockPlayers = leaderboardCleared ? [] : INITIAL_LEADERBOARD.filter(entry => 
          !liveEntries.some(live => live.name.toLowerCase() === entry.name.toLowerCase())
        );

        const combined = leaderboardCleared ? liveEntries : [...liveEntries, ...nonRealMockPlayers];
        setLeaderboard(combined);
      });

      return () => unsubscribe();
    } else {
      // 2. Local fallback offline simulator mode
      setLeaderboard((prevLeaderboard) => {
        let list = leaderboardCleared 
          ? [] 
          : (Array.isArray(prevLeaderboard) ? [...prevLeaderboard] : [...INITIAL_LEADERBOARD]);
        const userIndex = list.findIndex(item => item.isPlayer);
        
        const userEntry: LeaderboardEntry = {
          id: "player-item",
          rank: 10,
          name: user ? user.username : "Scribe Mage (YOU)",
          class: user ? `${user.title} (${user.guildClass})` : `Lvl ${playerState.stats.level} Apprentice`,
          score: playerScore,
          avatar: user ? user.avatar : "🧙‍♂️",
          isPlayer: true
        };

        if (userIndex !== -1) {
          list[userIndex] = userEntry;
        } else {
          list.push(userEntry);
        }

        // Simulate some minor dynamic score progression on offline mock players
        const randomizedList = list.map(item => {
          if (!item.isPlayer && Math.random() < 0.05) {
            return { ...item, score: item.score + Math.round(Math.random() * 15) };
          }
          return item;
        });

        return leaderboardCleared ? [userEntry] : randomizedList;
      });
    }
  }, [playerScore, playerState.stats.level, user, firebaseUid, leaderboardCleared]);

  // Handlers
  const handleSelectLevel = (course: Course, level: Level) => {
    setActiveCourse(course);
    setActiveLevel(level);
    setBattleState("battling");
  };

  const handleLogAnswer = (questionId: string, courseId: string, title: string, correct: boolean) => {
    const logEntry = {
      questionId,
      courseId,
      title,
      correct,
      timestamp: new Date().toLocaleTimeString()
    };
    setAnswerLog(prev => [...prev, logEntry]);

    // Update stats correct/total
    setPlayerState(prev => {
      const nextStats = { ...prev.stats };
      nextStats.questionsAnswered += 1;
      if (correct) {
        nextStats.correctAnswers += 1;
        nextStats.consecutiveCorrect += 1;
      } else {
        nextStats.consecutiveCorrect = 0;
      }

      // Compute difficulty adaptation factors
      let multiplier = 1.0;
      if (nextStats.consecutiveCorrect >= 5) multiplier = 1.5;
      else if (nextStats.consecutiveCorrect >= 3) multiplier = 1.25;

      return {
        ...prev,
        stats: nextStats,
        difficultyMultiplier: multiplier
      };
    });
  };

  const handleVictory = (gold: number, xp: number, points: number, levelId: string, itemReward?: string) => {
    setVictoryRewards({ gold, xp, points, itemReward });
    setBattleState("victory");

    // Add score points
    setPlayerScore(prev => prev + points);

    setPlayerState(prev => {
      const stats = { ...prev.stats };
      
      // Add XP & Gold
      stats.xp += xp;
      stats.gold += gold;

      // Handle level up routines
      if (stats.xp >= stats.xpToNextLevel) {
        stats.level += 1;
        stats.xp -= stats.xpToNextLevel;
        stats.xpToNextLevel = Math.round(stats.xpToNextLevel * 1.5);
        stats.maxHp += 15;
        stats.hp = stats.maxHp; // Refill HP upon leveling!
      }

      // Add to completed/unlocked pools
      const completedLevels = prev.completedLevels.includes(levelId) 
        ? prev.completedLevels 
        : [...prev.completedLevels, levelId];

      // Update badges mapping dynamically
      const activeBadges = prev.badges.map(badge => {
        if (badge.id === "badge-first" && completedLevels.length >= 1) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        if (badge.id === "badge-perfect" && stats.consecutiveCorrect >= 3) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        if (badge.id === "badge-items" && prev.inventory.filter(i => i.purchased).length >= 3) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        if (badge.id === "badge-boss" && levelId.endsWith("boss-battle")) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        if (badge.id === "badge-all-clear" && completedLevels.length >= courses.reduce((acc, c) => acc + c.levels.length, 0)) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        return badge;
      });

      // Insert item reward to backpack if any
      let updatedInv = prev.inventory;
      if (itemReward) {
        updatedInv = prev.inventory.map(invItem => {
          if (invItem.name === itemReward) {
            return { ...invItem, purchased: true };
          }
          return invItem;
        });
      }

      return {
        ...prev,
        stats,
        completedLevels,
        badges: activeBadges,
        inventory: updatedInv
      };
    });
  };

  const handleDefeat = () => {
    setBattleState("defeat");
  };

  const handleAddRewardsCoOp = (gold: number, xp: number, points: number, unlockBadgeId?: string) => {
    setPlayerScore(prev => prev + points);
    setPlayerState(prev => {
      const stats = { ...prev.stats };
      stats.xp += xp;
      stats.gold += gold;

      if (stats.xp >= stats.xpToNextLevel) {
        stats.level += 1;
        stats.xp -= stats.xpToNextLevel;
        stats.xpToNextLevel = Math.round(stats.xpToNextLevel * 1.5);
        stats.maxHp += 15;
        stats.hp = stats.maxHp;
      }

      const activeBadges = prev.badges.map(badge => {
        if (unlockBadgeId && badge.id === unlockBadgeId) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        // General inventory counting badge too
        if (badge.id === "badge-items" && prev.inventory.filter(i => i.purchased).length >= 3) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        return badge;
      });

      return {
        ...prev,
        stats,
        badges: activeBadges
      };
    });

    // Alert successful co-op
    alert(`Raid Cleared! Received +${gold}g, +${xp} XP, and +${points} Rank Points!`);
  };

  const handleBuyItem = (itemId: string) => {
    setPlayerState(prev => {
      const item = prev.inventory.find(i => i.id === itemId);
      if (!item || prev.stats.gold < item.cost) return prev;

      const updatedInv = prev.inventory.map(i => {
        if (i.id === itemId) return { ...i, purchased: true };
        return i;
      });

      const stats = { ...prev.stats };
      stats.gold -= item.cost;

      // Check item backpack size badge
      const activeBadges = prev.badges.map(badge => {
        if (badge.id === "badge-items" && updatedInv.filter(it => it.purchased).length >= 3) {
          return { ...badge, unlockedAt: new Date().toLocaleDateString() };
        }
        return badge;
      });

      return {
        ...prev,
        stats,
        inventory: updatedInv,
        badges: activeBadges
      };
    });
  };

  const handleToggleEquip = (itemId: string) => {
    setPlayerState(prev => {
      const target = prev.inventory.find(i => i.id === itemId);
      if (!target || !target.purchased || target.type !== "equipment") return prev;

      const isEquippedNow = !target.equipped;

      const updatedInv = prev.inventory.map(i => {
        // Unequip items matching same socket slot
        if (isEquippedNow && i.eqSlot === target.eqSlot) {
          return { ...i, equipped: i.id === itemId };
        }
        if (i.id === itemId) {
          return { ...i, equipped: isEquippedNow };
        }
        return i;
      });

      return {
        ...prev,
        inventory: updatedInv
      };
    });
  };

  const handleAddCourse = (newCourse: Course) => {
    setCourses(prev => [...prev, newCourse]);
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses(prev => prev.filter(c => c.id !== courseId));
  };

  const handleToggleClearStandings = () => {
    setLeaderboardCleared(prev => !prev);
  };

  const handleResetGame = () => {
    setShowResetConfirm(true);
  };

  const executeResetGame = () => {
    localStorage.clear();
    setPlayerState(INITIAL_PLAYER_STATE);
    setCourses(PRESET_COURSES);
    setAnswerLog([]);
    setPlayerScore(0);
    setLeaderboardCleared(true);
    setLeaderboard([]);
    setActiveTab("campaign");
    setBattleState("idle");
    setShowResetConfirm(false);
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "campaign":
        return (
          <CampaignMap 
            playerState={playerState} 
            courses={courses} 
            onSelectLevel={handleSelectLevel} 
            onDeleteCourse={handleDeleteCourse}
          />
        );
      case "character":
        return (
          <CharacterSheet 
            playerState={playerState} 
            onToggleEquip={handleToggleEquip} 
            user={user}
          />
        );
      case "raids":
        return (
          <TeamRaids 
            playerState={playerState} 
            courses={courses} 
            onAddRewards={handleAddRewardsCoOp}
            onLogAnswer={handleLogAnswer}
          />
        );
      case "shop":
        return (
          <Shop 
            gold={playerState.stats.gold} 
            inventory={playerState.inventory} 
            onBuyItem={handleBuyItem} 
            onToggleEquip={handleToggleEquip} 
          />
        );
      case "leaderboard":
        return (
          <LeaderboardPanel 
            leaderboard={leaderboard} 
            playerScore={playerScore} 
            setPlayerScore={setPlayerScore}
            user={user}
            playerState={playerState}
            setPlayerState={setPlayerState}
            leaderboardCleared={leaderboardCleared}
            onToggleClearStandings={handleToggleClearStandings}
          />
        );
      case "analytics":
        return (
          <AnalyticsPanel 
            playerState={playerState} 
            courses={courses} 
            answerLog={answerLog} 
          />
        );
      case "forge":
        return (
          <CourseCreator 
            courses={courses}
            onAddCourse={handleAddCourse} 
            onDeleteCourse={handleDeleteCourse}
          />
        );
      default:
        return <CampaignMap playerState={playerState} courses={courses} onSelectLevel={handleSelectLevel} onDeleteCourse={handleDeleteCourse} />;
    }
  };

  return (
    <div className="min-h-screen bg-elegant-radial text-slate-100 font-sans flex flex-col md:flex-row transition-colors" id="academy-root-framework">
      
      {/* Dynamic Sound Ambience toggler (Visual top bar on mobile, left block on desktop) */}
      <div className="md:hidden bg-slate-950/45 backdrop-blur-md border-b border-slate-800/80 px-5 py-3 flex items-center justify-between z-40">
        <div className="flex items-center space-x-2.5">
          <span className="text-2xl">🧙‍♂️</span>
          <span className="font-sans font-extrabold text-sm text-indigo-400 tracking-tight">Dungeon Academy</span>
        </div>

        <div className="flex items-center space-x-3 text-slate-400 text-xs">
          <span>Gold: <strong className="text-amber-400 font-bold">{playerState.stats.gold}g</strong></span>
          <button 
            onClick={() => setAmbientSound(!ambientSound)}
            className="p-1 px-2 border border-slate-700 rounded bg-slate-950/80 shrink-0 text-slate-300"
          >
            {ambientSound ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
        </div>
      </div>

      {/* Primary Sidebar Layout */}
      <aside className="w-full md:w-64 bg-slate-950/45 backdrop-blur-md md:min-h-screen border-r border-slate-800/80 p-5 flex flex-col justify-between" id="navigation-sidebar">
        
        <div className="space-y-6">
          {/* Logo Brand Header */}
          <div className="hidden md:flex items-center justify-between pb-4 border-b border-slate-800/60">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-indigo-650/10 border border-indigo-500/20 rounded-lg text-indigo-400">
                <Sword size={20} className="animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div className="leading-none">
                <span className="font-sans font-black text-sm text-indigo-400 tracking-tight block">KNOWLEDGE</span>
                <span className="text-[9px] uppercase tracking-widest font-mono text-slate-500 font-black mt-0.5 block">Dungeon Academy</span>
              </div>
            </div>

            <button 
              onClick={() => setAmbientSound(!ambientSound)}
              className="text-slate-500 hover:text-slate-300 p-1 rounded"
              title="Toggle Ambience Sounds"
            >
              {ambientSound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>

          {/* Quick HUD Metrics */}
          <div className="bg-slate-950/60 p-3.5 border border-slate-800 rounded-xl space-y-2 text-xs font-mono">
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span>Scribe Level</span>
              <span className="font-sans font-bold text-indigo-400">Level {playerState.stats.level}</span>
            </div>
            
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Coins size={12} className="text-amber-500" />
                Dungeon Gold
              </span>
              <span className="text-amber-500 font-bold">{playerState.stats.gold}g</span>
            </div>

            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Zap size={12} className="text-purple-400" />
                Spell Multiplier
              </span>
              <span className="text-purple-400 font-bold">{playerState.difficultyMultiplier}x</span>
            </div>
          </div>

          {/* Navigation Items list */}
          <nav className="space-y-1.5" id="sidebar-button-list">
            
            <button
              onClick={() => { setActiveTab("campaign"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "campaign" && battleState === "idle"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Map size={16} />
                Campaign Map
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

            <button
              onClick={() => { setActiveTab("character"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "character"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <User size={16} />
                Character Ledger
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

            <button
              onClick={() => { setActiveTab("raids"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "raids"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Sword size={16} />
                Co-Op Dungeon Raids
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

            <button
              onClick={() => { setActiveTab("shop"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "shop"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag size={16} />
                Alchemist Armory
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

            <button
              onClick={() => { setActiveTab("leaderboard"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "leaderboard"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Trophy size={16} />
                Scribe Standings
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

            <button
              onClick={() => { setActiveTab("analytics"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "analytics"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <TrendingUp size={16} />
                Diagnostics Panel
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

            <button
              onClick={() => { setActiveTab("forge"); setBattleState("idle"); }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans font-semibold text-xs border transition ${
                activeTab === "forge"
                  ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30" 
                  : "text-slate-400 border-transparent hover:bg-slate-950/20"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Hammer size={16} />
                Curriculum Forge
              </span>
              <ChevronRight size={12} className="opacity-40" />
            </button>

          </nav>

        </div>

        {/* Sidebar resets block */}
        <div className="pt-6 border-t border-slate-800/60 mt-6 font-mono text-[10px] text-slate-500">
          <div className="flex justify-between items-center mb-2">
            <span>Preserve Session</span>
            <span className="text-slate-400">ACTIVE</span>
          </div>

          <button 
            onClick={handleResetGame}
            className="w-full text-left text-slate-500 hover:text-rose-400 transition"
          >
            Reset Master Progress (Local)
          </button>
        </div>

      </aside>

      {/* Main Sandbox Frame view */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-elegant-radial relative" id="main-workbench">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none dot-pattern" />
        <div className="relative z-10">
          
          {/* TOP RIGHT USER CORNER HUD BAR */}
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800/85 mb-6 shrink-0" id="workbench-top-bar">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-amber-500 font-bold block">Apprentice Node Connected</span>
              <h1 className="text-xl font-serif italic text-slate-100 uppercase tracking-tight flex items-center gap-2">
                <span className="inline-block w-2 w-2 bg-indigo-500 rounded-full animate-bounce relic-glow" />
                Archives of the Lost Compiler
              </h1>
            </div>

            <div className="flex items-center gap-3.5 self-end md:self-auto">
              {user ? (
                <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 p-2.5 px-4 rounded-2xl shadow-xl hover:border-slate-700 transition" id="login-active-badge">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse epic-glow-emerald" />
                  
                  <div className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-base leading-none">{user.avatar}</span>
                      <p className="text-xs font-serif italic text-slate-100 font-bold tracking-wide leading-none">{user.username}</p>
                    </div>
                    <div className="flex items-center gap-1.5 justify-end text-[9px] font-mono tracking-wide mt-1.5 leading-none">
                      <span className="text-amber-500 font-bold uppercase">{user.title}</span>
                      <span className="text-slate-700">•</span>
                      <span className="text-indigo-400 font-bold">{user.guildClass}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 justify-end text-[8px] font-mono tracking-wider uppercase leading-none">
                      {cloudSyncStatus === "synced" && (
                        <span className="text-emerald-400 flex items-center gap-1 font-bold">
                          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse epic-glow-emerald" />
                          CLOUD LIVE
                        </span>
                      )}
                      {cloudSyncStatus === "syncing" && (
                        <span className="text-amber-450 flex items-center gap-1 font-bold">
                          <span className="w-1 h-1 border border-amber-400 border-t-transparent rounded-full animate-spin" />
                          SYNCING
                        </span>
                      )}
                      {cloudSyncStatus === "local" && (
                        <span className="text-slate-400 flex items-center gap-1 font-bold">
                          🔐 LOCAL MODE
                        </span>
                      )}
                      {cloudSyncStatus === "error" && (
                        <span className="text-rose-400 flex items-center gap-1 animate-pulse font-bold">
                          ⚠️ SYNC DELAY
                        </span>
                      )}
                      {cloudSyncStatus === "idle" && (
                        <span className="text-indigo-400 flex items-center gap-1 font-bold">
                          📡 READY
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="w-px h-8 bg-slate-800 self-center mx-1" />

                  <button 
                    onClick={() => setUser(null)}
                    className="p-1.5 px-2.5 bg-rose-950/20 hover:bg-rose-900/30 text-rose-450 hover:text-rose-400 border border-rose-500/10 hover:border-rose-500/25 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all cursor-pointer"
                    title="Sign out of Scribe Session"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-amber-600/10 border border-amber-600/30 p-2.5 px-4 rounded-2xl text-[9px] font-mono text-amber-500 uppercase tracking-wider font-bold" id="login-guest-badge">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                  <span>VAULT SEALED (GUEST)</span>
                </div>
              )}
            </div>
          </header>

          <AnimatePresence mode="wait">
          {user === null ? (
            <motion.div
              key="auth-gate-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="py-4 flex flex-col items-center justify-center max-w-2xl mx-auto"
            >
              <div className="w-full bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center mb-8 relative overflow-hidden shadow-xl relic-glow">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-500/80" />
                <span className="text-3xl block mb-2 animate-pulse">🔒</span>
                <h3 className="font-serif italic text-slate-100 text-base font-bold uppercase tracking-wide">Archival Encryption Sigil Active</h3>
                <p className="text-xs text-slate-400 font-sans leading-relaxed mt-2 max-w-lg mx-auto">
                  Greetings, Neophyte. The catalog of system matrices is locked with security runes. Register your Scribe Signature and Class affiliation to authenticate with the mainframe!
                </p>
              </div>
              <LoginForm onLoginSuccess={(creds) => setUser(creds)} leaderboard={leaderboard} />
            </motion.div>
          ) : battleState === "idle" ? (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderActiveTabContent()}
            </motion.div>
          ) : battleState === "battling" && activeCourse && activeLevel ? (
            <motion.div
              key="active-battle"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              {/* Back to Campaign bar */}
              <button 
                onClick={() => setBattleState("idle")}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 font-mono"
              >
                <ArrowLeft size={14} /> Escape Dungeon Corridor
              </button>

              <DungeonBattle 
                playerState={playerState} 
                activeCourse={activeCourse} 
                activeLevel={activeLevel} 
                onVictory={handleVictory} 
                onDefeat={handleDefeat} 
                onLogAnswer={handleLogAnswer} 
              />
            </motion.div>
          ) : battleState === "victory" && victoryRewards ? (
            <motion.div
              key="battle-victory-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center border-2 border-green-500 p-8 rounded-3xl bg-slate-900 shadow-2xl relative overflow-hidden my-12"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-green-500" />
              <span className="text-6xl block mb-4 animate-bounce">🏆</span>
              <h2 className="text-2xl font-black text-slate-100 font-sans tracking-tight">CORRIDOR CONQUERED!</h2>
              <p className="text-xs text-slate-400 font-mono mt-1 uppercase tracking-widest">{activeLevel?.title}</p>
              
              <p className="text-xs text-slate-300 font-sans leading-relaxed mt-4">
                You successfully deciphered the room constraints, routed the <strong>{activeLevel?.monsterName}</strong>, and protected the repository!
              </p>

              {/* Loot Breakdown */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 my-6 font-mono text-xs space-y-2.5 text-left">
                <h4 className="font-sans font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5 flex items-center justify-between">
                  <span>Dungeon Loot Gained</span>
                  <Coins className="text-yellow-500" size={14} />
                </h4>

                <div className="flex justify-between items-center text-slate-300">
                  <span>Gold Earned:</span>
                  <span className="font-bold text-yellow-400">+{victoryRewards.gold}g</span>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span>Academic XP Gained:</span>
                  <span className="font-bold text-indigo-400">+{victoryRewards.xp} XP</span>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span>Rank Points Awarded:</span>
                  <span className="font-bold text-amber-500">+{victoryRewards.points} PTS</span>
                </div>

                {victoryRewards.itemReward && (
                  <div className="flex justify-between items-center text-emerald-400 font-bold border-t border-slate-800/80 pt-2">
                    <span>Bonus Loot Reward:</span>
                    <span>{victoryRewards.itemReward} (Stocked)</span>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => { setBattleState("idle"); setActiveTab("campaign"); }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-emerald-50 font-sans font-bold text-xs py-3 rounded-xl transition"
                >
                  Return to Campaign Map
                </button>
              </div>

            </motion.div>
          ) : (
            <motion.div
              key="battle-defeat-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center border-2 border-rose-500 p-8 rounded-3xl bg-slate-900 shadow-2xl relative overflow-hidden my-12"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500" />
              <span className="text-6xl block mb-4">💀</span>
              <h2 className="text-2xl font-black text-rose-500 font-sans tracking-tight">KILLED IN COMBAT!</h2>
              <p className="text-xs text-slate-400 font-mono mt-1 uppercase tracking-widest">{activeLevel?.title}</p>

              <p className="text-xs text-slate-300 font-sans leading-relaxed mt-4">
                You suffered a segmentation fault or recursion lock constraint. The compiling pipeline collapsed!
              </p>

              <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 text-left font-mono text-[11px] text-slate-450 my-6 leading-relaxed">
                <strong className="block text-slate-400 text-[10px] mb-1">MAGE COUNSELING</strong>
                Ensure you buy defense Knight's Shields or Healing Potions from the Alchemist Armory before confronting these monster areas!
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    if (activeCourse && activeLevel) {
                      setBattleState("battling"); // re-try instantly
                    }
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-rose-50 font-sans font-bold text-xs py-3 rounded-xl transition"
                >
                  Retrieve Corpse & Retry
                </button>

                <button
                  onClick={() => { setBattleState("idle"); setActiveTab("campaign"); }}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-sans font-bold text-xs py-3 rounded-xl transition border border-slate-700"
                >
                  Flee to Vaults
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </main>

      <MasterDungeonBot playerState={playerState} user={user} playerScore={playerScore} />

      {/* Global Sandbox-Compatible Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative overflow-hidden text-center animate-in fade-in zoom-in duration-200">
            <div className="absolute top-0 left-0 w-full h-1 bg-rose-500" />
            <div className="mx-auto w-12 h-12 bg-rose-950/40 border border-rose-800/60 rounded-full flex items-center justify-center text-rose-400 mb-2">
              <Trash2 size={20} />
            </div>
            <h4 className="font-serif italic text-slate-100 text-base font-bold uppercase tracking-wide">
              Reset Master Progress?
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Are you sure you want to completely erase all dungeon progress, cleared corridors, accrued treasures, and custom forged courses? This action cannot be undone.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 transition cursor-pointer"
              >
                Abort Reset
              </button>
              <button
                onClick={executeResetGame}
                className="flex-1 px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition active:translate-y-0.5 cursor-pointer font-bold"
              >
                Erase Progress
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
