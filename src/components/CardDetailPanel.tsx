import { CardBase, CardInstance, ElementCard } from "../types/game";
import { ElementArt } from "./ElementArt";
import { getCardEffectText } from "./ElementCardView";

export interface SelectedCardDetail {
  card: CardBase | CardInstance;
  zone: "hand" | "ownField" | "opponentField";
}

interface CardDetailPanelProps {
  detail?: SelectedCardDetail;
  canAct: boolean;
  isSelectedAttacker: boolean;
  onPlayCard: (card: ElementCard) => void;
  onSelectAttack: (card: CardInstance) => void;
  onClose: () => void;
}

const isInstance = (card: CardBase | CardInstance): card is CardInstance => "instanceId" in card;

export function CardDetailPanel({ detail, canAct, isSelectedAttacker, onPlayCard, onSelectAttack, onClose }: CardDetailPanelProps) {
  if (!detail) {
    return (
      <section className="side-section">
        <h3>선택한 카드 정보</h3>
        <p className="side-muted">카드를 누르면 성질, 효과, 조합 힌트를 여기에서 확인할 수 있습니다.</p>
      </section>
    );
  }

  const { card, zone } = detail;
  const symbol = card.cardType === "material" ? card.formula : card.symbol;
  const name = card.cardType === "material" ? card.name : zone === "hand" ? "카드 내기 전 퀴즈로 확인" : (card as ElementCard).name;
  const hints = card.cardType === "material" ? [] : (card as ElementCard).comboHints;

  return (
    <section className="side-section card-detail-panel">
      <div className="flex items-center gap-3">
        <div className="detail-art">
          <ElementArt card={card} compact />
        </div>
        <div>
          <h3>{symbol}</h3>
          <p className="font-bold text-amber-100">{name}</p>
          <p className="text-sm text-stone-200">공격 {card.attack} / 체력 {card.hp}</p>
        </div>
      </div>
      <div className="mt-3 space-y-2 text-sm leading-6 text-stone-100">
        <p><b>성질</b>: {card.description}</p>
        <p><b>효과</b>: {getCardEffectText(card)}</p>
        {hints.length > 0 && <p><b>조합 힌트</b>: {hints.slice(0, 2).join(" / ")}</p>}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {zone === "hand" && card.cardType !== "material" && (
          <button type="button" disabled={!canAct} className="side-button primary" onClick={() => onPlayCard(card as ElementCard)}>
            이 카드 내기
          </button>
        )}
        {zone === "ownField" && isInstance(card) && (
          <button type="button" disabled={!canAct || card.hasAttacked || card.attack <= 0} className="side-button primary" onClick={() => onSelectAttack(card)}>
            공격 선택
          </button>
        )}
        <button type="button" className="side-button" onClick={onClose}>
          닫기
        </button>
      </div>
      {isSelectedAttacker && <p className="mt-2 rounded bg-cyan-950/60 px-3 py-2 text-sm font-bold text-cyan-100">공격할 상대 카드나 본체를 선택하세요.</p>}
    </section>
  );
}
