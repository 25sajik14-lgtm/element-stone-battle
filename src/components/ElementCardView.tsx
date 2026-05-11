import { CardBase, CardInstance, ElementCard } from "../types/game";
import { Badge } from "./Badge";
import { ElementArt } from "./ElementArt";

interface ElementCardViewProps {
  card: CardBase | CardInstance;
  variant: "hand" | "field";
  size?: "hand" | "ownField" | "opponentField";
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

const tagTone = (tag: string) => {
  if (tag.includes("18족") || tag.includes("방어막")) return "blue";
  if (tag.includes("알칼리")) return "red";
  if (tag.includes("금속")) return "amber";
  if (tag.includes("탄소") || tag.includes("온실")) return "green";
  if (tag.includes("물질")) return "violet";
  return "slate";
};

export const getCardEffectText = (card: CardBase) => {
  if (card.cardType === "material") {
    if (card.effects.includes("charge")) return "소환된 턴에도 바로 공격 가능";
    if (card.effects.includes("oxygenChoice")) return "소환 시 산소 호흡 또는 산소 연소 보조 선택";
    if (card.effects.includes("shield")) return "방어막: 본체 직접 공격을 막음";
    if (card.effects.includes("damageTwoEnemyCard")) return "소환 시 상대 필드 카드 1장에 2 특수 피해";
    if (card.effects.includes("healOne")) return "소환 시 체력 +1, 물 반응 폭발 1회 준비";
    if (card.effects.includes("weakenEnemyCardAttack")) return "소환 시 상대 카드 1장의 공격력 -1";
    if (card.effects.includes("methaneBurn")) return "O2와 함께 있으면 메테인 연소 가능";
    if (card.effects.includes("greenhousePartner")) return "CO2와 CH4가 함께 있으면 온실 효과";
    return "공격형 물질 카드";
  }

  const element = card as ElementCard;
  if (element.tags.includes("알칼리 금속")) return "공격 후 자신의 체력 -1. 물 반응 폭발 가능.";
  if (element.tags.includes("18족")) return "비활성 방어막. 안정한 보호막으로 특수 피해 -1.";
  if (element.effects.includes("metalEquipment")) return "금속 결속: 금속 2장 +1, 3장 이상 +2 체력.";
  if (element.effects.includes("carbonTransform")) return "CO2, CH4 조합 시 생성 물질 공격력 +1.";
  return element.comboHints[0] ?? "조합 재료로 사용할 수 있음.";
};

export function ElementCardView({ card, variant, size = variant === "hand" ? "hand" : "ownField", active = false, disabled = false, onClick }: ElementCardViewProps) {
  const instance = card as CardInstance;
  const isField = variant === "field";
  const isShield = card.tags.includes("18족") || card.tags.includes("방어막") || (card.effects as string[]).includes("shield");
  const symbol = card.cardType === "material" ? card.formula : card.symbol;
  const title = card.cardType === "material" ? card.name : symbol;
  const subtitle = card.cardType === "material" ? card.formula : (card as ElementCard).group;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={`${title}\n${card.description}\n효과: ${getCardEffectText(card)}`}
      className={`card-frame card-${size} group relative shrink-0 p-2 text-left transition ${instance.animationClass ?? ""} ${
        active ? "ring-4 ring-cyan-300" : ""
      } ${disabled ? "cursor-not-allowed opacity-65" : "hover:-translate-y-1 hover:brightness-110"}`}
    >
      <ElementArt card={card} compact />

      <div className="mt-2 flex items-start justify-between gap-2 pb-8">
        <div>
          <div className="text-3xl font-black tracking-normal text-amber-50 drop-shadow">{symbol}</div>
          <div className="text-xs font-bold text-amber-100/75">{subtitle}</div>
        </div>
        <div className="flex max-w-[72px] flex-wrap justify-end gap-1">
          {isShield && <Badge tone="blue">방어막</Badge>}
          {isField && instance.hasAttacked && <Badge tone="slate">공격 완료</Badge>}
        </div>
      </div>

      <div className="absolute bottom-12 left-2 right-2 flex justify-center">
        <Badge tone={tagTone(card.tags[0] ?? "원소")}>{card.tags[0] ?? "원소"}</Badge>
      </div>

      <div className="stat-bubble stat-attack">{card.attack}</div>
      <div className="stat-bubble stat-health">{card.hp}</div>
      {instance.floatingDamage && <div className="floating-damage">-{instance.floatingDamage}</div>}
    </button>
  );
}
