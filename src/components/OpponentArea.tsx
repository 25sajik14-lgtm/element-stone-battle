import { CardInstance, PlayerState } from "../types/game";
import { ScrollableCardRow } from "./ScrollableCardRow";

interface OpponentAreaProps {
  player: PlayerState;
  isCurrent: boolean;
  selectedAttackerId?: string;
  onInspect: (card: CardInstance) => void;
  onAttackCard: (card: CardInstance) => void;
}

export function OpponentArea({ player, isCurrent, selectedAttackerId, onInspect, onAttackCard }: OpponentAreaProps) {
  return (
    <section className={`board-zone opponent-zone ${isCurrent ? "is-active" : ""}`}>
      <div className="zone-header">
        <div>
          <h2>컴퓨터</h2>
          <p>상대 손패 {player.hand.length}장</p>
          {player.greenhouseTurns > 0 && <p className="mt-1 inline-flex rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-black text-emerald-100">온실 효과 {player.greenhouseTurns}턴</p>}
        </div>
        <div className={`hero-health compact ${player.heroAnimation ?? ""}`}>
          <span>체력</span>
          <b>{player.health}</b>
          {player.heroFloatingDamage && <div className="floating-damage hero-damage">-{player.heroFloatingDamage}</div>}
        </div>
      </div>
      <div className="opponent-hand-stack" aria-label={`상대 손패 ${player.hand.length}장`}>
        {player.hand.slice(0, 8).map((_, index) => (
          <div key={index} className="card-back stacked" style={{ marginLeft: index === 0 ? 0 : -34 }} />
        ))}
        <strong>{player.hand.length}장</strong>
      </div>
      <div className="row-label opponent-field-label">상대 필드</div>
      <ScrollableCardRow
        cards={player.field}
        size="opponentField"
        emptyText="상대 필드가 비어 있습니다"
        selectedId={selectedAttackerId}
        onCardClick={(card) => {
          const instance = card as CardInstance;
          if (selectedAttackerId) onAttackCard(instance);
          else onInspect(instance);
        }}
      />
    </section>
  );
}
