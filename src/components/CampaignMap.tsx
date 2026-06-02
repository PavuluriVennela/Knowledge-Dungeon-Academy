import { useState } from "react";
import { Course, Level, PlayerState } from "../types";
import { 
  Binary, 
  Terminal, 
  Compass, 
  Cpu, 
  Globe, 
  Database, 
  Hammer, 
  Brain, 
  Lock, 
  CheckCircle, 
  Sword, 
  Play, 
  Coins, 
  Award,
  ChevronRight,
  Shield,
  HelpCircle,
  TrendingUp,
  BookOpen,
  Info,
  Calendar,
  Flame,
  UserCheck,
  Trash2
} from "lucide-react";

interface CampaignMapProps {
  playerState: PlayerState;
  courses: Course[];
  onSelectLevel: (course: Course, level: Level) => void;
  onDeleteCourse?: (courseId: string) => void;
}

export default function CampaignMap({ playerState, courses, onSelectLevel, onDeleteCourse }: CampaignMapProps) {
  const [selectedCourseIndex, setSelectedCourseIndex] = useState(0);
  const activeCourse = courses[selectedCourseIndex] || courses[0];
  const [hoveredLevel, setHoveredLevel] = useState<Level | null>(null);
  const [selectedPreviewLevel, setSelectedPreviewLevel] = useState<Level | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const getCourseIcon = (iconName: string) => {
    switch (iconName) {
      case "Binary": return <Binary className="text-cyan-400" size={20} />;
      case "Terminal": return <Terminal className="text-emerald-400" size={20} />;
      case "Compass": return <Compass className="text-rose-400" size={20} />;
      case "Cpu": return <Cpu className="text-purple-400" size={20} />;
      case "Globe": return <Globe className="text-blue-400" size={20} />;
      case "Database": return <Database className="text-yellow-400" size={20} />;
      case "Hammer": return <Hammer className="text-orange-400" size={20} />;
      case "Brain": return <Brain className="text-pink-400" size={20} />;
      default: return <Compass className="text-slate-400" size={20} />;
    }
  };

  const isLevelUnlocked = (courseId: string, levelId: string, lIdx: number) => {
    if (lIdx === 0) return true;
    if (playerState.unlockedLevels.includes(levelId)) return true;

    const course = courses.find(c => c.id === courseId);
    if (!course) return false;
    const priorLvl = course.levels[lIdx - 1];
    if (!priorLvl) return false;

    return playerState.completedLevels.includes(priorLvl.id);
  };

  const isLevelCleared = (levelId: string) => {
    return playerState.completedLevels.includes(levelId);
  };

  // Pre-seed some curriculum insights for active room levels
  const getCurriculumInsights = (levelTitle: string) => {
    const titleLower = levelTitle.toLowerCase();
    if (titleLower.includes("recursion") || titleLower.includes("call")) {
      return {
        topics: ["Stack Frames", "Termination Rules", "Stack Overflow Prevention"],
        challengeType: "Algorithmic Recursion Analysis"
      };
    } else if (titleLower.includes("memory") || titleLower.includes("leak") || titleLower.includes("pointer")) {
      return {
        topics: ["Heap Allocation", "Garbage Collection Cycles", "Reference Counting"],
        challengeType: "Systems Programming Basics"
      };
    } else if (titleLower.includes("multi-thread") || titleLower.includes("race") || titleLower.includes("lock")) {
      return {
        topics: ["Mutex Locks", "Thread Synchronization", "Deadlock Identification"],
        challengeType: "Concurrent Processing"
      };
    } else if (titleLower.includes("network") || titleLower.includes("tcp") || titleLower.includes("socket")) {
      return {
        topics: ["TCP Three-Way Handshake", "Port Bindings", "Packet Header Integrity"],
        challengeType: "Network Architecture Protocols"
      };
    } else if (titleLower.includes("query") || titleLower.includes("sql") || titleLower.includes("db")) {
      return {
        topics: ["Indices optimization", "Strict Schema Normalisation", "Transactional Safety"],
        challengeType: "Structured Database Management"
      };
    }
    return {
      topics: ["Logical Evaluation", "Compilation Warnings", "Variable Scope Boundaries"],
      challengeType: "General Software Design"
    };
  };

  return (
    <div className="space-y-6" id="dungeon-campaign-map-group">
      
      {/* Story Mode Narrative intro banner */}
      <div className="bg-gradient-to-r from-indigo-950/20 via-slate-900 to-slate-950/80 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between shadow-xl relative overflow-hidden epic-glow-indigo">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="space-y-1 z-10">
          <h2 className="text-lg font-serif italic text-slate-100 flex items-center gap-2 leading-none">
            <Sword size={18} className="text-amber-500 animate-pulse" />
            Curriculum Path & Interactive Map
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed font-sans max-w-[550px]">
            Master your engineering specialty through direct map traversal. Decrypt memory leaks, evaluate mutex configurations, and clear active boss gates to build academic mastery.
          </p>
        </div>

        <div className="mt-4 md:mt-0 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950/80 font-mono text-right z-10 shrink-0">
          <span className="block uppercase tracking-widest text-slate-500 text-[8.5px] font-black">ACADEMY RATINGS</span>
          <strong className="text-sm text-indigo-400 block mt-0.5">
            {playerState.completedLevels.length} / {courses.reduce((acc, c) => acc + c.levels.length, 0)} Corridors Clear
          </strong>
        </div>
      </div>

      {/* Main split dashboard: Branches left, path right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column (4 cols): Course Branches list */}
        <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800/80 p-5 rounded-3xl space-y-4" id="dungeon-branch-lanes">
          <div>
            <h3 className="text-xs font-mono font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5 leading-none">
              <Shield size={14} className="text-indigo-400" />
              Specialty Tracks
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Select an academy discipline directory to inspect its study path:</p>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
            {courses.map((course, idx) => {
              const active = idx === selectedCourseIndex;
              const completedNum = playerState.completedLevels.filter((lvlId) => lvlId.startsWith(course.id)).length;
              const completionPercent = course.levels.length > 0 ? Math.round((completedNum / course.levels.length) * 100) : 0;

              return (
                <div 
                  key={course.id}
                  onClick={() => {
                    setSelectedCourseIndex(idx);
                    setSelectedPreviewLevel(null);
                  }}
                  className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all duration-300 relative overflow-hidden ${
                    active 
                      ? "bg-indigo-605/10 border-indigo-500/60 shadow-lg" 
                      : "bg-slate-950/20 border-slate-800/65 hover:border-slate-700 hover:bg-slate-950/40"
                  }`}
                >
                  <div className="flex items-center space-x-3.5 min-w-0 z-10">
                    <div className={`p-2 rounded-xl shrink-0 border transition-all ${
                      active ? "bg-indigo-500/10 border-indigo-500/30" : "bg-slate-900 border-slate-800"
                    }`}>
                      {getCourseIcon(course.iconName)}
                    </div>
                    <div className="truncate pr-1">
                      <span className={`font-sans font-bold text-xs block leading-none truncate ${active ? "text-indigo-400" : "text-slate-200"}`}>
                        {course.title}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono mt-1.5 block">
                        {course.difficulty} • {course.levels.length} Rooms
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 z-20">
                    <div className="text-right shrink-0 font-mono text-[10px] pl-2">
                      <span className="text-indigo-400 font-black block">{completionPercent}%</span>
                      <span className="text-slate-500 text-[9px] block font-medium mt-0.5">{completedNum}/{course.levels.length} Clear</span>
                    </div>

                    {course.id.startsWith("custom-") && onDeleteCourse && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCourseToDelete(course);
                        }}
                        className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-400 transition hover:text-rose-300 pointer-events-auto relative z-30"
                        title="Deconstruct custom map directory"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* Right column (8 cols): Interactive winding pathway map & preview combo */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Map Board */}
          <div className="bg-slate-900/90 border border-slate-800/80 p-6 rounded-3xl relative overflow-hidden" id="dungeon-corridors-map">
            
            {/* Ambient Background Grid pattern */}
            <div className="absolute inset-0 dot-pattern opacity-[0.14] pointer-events-none" />
            
            <div className="space-y-1 pb-4 border-b border-slate-800/60 flex items-center justify-between relative z-10">
              <div>
                <h3 className="font-serif italic text-base text-slate-150 flex items-center gap-2">
                  <BookOpen size={16} className="text-indigo-400" />
                  Corridor Path: {activeCourse.title}
                </h3>
                <p className="text-[11px] text-slate-400 font-sans mt-0.5">{activeCourse.description}</p>
              </div>
              <span className="text-[9px] uppercase tracking-widest bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono font-bold shrink-0">
                {activeCourse.difficulty} Track
              </span>
            </div>

            {/* Redesigned Staggered Pathway Map Grid */}
            <div className="my-8 relative px-2 relative z-10" id="corridor-pipeline-container">
              
              {/* Dynamic decorative pathway background pipe */}
              <div className="absolute top-1/2 left-8 right-8 h-1 bg-gradient-to-r from-indigo-500/5 via-indigo-500/20 to-rose-500/5 -translate-y-1/2 z-0 hidden sm:block pointer-events-none" />

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative z-10">
                {activeCourse.levels.map((lvl, lIdx) => {
                  const unlocked = isLevelUnlocked(activeCourse.id, lvl.id, lIdx);
                  const cleared = isLevelCleared(lvl.id);
                  const isSelected = selectedPreviewLevel?.id === lvl.id;
                  
                  let nodeStyle = "border-slate-800 bg-slate-950/40 text-slate-600 cursor-not-allowed";
                  let glowClass = "";
                  
                  if (unlocked) {
                    if (cleared) {
                      nodeStyle = "border-emerald-500/60 bg-emerald-500/5 text-emerald-400 cursor-pointer hover:bg-emerald-500/10 hover:border-emerald-400";
                      glowClass = isSelected ? "ring-2 ring-emerald-400/50 scale-105" : "";
                    } else {
                      nodeStyle = "border-indigo-500 bg-indigo-500/10 text-indigo-400 cursor-pointer hover:bg-indigo-500/20 hover:border-indigo-400";
                      glowClass = isSelected ? "ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900 scale-110" : "animate-pulse";
                    }
                  }
                  if (unlocked && lvl.isBoss) {
                    nodeStyle = "border-rose-500 bg-rose-500/10 text-rose-400 cursor-pointer hover:bg-rose-500/20 hover:border-rose-400";
                    glowClass = isSelected ? "ring-2 ring-rose-400/60 scale-110" : "relic-glow";
                  }

                  return (
                    <div 
                      key={lvl.id} 
                      className={`flex flex-col items-center p-3.5 rounded-2xl transition-all duration-350 cursor-pointer ${
                        isSelected 
                          ? "bg-slate-950/40 border border-slate-800/80 scale-[1.02] shadow-xl" 
                          : "hover:bg-slate-950/20 border border-transparent"
                      }`}
                      onClick={() => {
                        if (unlocked) {
                          setSelectedPreviewLevel(lvl);
                        }
                      }}
                      onMouseEnter={() => setHoveredLevel(lvl)}
                      onMouseLeave={() => setHoveredLevel(null)}
                    >
                      
                      {/* Node Ring wrapper */}
                      <div className={`relative ${glowClass}`}>
                        <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${nodeStyle}`}>
                          {lvl.isBoss ? (
                            <span className="text-xl select-none">👹</span>
                          ) : !unlocked ? (
                            <Lock size={15} />
                          ) : cleared ? (
                            <CheckCircle size={18} className="text-emerald-400" />
                          ) : (
                            <Sword size={16} />
                          )}
                        </div>
                        
                        {/* Interactive floating indicator */}
                        {unlocked && !cleared && (
                          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
                          </span>
                        )}
                      </div>

                      {/* Info block */}
                      <div className="text-center mt-3 font-sans truncate w-full">
                        <span className="text-[11px] font-bold text-slate-200 block truncate leading-none">
                          {lvl.title}
                        </span>
                        
                        <div className="flex items-center justify-center gap-1 mt-1 text-[9px] font-mono">
                          {lvl.isBoss ? (
                            <span className="text-rose-400 flex items-center font-bold">Boss Field</span>
                          ) : (
                            <span className="text-slate-500">Room {lIdx + 1}</span>
                          )}
                        </div>

                        {/* Badges indicators */}
                        <div className="mt-2">
                          {!unlocked ? (
                            <span className="text-[8px] uppercase tracking-wider text-slate-600 bg-slate-950 border border-slate-900 px-1.5 py-0.5 rounded font-mono font-bold block mx-auto w-fit">Locked</span>
                          ) : cleared ? (
                            <span className="text-[8px] uppercase tracking-wider text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold block mx-auto w-fit">Cleared</span>
                          ) : (
                            <span className="text-[8px] uppercase tracking-wider text-indigo-405 bg-indigo-500/5 border border-indigo-500/25 px-1.5 py-0.5 rounded font-mono font-bold block mx-auto w-fit animate-pulse">Unsolved</span>
                          )}
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>

            </div>

            {/* Context manual */}
            <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-850 text-[11px] font-mono text-slate-400 flex justify-between items-center relative z-10">
              <div className="flex items-center space-x-2">
                <Info size={14} className="text-indigo-400 shrink-0" />
                <span>Click any unlocked corridor node circle to view its syllabus and rewards in the preview terminal below!</span>
              </div>
            </div>

          </div>

          {/* Interactive Preview & Curriculum Syllabus Terminal for the selected level */}
          {selectedPreviewLevel ? (
            <div className="bg-slate-900/90 border-2 border-indigo-500/30 p-5 rounded-3xl relative overflow-hidden space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/60 pb-3 gap-2">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-mono font-bold">Selected Quest Blueprint</span>
                  <h4 className="text-sm font-sans font-extrabold text-slate-100 mt-1 flex items-center gap-1.5">
                    {selectedPreviewLevel.title}
                    {selectedPreviewLevel.isBoss && <span className="text-[9px] bg-rose-500/15 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded font-mono font-bold">LEGENDARY BOSS</span>}
                  </h4>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-[11px] font-mono text-amber-500 bg-amber-500/5 border border-amber-500/10 px-2 py-1 rounded-xl">
                    <Coins size={12} />
                    <span>+{selectedPreviewLevel.rewardGold} G</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 px-2 py-1 rounded-xl">
                    <Award size={12} />
                    <span>+{selectedPreviewLevel.rewardXp} XP</span>
                  </div>
                </div>
              </div>

              {/* Syllabus Breakdown column */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Topic stats card */}
                <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-850 space-y-3">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold block">Assessed Syllabus Topics</span>
                  <div className="flex flex-wrap gap-1.5">
                    {getCurriculumInsights(selectedPreviewLevel.title).topics.map((t, idx) => (
                      <span key={idx} className="bg-slate-900 border border-slate-800/80 rounded-lg px-2.5 py-1 text-[10px] text-slate-300 font-sans flex items-center gap-1 shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0" />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Lore / Boss intelligence logs */}
                <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-850 space-y-2 font-sans flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold block">Guardian Intelligence Log</span>
                    <p className="text-[11px] text-slate-400 italic mt-1 leading-relaxed">
                      {selectedPreviewLevel.isBoss 
                        ? "Beware, scribe! This overseer has heavy health pools and will strike back fiercely for every incorrect compilation answer."
                        : "The compiler gate has structured rules. Make sure to choose valid pointer references for maximum point accumulation."
                      }
                    </p>
                  </div>
                  
                  <div className="text-[9px] font-mono text-slate-500 mt-2">
                    Evaluation Category: <span className="text-slate-300 font-bold">{getCurriculumInsights(selectedPreviewLevel.title).challengeType}</span>
                  </div>
                </div>

              </div>

              {/* Action Button */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => onSelectLevel(activeCourse, selectedPreviewLevel)}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs font-extrabold shadow-lg flex items-center justify-center gap-2 duration-150 transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Play size={14} fill="currentColor" />
                  <span>Enter Corridor & Initiate Combat</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl text-center">
              <span className="text-3xl block filter saturate-50 select-none">🗺️</span>
              <h5 className="font-serif italic text-slate-300 mt-2 text-sm">Select an active node to unlock curriculum</h5>
              <p className="text-slate-500 text-[11px] max-w-sm mx-auto font-sans mt-1">
                Select any unlocked room circular node in the path chart above to review its syllabus curriculum guidelines and launch challenges.
              </p>
            </div>
          )}

        </div>

      </div>

      {/* Modern, Sandbox-Compatible Custom Confirmation Modal */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative overflow-hidden text-center animate-in fade-in zoom-in duration-200">
            <div className="absolute top-0 left-0 w-full h-1 bg-rose-500" />
            <div className="mx-auto w-12 h-12 bg-rose-950/40 border border-rose-800/60 rounded-full flex items-center justify-center text-rose-400 mb-2">
              <Trash2 size={20} />
            </div>
            <h4 className="font-serif italic text-slate-100 text-base font-bold uppercase tracking-wide">
              Deconstruct {courseToDelete.title}?
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Are you sure you want to permanently delete the custom forged map directory <strong className="text-slate-200">"{courseToDelete.title}"</strong> from your Campaign? This action is irreversible. All stored rooms under this tract will be dissolved.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setCourseToDelete(null)}
                className="flex-1 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
              >
                Keep Track
              </button>
              <button
                onClick={() => {
                  if (onDeleteCourse) {
                    onDeleteCourse(courseToDelete.id);
                  }
                  setSelectedCourseIndex(0);
                  setSelectedPreviewLevel(null);
                  setCourseToDelete(null);
                }}
                className="flex-1 px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition active:translate-y-0.5 cursor-pointer font-bold"
              >
                Deconstruct
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
