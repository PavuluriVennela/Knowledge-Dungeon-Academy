import { useState, useEffect } from "react";
import { Course, Level, Question, PlayerState, RaidLog, Companion } from "../types";
import { 
  Users, 
  Sword, 
  Heart, 
  ShieldAlert, 
  Play, 
  Sparkles, 
  MessageSquare, 
  Compass, 
  Coins, 
  CheckCircle, 
  ArrowRight,
  RefreshCw,
  Backpack
} from "lucide-react";

interface TeamRaidsProps {
  playerState: PlayerState;
  courses: Course[];
  onAddRewards: (gold: number, xp: number, points: number, unlockBadgeId?: string) => void;
  onLogAnswer: (questionId: string, courseId: string, title: string, correct: boolean) => void;
}

const CONSTANT_COMPANIONS: Companion[] = [
  { id: "comp-alice", name: "Alice the Python Druid 🐍", class: "Python Druid", role: "DPS Mage", avatar: "🧙‍♀️", hp: 100, maxHp: 100, status: "idle", specialMove: "Comprehension Laser" },
  { id: "comp-bob", name: "Bob the DAA Protector 🛡️", class: "DAA Paladin", role: "Tank Defender", avatar: "🛡️", hp: 120, maxHp: 120, status: "idle", specialMove: "Big-O Bastion" },
  { id: "comp-charlie", name: "Charlie the Kernel Tech 💾", class: "OS Cleric", role: "Healer Priest", avatar: "📜", hp: 90, maxHp: 90, status: "idle", specialMove: "Garbage Collection Heal" }
];

export default function TeamRaids({ playerState, courses, onAddRewards, onLogAnswer }: TeamRaidsProps) {
  // Grab all boss levels from standard courses
  const bossLevels = courses.flatMap(course => 
    course.levels.filter(lvl => lvl.isBoss).map(lvl => ({
      courseId: course.id,
      courseTitle: course.title,
      level: lvl
    }))
  );

  const [selectedBossIndex, setSelectedBossIndex] = useState(0);
  const [inRaid, setInRaid] = useState(false);
  
  // Game state variables
  const [raidHp, setRaidHp] = useState(300);
  const [raidMaxHp] = useState(300);
  const [bossHp, setBossHp] = useState(250);
  const [bossMaxHp, setBossMaxHp] = useState(250);
  
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  const [raidLogs, setRaidLogs] = useState<RaidLog[]>([]);
  const [companions, setCompanions] = useState<Companion[]>(CONSTANT_COMPANIONS);
  const [inventory, setInventory] = useState(playerState.inventory);

  const [shieldActive, setShieldActive] = useState(false); // absorbs 1 fail

  useEffect(() => {
    if (inRaid && questions[qIndex] && currentLevel) {
      const activeBossLevel = bossLevels[selectedBossIndex];
      (window as any).activeQuestionText = questions[qIndex].text;
      (window as any).activeQuestionOptions = questions[qIndex].options;
      (window as any).activeQuestionExplanation = questions[qIndex].explanation;
      (window as any).activeLevelTitle = currentLevel.title;
      (window as any).activeCourseTitle = activeBossLevel?.courseTitle || "Co-Op Dungeon Raid";
    }
    return () => {
      (window as any).activeQuestionText = undefined;
      (window as any).activeQuestionOptions = undefined;
      (window as any).activeQuestionExplanation = undefined;
      (window as any).activeLevelTitle = undefined;
      (window as any).activeCourseTitle = undefined;
    };
  }, [inRaid, qIndex, questions, currentLevel, selectedBossIndex]);

  const addLog = (message: string, type: RaidLog["type"]) => {
    setRaidLogs(prev => [...prev, {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    }]);
  };

  const handleStartRaid = () => {
    const activeMatch = bossLevels[selectedBossIndex];
    if (!activeMatch) return;

    setCurrentLevel(activeMatch.level);
    setQuestions(activeMatch.level.questions);
    setQIndex(0);
    setRaidHp(300);
    setBossHp(activeMatch.level.monsterMaxHp + 50); // Buff boss for co-op raid!
    setBossMaxHp(activeMatch.level.monsterMaxHp + 50);
    setInRaid(true);
    setShieldActive(false);
    setSelectedOption(null);
    setIsAnswered(false);

    // Initial log feed
    setRaidLogs([]);
    setCompanions(CONSTANT_COMPANIONS.map(c => ({ ...c, hp: c.maxHp, status: "ready" })));
    
    addLog(`🛡️ Raid initiated against ${activeMatch.level.monsterName} in ${activeMatch.courseTitle}!`, "system");
    addLog(`🧙‍♀️ Alice: "Let's optimize our queries. I'm channeling python decorators!"`, "companion");
    addLog(`🛡️ Bob: "I will shield the queue, stay behind my sorting blocks!"`, "companion");
    addLog(`📜 Charlie: "Garbage collector is initialized and paging virtual buffers."`, "companion");
  };

  const handleUseItemOnRaid = (item: any) => {
    if (item.id === "potion-heal") {
      setRaidHp(prev => Math.min(raidMaxHp, prev + 50));
      addLog(`🧪 You drank a Heal Potion! Restored 50 Raid HP to the party.`, "player");
    } else if (item.id === "potion-elixir") {
      setRaidHp(raidMaxHp);
      addLog(`✨ You consumed a Divine Elixir! Party HP completely restored!`, "player");
    } else if (item.id === "scroll-hint") {
      if (questions[qIndex]) {
        const correct = questions[qIndex].correctIndex;
        // Point out the incorrect index option
        const wrongIdx = [0, 1, 2, 3].find(idx => idx !== correct);
        addLog(`📜 Oracle Scroll of Secrets: In Challenge ${qIndex + 1}, choice option index ${wrongIdx ? wrongIdx + 1 : "?"} is a complete layout trap!`, "system");
      }
    } else if (item.id === "equip-shield" || item.id === "equip-hat") {
      addLog(`⚙️ Static Armory gear (Crown/Shield) provides passive multipliers instantly.`, "system");
      return;
    }

    // Spend item logic representation
    setInventory(prev => prev.map(invItem => {
      if (invItem.id === item.id) {
        return { ...invItem, purchased: false }; // set spent
      }
      return invItem;
    }));
  };

  const handleSelectOptionRaid = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswerRaid = () => {
    if (selectedOption === null || isAnswered || !currentLevel) return;

    const activeQuestion = questions[qIndex];
    const correct = selectedOption === activeQuestion.correctIndex;
    setIsAnswered(true);
    setIsCorrect(correct);

    const activeMatch = bossLevels[selectedBossIndex];
    onLogAnswer(activeQuestion.id, activeMatch.courseId, activeQuestion.text, correct);

    if (correct) {
      // Complete party attack sequencing!
      const playerDmg = activeQuestion.damage + 10;
      const aliceDmg = 20;
      const bobDmg = 15;
      
      const totalDmg = playerDmg + aliceDmg + bobDmg;
      setBossHp(prev => Math.max(0, prev - totalDmg));

      addLog(`⚔️ CORRECT! You solved the binary mystery and strike for ${playerDmg} DMG!`, "player");
      addLog(`🧙‍♀️ Alice triggers [${companions[0].specialMove}] dealing ${aliceDmg} DMG!`, "companion");
      addLog(`🛡️ Bob charges forward dealing ${bobDmg} DMG!`, "companion");
      
      // Update companions status
      setCompanions(prev => [
        { ...prev[0], status: "casting" },
        { ...prev[1], status: "ready" },
        { ...prev[2], status: "ready" }
      ]);
    } else {
      // Check if Knight Shield is active or if character had shield
      const hasArmorShield = playerState.inventory.find(i => i.id === "equip-shield" && i.purchased && i.equipped);

      if (hasArmorShield || shieldActive) {
        addLog(`🛡️ Dynamic Knight's Shield triggers! Absorbed the boss strike cleanly.`, "system");
        setShieldActive(false);
      } else {
        // Party takes damage
        const bossDmg = 65;
        setRaidHp(prev => Math.max(0, prev - bossDmg));
        
        addLog(`💥 WRONG! ${currentLevel.monsterName} unleashes an ultimate attack dealing ${bossDmg} DMG to the party!`, "boss");
        addLog(`😭 Charlie: "The memory pipeline is corrupting! Prepare for Garbage Collection!"`, "companion");

        // Healer companion reacts
        setTimeout(() => {
          setRaidHp(prev => Math.min(raidMaxHp, prev + 25));
          addLog(`📜 Charlie triggers [${companions[2].specialMove}] healing the team for 25 HP!`, "companion");
          setCompanions(prev => [
            { ...prev[0], status: "ready" },
            { ...prev[1], status: "ready" },
            { ...prev[2], status: "casting" }
          ]);
        }, 900);
      }
    }
  };

  const handleNextRaidStep = () => {
    // Check win condition
    if (bossHp <= 0) {
      addLog(`🎉 SUCCESS! The party defeated ${currentLevel?.monsterName}!`, "system");
      // Add heavy rewards
      const activeMatch = bossLevels[selectedBossIndex];
      const goldW = activeMatch.level.rewardGold + 100;
      const xpW = activeMatch.level.rewardXp + 200;
      const ptsW = 150;

      onAddRewards(goldW, xpW, ptsW, "badge-coop"); // Unlocks Co-op badge!
      setInRaid(false);
      return;
    }

    // Check loss condition
    if (raidHp <= 0) {
      addLog(`☠️ FAIL! The entire co-op party fumbled and flatlined. Retrying required.`, "system");
      setInRaid(false);
      return;
    }

    // Advance to next question or recycle pool
    if (qIndex + 1 < questions.length) {
      setQIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Recycler: Restart question cycle with slight boss heal for longevity
      setQIndex(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setBossHp(prev => Math.min(bossMaxHp, prev + 30));
      addLog(`🌀 ${currentLevel?.monsterName} heals for 30 HP and changes combat stances!`, "boss");
    }
  };

  // Trigger automated companion dialog occasionally in idle state
  useEffect(() => {
    if (!inRaid) return;
    const interval = setInterval(() => {
      if (isAnswered) return;
      const msgs = [
        "Alice: 'Look closely at the slicing boundaries, spacing errors are deadly!'",
        "Bob: 'The pointer index seems aligned to case boundaries.'",
        "Charlie: 'If we clear this challenge, I'll buy first pint at the tavern!'"
      ];
      const picked = msgs[Math.floor(Math.random() * msgs.length)];
      addLog(picked, "companion");
    }, 15000);

    return () => clearInterval(interval);
  }, [inRaid, isAnswered]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6" id="guild-raids-tab">
      
      {!inRaid ? (
        // LOBBY VIEW
        <div className="space-y-6 animate-fade-in">
          
          <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h2 className="text-xl font-serif italic text-slate-100 flex items-center gap-2 font-black">
                <Users className="text-indigo-400" size={24} />
                The Cooperative Lobby
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-1">
                Convene with automated academic classmates to launch dynamic team raids against boss overseers. Share health pools and cast spells!
              </p>
            </div>
            
            <span className="mt-3 md:mt-0 px-2.5 py-1 text-[10px] font-mono rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Matchmaker: Ready
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Raid Boss options list */}
            <div className="lg:col-span-2 border border-slate- * p-5 rounded-2xl bg-slate-950/40 space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <Sword size={14} className="text-rose-500" />
                Select Dungeon Boss Encounter
              </h3>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 pad-scroll custom-scrollbar">
                {bossLevels.map((match, index) => {
                  const isSelect = selectedBossIndex === index;
                  return (
                    <div 
                      key={match.level.id}
                      onClick={() => setSelectedBossIndex(index)}
                      className={`p-4 rounded-xl border flex justify-between items-center cursor-pointer transition ${
                        isSelect ? "bg-indigo-600/10 border-indigo-500 shadow" : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-indigo-400 font-bold">{match.courseTitle}</span>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-rose-500/10 text-rose-400 rounded-full">Raid Boss</span>
                        </div>
                        <h4 className="font-bold text-slate-200 text-sm truncate">{match.level.monsterName}</h4>
                        <p className="text-xs text-slate-400 truncate leading-relaxed max-w-[400px] font-sans">{match.level.description}</p>
                      </div>

                      <div className="flex items-center space-x-3 shrink-0">
                        <span className="text-xs text-slate-500 font-mono">Rewards: <strong className="text-amber-500">+{match.level.rewardGold}g</strong></span>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelect ? "border-indigo-500 bg-indigo-500/20" : "border-slate-700"
                        }`}>
                          {isSelect && <div className="w-2.5 h-2.5 rounded-full bg-indigo-400" />}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Start Guild Raid Button */}
              <div className="pt-4 border-t border-slate-800">
                <button 
                  onClick={handleStartRaid}
                  className="w-full bg-rose-600 hover:bg-rose-700 font-sans font-bold text-sm text-rose-50 py-3.5 rounded-xl transition flex items-center justify-center gap-2 border border-rose-500"
                >
                  <Sword size={16} />
                  Initiate Co-Op Dungeon Raid!
                </button>
              </div>
            </div>

            {/* AI Party Member card decks */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <Users size={14} className="text-indigo-400" />
                Your Raid Party
              </h3>

              <div className="space-y-3">
                {companions.map(item => (
                  <div key={item.id} className="p-3.5 border border-slate-800 rounded-xl bg-slate-900/60 flex items-center space-x-3.5 font-sans">
                    <span className="text-3xl shrink-0">{item.avatar}</span>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-slate-200 block truncate">{item.name}</span>
                      <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Role: <strong className="text-slate-300 font-bold">{item.role}</strong></span>
                      <span className="block text-[11px] font-mono text-indigo-400 mt-1">Ability: {item.specialMove}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      ) : (
        // ACTIVE RAID VIEW
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-sans">
          
          {/* Left Column (9 cols): The active combat panel */}
          <div className="lg:col-span-8 flex flex-col justify-between border border-slate-800 p-6 rounded-2xl bg-slate-950/40 min-h-[460px] relative">
            
            {/* Header Battle Stat trackers */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-3" id="active-raid-stats">
              {/* Guild HP */}
              <div>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Guild Battle Force</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Heart className="text-rose-500" size={18} fill="currentColor" />
                  <span className="font-mono text-md font-bold text-rose-400">{raidHp} <span className="text-xs text-slate-500">/ {raidMaxHp} HP</span></span>
                </div>
                <div className="w-36 h-1.5 mt-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full rounded-full transition-all duration-300" style={{ width: `${(raidHp/raidMaxHp)*100}%` }} />
                </div>
              </div>

              {/* VS Sword indicator */}
              <div className="text-xs bg-slate-800 p-1.5 rounded border border-slate-700 font-mono text-red-400 animate-pulse">
                RAID VS
              </div>

              {/* Boss HP */}
              <div className="text-right">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{currentLevel?.monsterName}</p>
                <div className="flex items-center space-x-2 justify-end mt-1">
                  <span className="font-mono text-md font-bold text-amber-400">{bossHp} <span className="text-xs text-slate-500">/ {bossMaxHp} HP</span></span>
                  <Sword className="text-amber-500" size={18} />
                </div>
                <div className="w-36 h-1.5 mt-1.5 bg-slate-800 rounded-full overflow-hidden ml-auto">
                  <div className="bg-amber-500 h-full rounded-full transition-all duration-300" style={{ width: `${(bossHp/bossMaxHp)*100}%` }} />
                </div>
              </div>
            </div>

            {/* Central Question Display */}
            <div className="my-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-bold">
                  Challenge #{qIndex + 1}
                </span>

                {/* Subtopic */}
                <span className="text-xs text-slate-400 font-sans font-bold italic">
                  Topic: {currentLevel?.title}
                </span>
              </div>

              <h3 className="font-sans font-bold text-slate-200 text-base leading-relaxed">
                {questions[qIndex]?.text}
              </h3>

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                {questions[qIndex]?.options.map((opt, oId) => {
                  const isPicked = selectedOption === oId;
                  let cardStyle = "border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700 text-slate-300";

                  if (isAnswered) {
                    if (oId === questions[qIndex].correctIndex) {
                      cardStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-400";
                    } else if (isPicked) {
                      cardStyle = "border-rose-500 bg-rose-500/10 text-rose-400";
                    } else {
                      cardStyle = "border-slate-850 bg-slate-900/10 opacity-40 text-slate-500";
                    }
                  } else if (isPicked) {
                    cardStyle = "border-indigo-500 bg-indigo-600/10 text-indigo-300 ring-2 ring-indigo-550/20";
                  }

                  return (
                    <button
                      key={oId}
                      disabled={isAnswered}
                      onClick={() => handleSelectOptionRaid(oId)}
                      className={`p-3.5 rounded-xl border text-xs font-sans text-left transition ${cardStyle}`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="w-5 h-5 rounded-md bg-slate-800 text-[10px] font-mono font-bold flex items-center justify-center border border-slate-700/80">
                          {String.fromCharCode(65 + oId)}
                        </span>
                        <span className="leading-tight">{opt}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Academic Explanation after reveal */}
              {isAnswered && (
                <div className={`p-4 rounded-xl border font-sans text-xs ${isCorrect ? "bg-emerald-950/10 border-emerald-900 text-emerald-400" : "bg-rose-950/10 border-rose-900 text-rose-400"}`}>
                  <strong className="font-mono block uppercase tracking-wider text-[10px] mb-1">
                    {isCorrect ? "⭐ Victory Strike!" : "💥 Shield Broken!"}
                  </strong>
                  {questions[qIndex]?.explanation}
                </div>
              )}
            </div>

            {/* Bottom panel actions */}
            <div className="border-t border-slate-800/60 pt-4 flex items-center justify-between font-mono text-xs">
              <div>
                {!isAnswered ? (
                  <p className="text-slate-500">Pick a choice and cast your spell</p>
                ) : (
                  <p className={isCorrect ? "text-emerald-400" : "text-rose-400"}>
                    {isCorrect ? "DMG Dealt to Boss!" : "Party Recoiled!"}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-3">
                {!isAnswered ? (
                  <button
                    disabled={selectedOption === null}
                    onClick={handleSubmitAnswerRaid}
                    className={`px-5 py-2 rounded-lg font-sans font-bold text-xs transition ${
                      selectedOption !== null 
                        ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer" 
                        : "bg-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    Solve & Strike!
                  </button>
                ) : (
                  <button
                    onClick={handleNextRaidStep}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-emerald-50 rounded-lg font-sans font-bold text-xs transition flex items-center gap-1"
                  >
                    Next Turn
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Right Column (4 cols): Companion states & dynamic dialogue feeds */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
            
            {/* Companion hp grid */}
            <div className="border border-slate-800 p-4 rounded-xl bg-slate-900/60 space-y-3">
              <h4 className="text-[11px] font-mono uppercase text-slate-400 tracking-wider font-bold">Party Co-op Status</h4>
              
              <div className="space-y-2.5">
                {companions.map(item => (
                  <div key={item.id} className="text-xs border border-slate-800 p-2.5 rounded bg-slate-950/30 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl shrink-0">{item.avatar}</span>
                      <div>
                        <span className="font-bold text-slate-200 block text-[11px]">{item.name}</span>
                        <span className="text-[9px] uppercase font-mono text-indigo-400 font-bold">{item.status}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-[10px] font-mono ${
                        item.status === "casting" ? "text-emerald-400 font-extrabold animate-pulse" : "text-slate-400"
                      }`}>
                        {item.status === "casting" ? "CASTING!" : "Ready"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Raid item bag */}
            <div className="border border-slate-800 p-4 rounded-xl bg-slate-900/60 font-mono text-xs space-y-3">
              <h4 className="text-[11px] uppercase text-slate-400 tracking-wider font-bold flex items-center gap-1.5 leading-none">
                <Backpack size={13} className="text-indigo-400" />
                Raid Spell Item Bag
              </h4>

              {inventory.filter(i => i.purchased && i.type === "consumable").length === 0 ? (
                <p className="text-[11px] text-slate-500 leading-normal font-sans">No consumable items stocked. Purchase potions or secrets scroll from the Alchemist Armory first!</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {inventory.filter(i => i.purchased && i.type === "consumable").map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleUseItemOnRaid(item)}
                      className="p-1.5 border border-slate-800 rounded bg-slate-950/50 hover:border-indigo-500 text-left text-[11px] text-slate-300 leading-tight block hover:bg-slate-900 transition font-sans"
                    >
                      <strong className="block text-[10px] text-indigo-400 mb-0.5">{item.name}</strong>
                      Use to effect
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dynamic combat feeds */}
            <div className="border border-slate-800 p-4 rounded-xl bg-slate-950 flex flex-col justify-between h-[200px] shrink-0 font-mono text-xs">
              <h4 className="text-[11px] uppercase text-slate-400 tracking-wider font-bold border-b border-sidebar-border pb-1.5 flex items-center gap-1.5">
                <MessageSquare size={13} className="text-rose-400" />
                Dungeon Raid Feed Logs
              </h4>

              <div className="overflow-y-auto grow my-2 pr-1 space-y-2 h-[120px] custom-scrollbar text-[10px] leading-relaxed">
                {raidLogs.slice(-6).map(log => {
                  let badge = "[SYS]";
                  let color = "text-slate-500";

                  if (log.type === "player") {
                    badge = "[HERO]";
                    color = "text-indigo-400";
                  } else if (log.type === "companion") {
                    badge = "[COOP]";
                    color = "text-cyan-400";
                  } else if (log.type === "boss") {
                    badge = "[BOSS]";
                    color = "text-amber-500 font-semibold";
                  }

                  return (
                    <div key={log.id} className={`${color} border-b border-slate-900 pb-1`}>
                      <span className="text-slate-600 mr-1.5">[{log.timestamp}]</span>
                      <strong>{badge}</strong> {log.message}
                    </div>
                  );
                })}
              </div>

              <div className="text-[9px] text-slate-500 border-t border-slate-900 pt-1.5 text-right">
                Real-time simulated dynamic raid
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
