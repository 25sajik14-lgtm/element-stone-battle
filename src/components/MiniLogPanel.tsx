interface MiniLogPanelProps {
  log: string[];
  mode: "mini" | "expanded" | "hidden";
  onMode: (mode: "mini" | "expanded" | "hidden") => void;
}

export function MiniLogPanel({ log, mode, onMode }: MiniLogPanelProps) {
  const lines = mode === "expanded" ? log.slice(0, 20) : log.slice(0, 3);

  return (
    <section className="side-section log-section">
      <div className="flex items-center justify-between gap-2">
        <h3>전투 로그</h3>
        <div className="flex gap-1">
          <button type="button" className="tiny-button" onClick={() => onMode(mode === "expanded" ? "mini" : "expanded")}>
            {mode === "expanded" ? "접기" : "펼치기"}
          </button>
          <button type="button" className="tiny-button" onClick={() => onMode(mode === "hidden" ? "mini" : "hidden")}>
            {mode === "hidden" ? "보기" : "숨기기"}
          </button>
        </div>
      </div>
      {mode !== "hidden" && (
        <div className="mt-2 space-y-1 overflow-auto pr-1">
          {lines.map((line, index) => (
            <div key={`${line}-${index}`} className="line-clamp-2 rounded bg-stone-950/55 px-2 py-1.5 text-xs leading-5 text-stone-100">
              {line}
            </div>
          ))}
        </div>
      )}
      {mode === "hidden" && <p className="side-muted mt-2">중요한 이벤트는 중앙 toast로 표시됩니다.</p>}
    </section>
  );
}
