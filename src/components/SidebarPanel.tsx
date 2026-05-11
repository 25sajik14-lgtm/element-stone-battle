import { CardInstance, ComboRecipe, Difficulty, ElementCard, PlayerId } from "../types/game";
import { CardDetailPanel, SelectedCardDetail } from "./CardDetailPanel";
import { MiniLogPanel } from "./MiniLogPanel";

interface SidebarPanelProps {
  difficulty: Difficulty;
  currentPlayer: PlayerId;
  actionPoints: number;
  turnNumber: number;
  selectedDetail?: SelectedCardDetail;
  selectedAttackerId?: string;
  combos: Array<{ combo: ComboRecipe; cards: CardInstance[] }>;
  canAct: boolean;
  comboUsedThisTurn: boolean;
  methaneBurnAvailable: boolean;
  methaneBurnUsedThisTurn: boolean;
  greenhouseAvailable: boolean;
  log: string[];
  logMode: "mini" | "expanded" | "hidden";
  onLogMode: (mode: "mini" | "expanded" | "hidden") => void;
  onDraw: () => void;
  onEndTurn: () => void;
  onHome: () => void;
  onCombo: (comboId: string) => void;
  onMethaneBurn: () => void;
  onPlayCard: (card: ElementCard) => void;
  onSelectAttack: (card: CardInstance) => void;
  onCancelAttack: () => void;
  onCloseDetail: () => void;
}

export function SidebarPanel({
  difficulty,
  currentPlayer,
  actionPoints,
  turnNumber,
  selectedDetail,
  selectedAttackerId,
  combos,
  canAct,
  comboUsedThisTurn,
  methaneBurnAvailable,
  methaneBurnUsedThisTurn,
  greenhouseAvailable,
  log,
  logMode,
  onLogMode,
  onDraw,
  onEndTurn,
  onHome,
  onCombo,
  onMethaneBurn,
  onPlayCard,
  onSelectAttack,
  onCancelAttack,
  onCloseDetail,
}: SidebarPanelProps) {
  const isPlayerTurn = currentPlayer === "A";
  const guide = isPlayerTurn ? (selectedAttackerId ? "공격 대상을 선택하세요." : "카드를 선택하고 행동하세요.") : "컴퓨터가 행동 중입니다.";

  return (
    <aside className="sidebar-panel">
      <section className="side-title">
        <h1>원소스톤</h1>
        <p>물질 조합 배틀</p>
      </section>

      <section className="side-section">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="info-pill">난이도 {difficulty === "easy" ? "하" : "중"}</div>
          <div className="info-pill">{turnNumber}턴</div>
          <div className="info-pill col-span-2">현재 턴: {isPlayerTurn ? "플레이어" : "컴퓨터"}</div>
          <div className="info-pill col-span-2 action-pill">행동력 {actionPoints}/2</div>
        </div>
        <p className="mt-2 rounded bg-cyan-950/40 px-3 py-2 text-sm font-bold text-cyan-100">{guide}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className="side-button primary" disabled={!canAct} onClick={onDraw}>카드 뽑기</button>
          <button type="button" className="side-button danger" disabled={!isPlayerTurn} onClick={onEndTurn}>턴 종료</button>
          <button type="button" className="side-button" disabled={!selectedAttackerId} onClick={onCancelAttack}>공격 취소</button>
          <button type="button" className="side-button" onClick={onHome}>처음으로</button>
        </div>
      </section>

      <section className="side-section combo-side">
        <div className="flex items-center justify-between">
          <h3>조합 가능</h3>
          {comboUsedThisTurn && <span className="text-xs font-bold text-stone-300">완료</span>}
        </div>
        <div className="mt-2 space-y-2 overflow-auto pr-1">
          {combos.length === 0 ? (
            <p className="side-muted">현재 조합 가능한 물질이 없습니다.</p>
          ) : (
            combos.map(({ combo, cards }) => (
              <button key={combo.id} type="button" className="side-combo-button combo-glow" disabled={!canAct || comboUsedThisTurn} onClick={() => onCombo(combo.id)}>
                <span>{cards.map((card) => card.symbol).join(" + ")} → {combo.formula}</span>
                <b>{combo.name}</b>
                <em>조합</em>
              </button>
            ))
          )}
        </div>

        <div className="mt-4 border-t border-amber-200/20 pt-3">
          <h3>특수 시너지</h3>
          <div className="mt-2 space-y-2">
            {greenhouseAvailable && (
              <div className="side-combo-button combo-glow cursor-default">
                <span>CO2 + CH4</span>
                <b>온실 효과</b>
                <em>자동</em>
              </div>
            )}
            {methaneBurnAvailable ? (
              <button type="button" className="side-combo-button combo-glow" disabled={!canAct || methaneBurnUsedThisTurn} onClick={onMethaneBurn}>
                <span>O2 + CH4</span>
                <b>메테인 연소</b>
                <em>{methaneBurnUsedThisTurn ? "완료" : "발동"}</em>
              </button>
            ) : (
              <p className="side-muted">특수 시너지가 없습니다.</p>
            )}
          </div>
        </div>
      </section>

      <CardDetailPanel
        detail={selectedDetail}
        canAct={canAct}
        isSelectedAttacker={Boolean(selectedDetail?.card && "instanceId" in selectedDetail.card && selectedDetail.card.instanceId === selectedAttackerId)}
        onPlayCard={onPlayCard}
        onSelectAttack={onSelectAttack}
        onClose={onCloseDetail}
      />

      <MiniLogPanel log={log} mode={logMode} onMode={onLogMode} />
    </aside>
  );
}
