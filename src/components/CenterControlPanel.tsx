import { CardInstance, GameState } from "../types/game";
import { Badge } from "./Badge";

interface CenterControlPanelProps {
  state: GameState;
  selectedCard?: CardInstance;
  canAct: boolean;
  isComputerTurn: boolean;
  directAttackBlocked: boolean;
  logVisible: boolean;
  onDraw: () => void;
  onEndTurn: () => void;
  onAttackHero: () => void;
  onCancelAttack: () => void;
  onToggleLog: () => void;
}

const cardEffectText = (card?: CardInstance) => {
  if (!card) return "";
  if (card.tags.includes("알칼리 금속")) return "공격 후 체력 -1. 물 반응 폭발 상태면 피해 +3.";
  if (card.tags.includes("방어막") || card.tags.includes("18족")) return "방어막으로 본체 직접 공격을 막습니다.";
  if (card.cardType === "material") return card.description;
  return card.description;
};

export function CenterControlPanel({ state, selectedCard, canAct, isComputerTurn, directAttackBlocked, logVisible, onDraw, onEndTurn, onAttackHero, onCancelAttack, onToggleLog }: CenterControlPanelProps) {
  const guide = isComputerTurn
    ? "컴퓨터가 행동을 선택하는 중입니다."
    : selectedCard
      ? "공격 대상을 선택하세요."
      : state.actionPoints > 0
        ? "내 턴입니다. 카드를 내거나 공격하세요."
        : "행동력이 없습니다. 턴이 자동 종료됩니다.";

  return (
    <div className="panel tablet-panel text-center">
      <h2 className="text-xl font-black text-amber-100">전투 조작</h2>
      <div className="mt-3 rounded-xl border border-cyan-300/35 bg-cyan-950/35 px-4 py-3 text-lg font-black text-cyan-100">{guide}</div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <Badge tone="green">행동력 {state.actionPoints}/2</Badge>
        <Badge tone="blue">현재 턴: {state.currentPlayer === "A" ? "플레이어" : "컴퓨터"}</Badge>
      </div>

      {selectedCard && (
        <div className="mt-3 rounded-xl border border-amber-400/40 bg-stone-950/50 p-3 text-left">
          <div className="flex items-center justify-between gap-3">
            <div className="text-2xl font-black text-amber-100">{selectedCard.symbol}</div>
            <div className="text-lg font-black text-stone-100">공격 {selectedCard.attack} / 체력 {selectedCard.hp}</div>
          </div>
          <p className="mt-2 line-clamp-3 text-base leading-7 text-stone-100">{cardEffectText(selectedCard)}</p>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={onDraw} disabled={!canAct} className="control-button tablet-button">카드 뽑기</button>
        <button type="button" onClick={onEndTurn} disabled={Boolean(state.pendingQuiz) || isComputerTurn} className="control-button tablet-button">턴 종료</button>
        <button type="button" onClick={onCancelAttack} disabled={!selectedCard} className="control-button tablet-button">공격 취소</button>
        <button type="button" onClick={onToggleLog} className="control-button tablet-button">{logVisible ? "로그 숨기기" : "로그 보기"}</button>
      </div>

      <button type="button" disabled={!canAct || !selectedCard || directAttackBlocked} onClick={onAttackHero} className="hero-attack-button mt-3 min-h-[52px]">
        선택 카드로 상대 본체 공격
      </button>
      {directAttackBlocked && <p className="mt-2 rounded bg-violet-950/70 px-3 py-2 text-sm font-semibold leading-6 text-violet-100">방어막 카드가 있어 본체 직접 공격이 막혔습니다.</p>}
    </div>
  );
}
