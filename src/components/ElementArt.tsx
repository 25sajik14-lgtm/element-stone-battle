import { CardBase, ElementCard } from "../types/game";

const iconMap: Record<string, string> = {
  H: "🚀",
  O: "💨",
  Li: "🔋",
  Na: "🧂",
  K: "🍌",
  Cl: "🟢",
  C: "💎",
  He: "🎈",
  Ne: "🌈",
  Ar: "⚡",
  Mg: "✨",
  Ca: "🦴",
  S: "🟡",
  N: "🌬️",
  Fe: "🏗️",
  Cu: "🔌",
  Al: "🥫",
  Be: "⚙️",
  B: "🧪",
  F: "🦷",
  Si: "💻",
  P: "🔥",
  Au: "🥇",
  Ag: "🪙",
  H2: "🎈",
  O2: "🔥",
  N2: "🌬️",
  H2O: "💧",
  CO2: "🌫️",
  NaCl: "🧂",
  NH3: "🧪",
  CH4: "💥",
};

const artClassByCard = (card: CardBase) => {
  if (card.cardType === "material") return "from-indigo-300 via-violet-700 to-slate-950";
  const element = card as ElementCard;
  if (element.tags.includes("18족")) return "from-violet-300 via-indigo-700 to-slate-950";
  if (element.tags.includes("알칼리 금속") || element.group === "1족") return "from-rose-300 via-orange-600 to-red-950";
  if (element.tags.includes("금속")) return "from-yellow-100 via-stone-400 to-slate-800";
  if (element.tags.includes("탄소")) return "from-emerald-300 via-green-800 to-black";
  if (element.tags.includes("조합 핵심")) return "from-cyan-200 via-sky-600 to-teal-950";
  return "from-stone-500 via-slate-700 to-stone-950";
};

export function ElementArt({ card, compact = false }: { card: CardBase; compact?: boolean }) {
  const symbol = card.cardType === "material" ? card.formula : card.symbol;
  const icon = iconMap[symbol] ?? "✦";

  return (
    <div className={`element-art bg-gradient-to-br ${artClassByCard(card)} ${compact ? "h-20" : "h-28"}`}>
      <div className="absolute inset-0 opacity-35">
        <div className="absolute left-3 top-3 h-8 w-8 rounded-full border-2 border-white/70" />
        <div className="absolute right-5 top-5 h-4 w-4 rounded-full bg-white/70" />
        <div className="absolute bottom-2 left-1/2 h-12 w-12 -translate-x-1/2 rotate-45 rounded-md border border-white/45" />
      </div>
      <div className="relative flex h-full items-center justify-between px-3">
        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.18em] text-white/75">{card.cardType === "material" ? "물질" : "원소"}</div>
          <div className="text-3xl font-black text-white drop-shadow">{symbol}</div>
        </div>
        <div className="text-5xl drop-shadow-[0_0_16px_rgba(255,255,255,0.55)]">{icon}</div>
      </div>
    </div>
  );
}
