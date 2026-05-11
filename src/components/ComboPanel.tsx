import { CardInstance, ComboRecipe } from "../types/game";
import { Badge } from "./Badge";

interface ComboPanelProps {
  combos: Array<{ combo: ComboRecipe; cards: CardInstance[] }>;
  canAct: boolean;
  comboUsedThisTurn: boolean;
  onCombo: (comboId: string) => void;
}

export function ComboPanel({ combos, canAct, comboUsedThisTurn, onCombo }: ComboPanelProps) {
  return (
    <div className="panel tablet-panel">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-amber-100">조합 가능</h2>
        {comboUsedThisTurn && <Badge tone="slate">이번 턴 완료</Badge>}
      </div>
      <div className="mt-3 space-y-2 overflow-auto pr-1">
        {combos.length === 0 ? (
          <p className="rounded bg-stone-900/60 px-3 py-5 text-center text-base font-semibold text-stone-300">현재 조합 가능한 물질이 없습니다.</p>
        ) : (
          combos.map(({ combo, cards }) => (
            <button key={combo.id} type="button" disabled={!canAct || comboUsedThisTurn} onClick={() => onCombo(combo.id)} className="combo-button combo-glow">
              <div className="flex items-center justify-between gap-2">
                <div className="text-lg font-black text-emerald-100">
                  {cards.map((card) => card.symbol).join(" + ")} {"->"} {combo.formula}
                </div>
                <Badge tone="green">
                  공격 {combo.material.attack} / 체력 {combo.material.hp}
                </Badge>
              </div>
              <div className="mt-1 text-base font-black text-emerald-100">{combo.name}</div>
              <p className="mt-1 line-clamp-2 text-sm leading-6 text-stone-200">{combo.description}</p>
              <div className="mt-2 rounded bg-emerald-300/15 px-3 py-2 text-center text-sm font-black text-emerald-100">조합하기</div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
