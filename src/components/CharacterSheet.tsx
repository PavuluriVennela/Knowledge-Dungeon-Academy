import { PlayerState, Badge, InventoryItem, UserCredentials } from "../types";
import { 
  Award, 
  User, 
  Coins, 
  Shield, 
  Crown, 
  Tv, 
  Lightbulb, 
  Backpack, 
  Sparkles, 
  CheckCircle,
  Gem,
  ArrowUp
} from "lucide-react";

interface CharacterSheetProps {
  playerState: PlayerState;
  onToggleEquip: (itemId: string) => void;
  user?: UserCredentials | null;
}

export default function CharacterSheet({ playerState, onToggleEquip, user }: CharacterSheetProps) {
  const { stats, inventory, badges } = playerState;

  // Equipment mapping
  const equippedHead = inventory.find(i => i.eqSlot === "head" && i.purchased && i.equipped);
  const equippedBody = inventory.find(i => i.eqSlot === "body" && i.purchased && i.equipped);
  const equippedAccessory = inventory.find(i => i.eqSlot === "accessory" && i.purchased && i.equipped);

  const getBadgeIcon = (badgeId: string) => {
    switch (badgeId) {
      case "badge-first": return <Compass className="text-cyan-400" size={24} />;
      case "badge-perfect": return <ShieldCheck className="text-emerald-400" size={24} />;
      case "badge-boss": return <Swords className="text-red-400" size={24} />;
      case "badge-items": return <Backpack className="text-amber-400" size={24} />;
      case "badge-coop": return <Users className="text-indigo-400" size={24} />;
      case "badge-all-clear": return <Trophy className="text-yellow-400" size={24} />;
      default: return <Award className="text-slate-400" size={24} />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="academy-character-tab">
      
      {/* Left Area (4 Cols): Character Profile & Equipment Ports */}
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6" id="character-meta-spec">
        
        {/* Profile Avatar Block */}
        <div className="text-center pb-5 border-b border-slate-800">
          <div className="w-20 h-20 mx-auto rounded-full bg-indigo-500/10 border-2 border-indigo-500 flex items-center justify-center text-4xl shadow-inner relative">
            {user ? user.avatar : "🧙‍♂️"}
            <div className="absolute -bottom-1 -right-1 bg-indigo-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-900">
              Lvl {stats.level}
            </div>
          </div>

          <h3 className="font-serif italic text-lg text-slate-100 mt-4 font-black tracking-wide">{user ? user.username : "Academic Mage Scribe"}</h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">{user ? `${user.title} • ${user.guildClass}` : "Exploring corridors of system knowledge"}</p>

          {/* XP Progress Slider */}
          <div className="mt-4 font-mono text-[11px] text-slate-450 space-y-1.5 max-w-[200px] mx-auto">
            <div className="flex justify-between">
              <span>XP: {stats.xp} / {stats.xpToNextLevel}</span>
              <span>{Math.round((stats.xp/stats.xpToNextLevel)*100)}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-950">
              <div 
                className="bg-indigo-500 h-full rounded-full transition-all duration-300" 
                style={{ width: `${(stats.xp/stats.xpToNextLevel)*100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Equipment Gears Socket Room */}
        <div className="space-y-3.5">
          <h4 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
            <Shield size={13} className="text-indigo-400" />
            Character Equipment Sockets
          </h4>

          {/* Head slot */}
          <div className="p-3 border border-slate-800 bg-slate-950/40 rounded-xl flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-lg shadow-inner">
                {equippedHead ? "👑" : "🧢"}
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider">Head Socket</span>
                <span className={equippedHead ? "text-yellow-400 font-bold" : "text-slate-400"}>
                  {equippedHead ? equippedHead.name : "Unassigned Slot"}
                </span>
              </div>
            </div>

            {equippedHead && (
              <button 
                onClick={() => onToggleEquip(equippedHead.id)}
                className="text-[10px] text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1 rounded"
              >
                Off
              </button>
            )}
          </div>

          {/* Body slot */}
          <div className="p-3 border border-slate-800 bg-slate-950/40 rounded-xl flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-lg shadow-inner">
                {equippedBody ? "🛡️" : "👕"}
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider">Body Socket</span>
                <span className={equippedBody ? "text-blue-400 font-bold" : "text-slate-400"}>
                  {equippedBody ? equippedBody.name : "Unassigned Slot"}
                </span>
              </div>
            </div>

            {equippedBody && (
              <button 
                onClick={() => onToggleEquip(equippedBody.id)}
                className="text-[10px] text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1 rounded"
              >
                Off
              </button>
            )}
          </div>

          {/* Accessory slot */}
          <div className="p-3 border border-slate-800 bg-slate-950/40 rounded-xl flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-lg shadow-inner">
                {equippedAccessory ? "⚡" : "👞"}
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wider">Accessory Socket</span>
                <span className={equippedAccessory ? "text-purple-400 font-bold" : "text-slate-400"}>
                  {equippedAccessory ? equippedAccessory.name : "Unassigned Slot"}
                </span>
              </div>
            </div>

            {equippedAccessory && (
              <button 
                onClick={() => onToggleEquip(equippedAccessory.id)}
                className="text-[10px] text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1 rounded"
              >
                Off
              </button>
            )}
          </div>

        </div>

      </div>

      {/* Right Area (8 Cols): Badges Honor & Achievements Locker */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6" id="badge-mastery-locker">
        
        <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
          <div>
            <h3 className="font-serif italic text-lg text-slate-100 italic font-black">Knowledge Hall of Achievements</h3>
            <p className="text-xs text-slate-400 font-sans mt-0.5">Unlock dynamic trophies by executing flawless dungeon clearance procedures.</p>
          </div>
          <Award className="text-indigo-400" size={20} />
        </div>

        {/* Badge Cards Group */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" id="badges-grid-container">
          {badges.map((badge) => {
            const unlocked = !!badge.unlockedAt;

            return (
              <div 
                key={badge.id}
                className={`p-4 rounded-xl border transition-all text-center flex flex-col justify-between ${
                  unlocked 
                    ? "bg-gradient-to-b from-slate-950/40 to-indigo-950/20 border-indigo-500/55 shadow" 
                    : "bg-slate-950/10 border-slate-850 opacity-40 select-none grayscale"
                }`}
              >
                <div className="space-y-3.5">
                  {/* Badge Glow icon */}
                  <div className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center text-2xl shadow border ${
                    unlocked ? "bg-indigo-505/10 border-indigo-500/30" : "bg-slate-900 border-slate-800"
                  }`}>
                    {unlocked ? "⭐" : "🔒"}
                  </div>

                  <div>
                    <h4 className="font-sans font-bold text-slate-200 text-xs truncate uppercase tracking-wide leading-tight px-1">{badge.title}</h4>
                    <p className="text-[10.5px] leading-relaxed text-slate-400 font-sans mt-1.5 px-0.5 min-h-[46px]">{badge.description}</p>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-800/40 font-mono text-[8.5px] text-slate-400 uppercase tracking-widest text-center">
                  {unlocked ? (
                    <span className="text-emerald-400 font-bold block flex items-center justify-center gap-1">
                      <CheckCircle size={10} />
                      Cleared At {badge.unlockedAt}
                    </span>
                  ) : (
                    <span>Locked Objective</span>
                  )}
                </div>

              </div>
            );
          })}
        </div>

        {/* Level up guidelines */}
        <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs font-mono text-slate-500 flex items-start gap-3">
          <Lightbulb className="text-amber-500 shrink-0 mt-0.5" size={16} />
          <div>
            <strong className="block text-slate-450 uppercase text-[10px] tracking-wider mb-0.5">ACADEMY TIPS & ADMONITIONS</strong>
            <p className="leading-relaxed font-sans">
              Solve sequential quiz branches cleanly to double up on clearance rates. Completing a boss dungeon immediately yields heavy epic status equipment and high gold payloads. Be sure to socket newly purchased equipment armor sets directly inside your active profile layout!
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}

// Inline sub-icons representations
import { Compass, Swords, Users, Trophy, ShieldCheck } from "lucide-react";
