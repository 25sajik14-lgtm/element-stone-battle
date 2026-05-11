import { CardInstance, ElementCard, PlayerState } from "../types/game";
import { ElementCardView } from "./ElementCardView";
import { Badge } from "./Badge";

interface PlayerBoardProps {
  player: PlayerState;
  isCurrent: boolean;
  currentTurn: number;
  selectedAttackerId?: string;
  canAct: boolean;
  side: "top" | "bottom";
  onPlayCard: (card: ElementCard) => void;
  onSelectAttacker: (card: CardInstance) => void;
  onAttackCard: (target: CardInstance) => void;
}

export function PlayerBoard({ player, isCurrent, currentTurn, selectedAttackerId, canAct, side, onPlayCard, onSelectAttacker, onAttackCard }: PlayerBoardProps) {
  const title = player.id === "A" ? "플레이어 A" : "컴퓨터";
  const isOpponentTarget = !isCurrent && Boolean(selectedAttackerId);
  const isBottom = side === "bottom";

  return (
    <section className={`player-strip ${isCurrent ? "is-active" : ""} ${isBottom ? "player-bottom" : "player-top"}`}>
      <div className={`flex items-center justify-between gap-4 ${isBottom ? "" : "flex-row-reverse"}`}>
        <div>
          <h2 className="text-xl font-black text-amber-100">{title}</h2>
          <div className="mt-1 flex flex-wrap gap-1">
            {player.waterExplosionReady && <Badge tone="red">물 반응 폭발 준비</Badge>}
            {player.nextAttackPenalty > 0 && <Badge tone="violet">다음 일반 공격 -1</Badge>}
            {player.metalEquipmentUsed && <Badge tone="amber">금속 장비 발동</Badge>}
          </div>
        </div>
        <div className={`hero-health ${player.heroAnimation ?? ""}`}>
          <div className="text-xs font-bold text-rose-100">체력</div>
          <div className="text-3xl font-black text-white">{player.health}</div>
          {player.heroFloatingDamage && <div className="floating-damage hero-damage">-{player.heroFloatingDamage}</div>}
        </div>
      </div>

      {!isBottom && (
        <div className="mt-3 flex justify-center gap-2">
          {player.hand.map((_, index) => (
            <div key={index} className="card-back" />
          ))}
        </div>
      )}

      <div className="mt-4">
        <div className="mb-2 text-center text-sm font-black text-amber-100">{isBottom ? "내 필드" : "상대 필드"}</div>
        <div className="field-row">
          {player.field.length === 0 ? (
            <div className="empty-field">필드가 비어 있습니다</div>
          ) : (
            player.field.map((card) => {
              const cannotAttack = !isCurrent || card.hasAttacked || card.playedTurn === currentTurn || !canAct || card.attack <= 0;
              return (
                <ElementCardView
                  key={card.instanceId}
                  card={card}
                  variant="field"
                  size={isBottom ? "ownField" : "opponentField"}
                  active={selectedAttackerId === card.instanceId}
                  disabled={isOpponentTarget ? false : cannotAttack}
                  onClick={() => {
                    if (isOpponentTarget) onAttackCard(card);
                    else if (!cannotAttack) onSelectAttacker(card);
                  }}
                />
              );
            })
          )}
        </div>
      </div>

      {isBottom && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-lg font-black text-amber-100">내 손패</div>
            <div className="text-sm font-semibold text-amber-100/70">덱 {player.deck.length}장</div>
          </div>
          <div className="hand-row">
            {player.hand.map((card, index) => (
              <ElementCardView
                key={`${player.id}-${card.symbol}-${index}`}
                card={card}
                variant="hand"
                size="hand"
                disabled={!isCurrent || !canAct}
                onClick={() => isCurrent && canAct && onPlayCard(card)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
