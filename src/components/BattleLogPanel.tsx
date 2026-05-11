interface BattleLogPanelProps {
  log: string[];
  visible: boolean;
}

export function BattleLogPanel({ log, visible }: BattleLogPanelProps) {
  if (!visible) {
    return (
      <div className="mini-log panel tablet-panel">
        <h2 className="text-lg font-black text-amber-100">미니 로그</h2>
        <div className="mt-2 space-y-2">
          {log.slice(0, 3).map((line, index) => (
            <div key={`${line}-${index}`} className="line-clamp-1 rounded bg-stone-950/55 px-3 py-2 text-sm text-stone-100">
              {line}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="panel tablet-panel min-h-0">
      <h2 className="text-xl font-black text-amber-100">전투 로그</h2>
      <div className="mt-3 max-h-[210px] space-y-2 overflow-auto pr-1">
        {log.slice(0, 5).map((line, index) => (
          <div key={`${line}-${index}`} className="rounded bg-stone-950/55 px-3 py-2 text-sm leading-6 text-stone-100">
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}
