import { CardBase, CardInstance, ElementCard, PlayerState } from "../types/game";
import { ScrollableCardRow } from "./ScrollableCardRow";

interface PlayerMainAreaProps {
  player: PlayerState;
  isCurrent: boolean;
  currentTurn: number;
  canAct: boolean;
  selectedAttackerId?: string;
  onInspectHand: (card: ElementCard) => void;
  onInspectField: (card: CardInstance) => void;
  onSelectAttack: (card: CardInstance) => void;
}

export function PlayerMainArea({ player, isCurrent, currentTurn, canAct, selectedAttackerId, onInspectHand, onInspectField, onSelectAttack }: PlayerMainAreaProps) {
  return (
    <section className={`board-zone player-main-zone ${isCurrent ? "is-active" : ""}`}>
      <div className="zone-header">
        <div>
          <h2>플레이어 A</h2>
          <p>내 필드와 손패</p>
          {player.greenhouseTurns > 0 && <p className="mt-1 inline-flex rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-black text-emerald-100">온실 효과 {player.greenhouseTurns}턴</p>}
        </div>
        <div className={`hero-health compact ${player.heroAnimation ?? ""}`}>
          <span>체력</span>
          <b>{player.health}</b>
          {player.heroFloatingDamage && <div className="floating-damage hero-damage">-{player.heroFloatingDamage}</div>}
        </div>
      </div>
      <div className="player-field-block">
        <div className="row-label">내 필드</div>
        <ScrollableCardRow
          cards={player.field}
          size="ownField"
          emptyText="내 필드가 비어 있습니다"
          selectedId={selectedAttackerId}
          onCardClick={(card) => {
            const instance = card as CardInstance;
            onInspectField(instance);
            if (canAct && !instance.hasAttacked && instance.playedTurn !== currentTurn && instance.attack > 0) onSelectAttack(instance);
          }}
        />
      </div>
      <div className="player-hand-block">
        <div className="row-label">내 손패 <span>덱 {player.deck.length}장</span></div>
        <ScrollableCardRow
          cards={player.hand as CardBase[]}
          size="hand"
          emptyText="손패가 비어 있습니다"
          showControls
          onCardClick={(card) => onInspectHand(card as ElementCard)}
        />
      </div>
    </section>
  );
}
