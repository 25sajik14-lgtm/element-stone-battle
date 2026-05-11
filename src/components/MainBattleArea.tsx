import { CardInstance, ElementCard, PlayerState } from "../types/game";
import { OpponentArea } from "./OpponentArea";
import { PlayerMainArea } from "./PlayerMainArea";

interface MainBattleAreaProps {
  opponent: PlayerState;
  player: PlayerState;
  currentTurn: "A" | "B";
  turnNumber: number;
  canAct: boolean;
  selectedAttackerId?: string;
  onInspectHand: (card: ElementCard) => void;
  onInspectOwnField: (card: CardInstance) => void;
  onInspectOpponentField: (card: CardInstance) => void;
  onSelectAttack: (card: CardInstance) => void;
  onAttackCard: (card: CardInstance) => void;
}

export function MainBattleArea({ opponent, player, currentTurn, turnNumber, canAct, selectedAttackerId, onInspectHand, onInspectOwnField, onInspectOpponentField, onSelectAttack, onAttackCard }: MainBattleAreaProps) {
  return (
    <section className="main-board-panel">
      <OpponentArea player={opponent} isCurrent={currentTurn === "B"} selectedAttackerId={selectedAttackerId} onInspect={onInspectOpponentField} onAttackCard={onAttackCard} />
      <section className="battle-focus-zone" aria-label="전투 효과 영역" />
      <PlayerMainArea
        player={player}
        isCurrent={currentTurn === "A"}
        currentTurn={turnNumber}
        canAct={canAct}
        selectedAttackerId={selectedAttackerId}
        onInspectHand={onInspectHand}
        onInspectField={onInspectOwnField}
        onSelectAttack={onSelectAttack}
      />
    </section>
  );
}
