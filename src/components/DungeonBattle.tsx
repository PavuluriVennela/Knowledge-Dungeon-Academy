import { useState, useEffect } from "react";
import { Course, Level, Question, PlayerState, InventoryItem } from "../types";
import { 
  Heart, 
  Award, 
  Coins, 
  Compass, 
  HelpCircle, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  TrendingUp, 
  Backpack, 
  ChevronRight,
  Sparkles,
  Zap,
  RotateCcw
} from "lucide-react";

interface DungeonBattleProps {
  playerState: PlayerState;
  activeCourse: Course;
  activeLevel: Level;
  onVictory: (gold: number, xp: number, points: number, levelId: string, itemReward?: string) => void;
  onDefeat: () => void;
  onLogAnswer: (questionId: string, courseId: string, title: string, correct: boolean) => void;
}

export default function DungeonBattle({ 
  playerState, 
  activeCourse, 
  activeLevel, 
  onVictory, 
  onDefeat, 
  onLogAnswer 
}: DungeonBattleProps) {
  
  const { questions } = activeLevel;
  
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  // Battle state
  const [playerHp, setPlayerHp] = useState(playerState.stats.hp);
  const [playerMaxHp] = useState(playerState.stats.maxHp);
  const [monsterHp, setMonsterHp] = useState(activeLevel.monsterMaxHp);
  const [monsterMaxHp] = useState(activeLevel.monsterMaxHp);
  
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  const [shieldActive, setShieldActive] = useState(() => {
    // Check if user has Knight's Shield equipped passive
    return playerState.inventory.some(i => i.id === "equip-shield" && i.purchased && i.equipped);
  });

  const [oracleActiveOption, setOracleActiveOption] = useState<number[]>([]);

  // Local inventory for consumable items purchased
  const [battleInventory, setBattleInventory] = useState<InventoryItem[]>(() => {
    return playerState.inventory.filter(i => i.purchased && i.type === "consumable");
  });

  // Multiplier from Archmage Crown
  const hasCrown = playerState.inventory.some(i => i.id === "equip-hat" && i.purchased && i.equipped);
  // Points booster from Spangled Boots
  const hasBoots = playerState.inventory.some(i => i.id === "equip-boots" && i.purchased && i.equipped);

  useEffect(() => {
    if (questions[qIndex]) {
      (window as any).activeQuestionText = questions[qIndex].text;
      (window as any).activeQuestionOptions = questions[qIndex].options;
      (window as any).activeQuestionExplanation = questions[qIndex].explanation;
      (window as any).activeLevelTitle = activeLevel.title;
      (window as any).activeCourseTitle = activeCourse.title;
    }
    return () => {
      (window as any).activeQuestionText = undefined;
      (window as any).activeQuestionOptions = undefined;
      (window as any).activeQuestionExplanation = undefined;
      (window as any).activeLevelTitle = undefined;
      (window as any).activeCourseTitle = undefined;
    };
  }, [qIndex, questions, activeLevel, activeCourse]);

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
  };

  const handleUseItem = (item: InventoryItem) => {
    if (item.id === "potion-heal") {
      setPlayerHp(prev => Math.min(playerMaxHp, prev + 45));
      setBattleInventory(prev => prev.filter(i => i.id !== item.id));
    } else if (item.id === "potion-elixir") {
      setPlayerHp(playerMaxHp);
      setBattleInventory(prev => prev.filter(i => i.id !== item.id));
    } else if (item.id === "scroll-hint") {
      // Find two incorrect indexes and remove them
      const correctIdx = questions[qIndex].correctIndex;
      const wrongIdxs = [0, 1, 2, 3].filter(idx => idx !== correctIdx);
      // Pick one/two wrong ones
      setOracleActiveOption([wrongIdxs[0], wrongIdxs[1]]);
      setBattleInventory(prev => prev.filter(i => i.id !== item.id));
    }
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswered) return;

    const currentQ = questions[qIndex];
    const correct = selectedOption === currentQ.correctIndex;
    setIsAnswered(true);
    setIsCorrect(correct);

    // Call dynamic log tracking in App.tsx
    onLogAnswer(currentQ.id, activeCourse.id, currentQ.text, correct);

    // Dynamic Multiplier calculations (Adaptive performance)
    let damageMulti = 1.0;
    if (streak >= 3) damageMulti = 1.25; // Hard mode adapt
    if (streak >= 5) damageMulti = 1.5;
    if (hasCrown) damageMulti *= 1.25; // Archmage crown buff

    // Apply outcomes
    if (correct) {
      const damageDealt = Math.round(currentQ.damage * damageMulti);
      setMonsterHp(prev => Math.max(0, prev - damageDealt));

      // Calculate score
      let ptsGained = currentQ.points;
      if (hasBoots) ptsGained = Math.round(ptsGained * 1.1); // boots buff
      setScore(prev => prev + ptsGained);
      setStreak(prev => prev + 1);
    } else {
      // Wrong response: Hero takes damage
      if (shieldActive) {
        setShieldActive(false); // absorb
      } else {
        const monsterDmg = activeLevel.isBoss ? 40 : 25;
        // Adaptive: If they are on streak, boss counter-strikes hit heavier
        const adaptedDmg = Math.round(monsterDmg * (streak >= 3 ? 1.3 : 1.0));
        setPlayerHp(prev => Math.max(0, prev - adaptedDmg));
      }
      setStreak(0); // reset streak
    }
  };

  const handleNextStep = () => {
    // Check if player died
    if (playerHp <= 0) {
      onDefeat();
      return;
    }

    // Check if monster died OR if we reached end of levels questions
    // This allows player to win if monster dies, or if they successfully answer all challenges
    const monsterDead = monsterHp <= 0;
    const questionsExhausted = qIndex + 1 >= questions.length;

    if (monsterDead || questionsExhausted) {
      // Clean dungeon victory!
      // Add bonus gold if monster is dead
      const extraGold = monsterDead ? 50 : 0;
      onVictory(
        activeLevel.rewardGold + extraGold, 
        activeLevel.rewardXp, 
        score, 
        activeLevel.id, 
        activeLevel.rewardItem
      );
      return;
    }

    // Otherwise, progress to next question
    setQIndex(prev => prev + 1);
    setSelectedOption(null);
    setIsAnswered(false);
    setOracleActiveOption([]);
  };

  // Compute adaptive difficulty modifier
  const getAdaptiveModifier = () => {
    if (streak >= 5) return "Adaptive Tier: expert (+50% monster strikes / +50% score)";
    if (streak >= 3) return "Adaptive Tier: intermediate (+25% score)";
    return "Adaptive Tier: balanced standard";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in" id="active-battle-sandbox">
      
      {/* Left Area (8 Columns): Narrative, Challenges & Options */}
      <div className="lg:col-span-8 flex flex-col justify-between bg-slate-900 border border-slate-800 p-6 rounded-2xl bg-slate-950/40 relative min-h-[480px]">
        
        {/* Banner/Introduction */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-indigo-400 block uppercase tracking-wider">{activeCourse.title}</span>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-slate-800 rounded font-bold">{activeLevel.isBoss ? "Boss Battle" : "Corridor Clearance"}</span>
            </div>
            <h4 className="font-serif italic text-base text-slate-105 font-black leading-none">{activeLevel.title}</h4>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 font-mono">Streak: <strong className="text-amber-500 font-bold">{streak} 🔥</strong></span>
          </div>
        </div>

        {/* Narrative introduction text, changing as questions change */}
        <div className="my-5 p-3.5 bg-slate-950/60 rounded-xl leading-relaxed text-xs border border-slate-800 font-sans text-slate-400 italic">
          {qIndex === 0 ? (
            <span>🛡️ Decipher structural guidelines and tackle the <strong>{activeLevel.monsterName}</strong> crawling this room. Correct responses deal structural spell impacts!</span>
          ) : (
            <span>🔥 The monster coordinates are shifting. The <strong>{activeLevel.monsterName}</strong> gathers focus. Crack this next challenge to deplete his HP pool!</span>
          )}
        </div>

        {/* Active Question Panel */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-500 font-mono">
            <span>Challenge {qIndex + 1} of {questions.length}</span>
            <span>Reward: +{questions[qIndex]?.points} Points</span>
          </div>

          <h3 className="font-serif italic font-semibold text-slate-100 text-lg leading-relaxed">
            {questions[qIndex]?.text}
          </h3>

          {/* Options grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
            {questions[qIndex]?.options.map((opt, oIdx) => {
              const isSelected = selectedOption === oIdx;
              const isOraclePruned = oracleActiveOption.includes(oIdx);
              let optionStyle = "border-slate-800 bg-slate-900/40 text-slate-350 hover:bg-slate-900 hover:border-slate-700";

              if (isAnswered) {
                if (oIdx === questions[qIndex].correctIndex) {
                  optionStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-400";
                } else if (isSelected) {
                  optionStyle = "border-rose-500 bg-rose-500/10 text-rose-400";
                } else {
                  optionStyle = "border-slate-850 bg-slate-900/10 opacity-45 text-slate-500";
                }
              } else if (isSelected) {
                optionStyle = "border-indigo-500 bg-indigo-650/10 text-indigo-300 ring-2 ring-indigo-500/20";
              } else if (isOraclePruned) {
                optionStyle = "border-rose-950 bg-rose-950/5 text-rose-800 opacity-30 cursor-not-allowed line-through";
              }

              return (
                <button
                  key={oIdx}
                  disabled={isAnswered || isOraclePruned}
                  onClick={() => handleSelectOption(oIdx)}
                  className={`p-3.5 rounded-xl border text-left text-xs font-sans transition-all leading-normal flex items-start space-x-2.5 ${optionStyle}`}
                >
                  <span className="w-5 h-5 rounded-md bg-slate-800 text-[10px] font-mono font-bold flex items-center justify-center border border-slate-700 select-none shrink-0">
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Correct/Incorrect Explanation Panel */}
          {isAnswered && (
            <div className={`p-4 rounded-xl text-xs font-sans mt-3 border transition-colors ${
              isCorrect ? "bg-emerald-950/10 border-emerald-900/40 text-emerald-400" : "bg-rose-950/10 border-rose-900/40 text-rose-400"
            }`}>
              <strong className="font-mono block uppercase text-[10px] tracking-wider mb-0.5">
                {isCorrect ? "✓ Solving Complete!" : "✗ Deflection Failed!"}
              </strong>
              {questions[qIndex]?.explanation}
            </div>
          )}
        </div>

        {/* Footer controls action bar */}
        <div className="border-t border-slate-800/60 pt-4 mt-6 flex items-center justify-between font-mono text-xs text-slate-500">
          <div>
            {!isAnswered ? (
              <span className="text-slate-500">Select a compiler option</span>
            ) : (
              <span className={isCorrect ? "text-emerald-400" : "text-rose-400 font-bold"}>
                {isCorrect ? "Direct hit!" : "Fumble recoiled!"}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3.5">
            {!isAnswered ? (
              <button
                disabled={selectedOption === null}
                onClick={handleSubmitAnswer}
                className={`px-5 py-2 rounded-lg font-sans font-bold text-xs transition ${
                  selectedOption !== null 
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer" 
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                }`}
              >
                Cast Spell
              </button>
            ) : (
              <button
                onClick={handleNextStep}
                className="px-5 py-2 rounded-lg text-emerald-50 bg-emerald-600 hover:bg-emerald-700 font-sans font-bold text-xs transition flex items-center gap-1.5"
              >
                Proceed Room
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Right Area (4 Columns): RPG Battle visualizations, Items bag & Character stats */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Monster HP Arena frame */}
        <div className="border border-slate-800 rounded-2xl p-5 bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/10 text-center relative overflow-hidden shadow-inner">
          <div className="absolute top-2.5 left-3 px-2 py-0.5 rounded bg-slate-950 text-[9px] font-mono text-slate-500 uppercase font-black">
            ARENA ENCOUNTER
          </div>

          <div className="py-6">
            <span className="text-5xl block animate-bounce" style={{ animationDuration: '4s' }}>
              {activeLevel.isBoss ? "👹" : "👾"}
            </span>

            <h4 className="font-bold text-slate-200 mt-3 text-base">{activeLevel.monsterName}</h4>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">HEALTH POINTS</p>

            {/* Monster HP Progress Bar */}
            <div className="max-w-[180px] mx-auto mt-2">
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>HP: {monsterHp} / {monsterMaxHp}</span>
                <span>{Math.round((monsterHp/monsterMaxHp)*100)}%</span>
              </div>
              <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden border border-slate-950">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-300" 
                  style={{ width: `${(monsterHp/monsterMaxHp)*100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Hero stats bar */}
        <div className="border border-slate-800 rounded-2xl p-4 bg-slate-900/60 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-bold">Your Hero coordinates</span>
            <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 px-1.5 py-0.1 rounded">Level {playerState.stats.level} Mage</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Health</p>
              <p className="text-sm font-mono font-bold text-rose-400 mt-0.5">{playerHp} / {playerMaxHp} HP</p>
              <div className="bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1 max-w-[100px]">
                <div className="bg-rose-500 h-full rounded-full transition-all duration-300" style={{ width: `${(playerHp/playerMaxHp)*100}%` }} />
              </div>
            </div>

            <div>
              <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Active Shield</p>
              <p className={`text-xs font-mono font-bold mt-1.5 ${shieldActive ? "text-blue-400" : "text-slate-650"}`}>
                {shieldActive ? "● ACTIVE BLOCKED" : "No Shield"}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/40 flex items-center justify-between text-[10px] font-mono text-slate-500 leading-none">
            <span>Score earned: <strong className="text-slate-350">{score}</strong></span>
            <span>Adaptive factor: <strong className="text-indigo-400">{streak >= 3 ? "1.25x Score" : "1.0x"}</strong></span>
          </div>
        </div>

        {/* In-battle inventory spells quick-use backpack */}
        <div className="border border-slate-800 rounded-2xl p-4 bg-slate-905 p-4 font-mono text-xs space-y-3 bg-slate-900/60">
          <h5 className="font-bold text-slate-400 text-[11px] uppercase tracking-wider flex items-center gap-1">
            <Backpack size={13} className="text-indigo-400" />
            Combat Spell Backpack
          </h5>

          {battleInventory.length === 0 ? (
            <p className="text-[11px] leading-relaxed font-sans text-slate-500">No battle consumables active. Exchange gold at the Alchemist shop for emergency healing!</p>
          ) : (
            <div className="space-y-2">
              {battleInventory.map(item => (
                <div key={item.id} className="p-2 border border-slate-800 rounded bg-slate-950/40 flex items-center justify-between">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-200 block text-[11px] truncate">{item.name}</span>
                    <span className="text-[9px] text-slate-500 block leading-none font-sans mt-0.5">{item.description}</span>
                  </div>

                  <button
                    disabled={isAnswered}
                    onClick={() => handleUseItem(item)}
                    className="px-2.5 py-1 text-[10px] shrink-0 font-bold bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded border border-indigo-500/25 transition ml-2"
                  >
                    Consume
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Adaptive difficulty monitor text */}
        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg text-[10.5px] font-mono text-slate-400 leading-normal">
          <p className="flex items-center gap-1.5 font-bold uppercase tracking-widest text-[9px] text-indigo-400 mb-1">
            <TrendingUp size={12} />
            Dungeon AI Feedback
          </p>
          {getAdaptiveModifier()}
        </div>

      </div>

    </div>
  );
}
