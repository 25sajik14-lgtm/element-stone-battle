interface BadgeProps {
  children: React.ReactNode;
  tone?: "blue" | "green" | "amber" | "red" | "slate" | "violet";
}

const toneClass = {
  blue: "border-sky-300 bg-sky-100 text-sky-900",
  green: "border-emerald-300 bg-emerald-100 text-emerald-900",
  amber: "border-amber-300 bg-amber-100 text-amber-950",
  red: "border-rose-300 bg-rose-100 text-rose-900",
  slate: "border-slate-300 bg-slate-100 text-slate-800",
  violet: "border-violet-300 bg-violet-100 text-violet-900",
};

export function Badge({ children, tone = "slate" }: BadgeProps) {
  return <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-bold ${toneClass[tone]}`}>{children}</span>;
}
