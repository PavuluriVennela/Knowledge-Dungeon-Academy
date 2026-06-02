import { InventoryItem } from "../types";
import { 
  Heart, 
  GlassWater, 
  Scroll, 
  ShieldAlert, 
  Crown, 
  Sparkles, 
  Coins, 
  CheckCircle, 
  ShieldCheck,
  ShoppingBag
} from "lucide-react";

interface ShopProps {
  gold: number;
  inventory: InventoryItem[];
  onBuyItem: (itemId: string) => void;
  onToggleEquip: (itemId: string) => void;
}

export default function Shop({ gold, inventory, onBuyItem, onToggleEquip }: ShopProps) {
  
  const getItemIcon = (iconName: string) => {
    switch (iconName) {
      case "Heart": return <Heart className="text-rose-500" size={24} />;
      case "GlassWater": return <GlassWater className="text-cyan-500" size={24} />;
      case "Scroll": return <Scroll className="text-amber-500" size={24} />;
      case "ShieldAlert": return <ShieldAlert className="text-blue-500" size={24} />;
      case "Crown": return <Crown className="text-yellow-500" size={24} />;
      case "Sparkles": return <Sparkles className="text-purple-500" size={24} />;
      default: return <ShoppingBag className="text-slate-400" size={24} />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 animate-fade-in" id="dungeon-shop-tab">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-serif italic text-slate-100 flex items-center gap-2 font-black">
            <ShoppingBag className="text-amber-500" size={24} />
            The Alchemist & Armory Shop
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Exchange gold won in the dungeons of code to obtain healing potions, hint spells, or defense equipment.
          </p>
        </div>

        <div className="mt-4 sm:mt-0 flex items-center gap-2 bg-slate-950/80 border border-amber-500/20 px-4 py-2 rounded-xl text-amber-400">
          <Coins size={18} className="animate-pulse" />
          <span className="font-mono text-lg font-bold">{gold} <span className="text-xs text-slate-500 uppercase tracking-widest font-normal">Gold</span></span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {inventory.map((item) => {
          const isPurchased = item.purchased;
          const isEquipped = item.equipped;
          const canAfford = gold >= item.cost;
          const isEquipment = item.type === "equipment";

          return (
            <div 
              key={item.id} 
              className={`border rounded-2xl p-5 flex flex-col justify-between transition relative overflow-hidden bg-slate-950/40 ${
                isEquipped ? "border-amber-500/50 shadow-md shadow-amber-500/5" : "border-slate-800/80 hover:border-slate-700/80"
              }`}
            >
              {isEquipped && (
                <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-mono font-black uppercase px-2.5 py-0.5 rounded-bl-lg tracking-wider">
                  Equipped
                </div>
              )}

              <div className="space-y-4">
                {/* Icon & Meta info */}
                <div className="flex items-start justify-between">
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800/60 shadow-inner">
                    {getItemIcon(item.icon)}
                  </div>

                  <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${
                    item.type === "consumable" ? "bg-cyan-500/10 text-cyan-400" : "bg-purple-500/10 text-purple-400"
                  }`}>
                    {item.type}
                  </span>
                </div>

                {/* Details */}
                <div>
                  <h3 className="font-bold text-slate-200 text-sm font-sans">{item.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans mt-1.5 min-h-[40px]">{item.description}</p>
                </div>
              </div>

              {/* Action Buttons footer */}
              <div className="pt-4 border-t border-slate-800/60 mt-4 flex items-center justify-between font-mono">
                {!isPurchased ? (
                  <>
                    <div className="flex items-center gap-1 text-slate-300 text-xs">
                      <Coins size={14} className="text-amber-500" />
                      <span className="font-bold">{item.cost}</span>
                    </div>

                    <button
                      disabled={!canAfford}
                      onClick={() => onBuyItem(item.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        canAfford 
                          ? "bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer" 
                          : "bg-slate-800 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      Buy Item
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle size={14} />
                      {isEquipment ? "Ready to Wear" : "Stocked (x1)"}
                    </span>

                    {isEquipment ? (
                      <button
                        onClick={() => onToggleEquip(item.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                          isEquipped 
                            ? "bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30" 
                            : "bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                        }`}
                      >
                        {isEquipped ? "Unequip" : "Equip"}
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        Use in Battle
                      </span>
                    )}
                  </>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Armory status guideline */}
      <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 font-mono text-xs text-slate-500 leading-relaxed">
        <h4 className="font-bold text-slate-400 mb-1 flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-amber-500" />
          ARMS & EQUIPMENT MECHANICS
        </h4>
        <p>
          Equipped passive armor can boost your character dynamically inside regular battles. Consumables (potions/scrolls) are stockpiled and will appear inside your dungeon interface battle deck, enabling instant mid-fight restoration or correct-option highlights of answers!
        </p>
      </div>

    </div>
  );
}
