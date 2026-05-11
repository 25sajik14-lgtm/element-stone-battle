import { MATERIAL_COMBOS } from "../data/combos";
import { ELEMENTS } from "../data/elements";
import { CardInstance, ComboRecipe, ElementCard, MaterialCard, PlayerId, PlayerState } from "../types/game";
import { shuffle } from "./random";

export const makeDeck = (): ElementCard[] => shuffle([...ELEMENTS, ...ELEMENTS]);

export const isMaterialCard = (card: CardInstance): card is CardInstance & MaterialCard => card.cardType === "material";

export const createFieldCard = (card: ElementCard, owner: PlayerId, turnNumber: number): CardInstance => ({
  ...card,
  cardType: "element",
  hp: card.hp,
  maxHp: card.maxHp,
  baseMaxHp: card.maxHp,
  metalBonusHp: 0,
  instanceId: `${owner}-${card.symbol}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  owner,
  playedTurn: turnNumber,
  hasAttacked: false,
  animationClass: "summon-glow",
});

export const createMaterialInstance = (recipe: ComboRecipe, owner: PlayerId, turnNumber: number, bonusAttack = 0): CardInstance => ({
  ...recipe.material,
  id: recipe.id,
  formula: recipe.formula,
  name: recipe.name,
  description: recipe.description,
  attack: recipe.material.attack + bonusAttack,
  hp: recipe.material.hp,
  maxHp: recipe.material.maxHp,
  baseMaxHp: recipe.material.maxHp,
  metalBonusHp: 0,
  instanceId: `${owner}-${recipe.formula}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  owner,
  playedTurn: recipe.material.effects.includes("charge") ? turnNumber - 1 : turnNumber,
  hasAttacked: false,
  animationClass: recipe.id === "nacl" || recipe.id === "ch4" ? "big-explosion" : "summon-glow",
});

export const drawCards = (player: PlayerState, count: number): PlayerState => {
  let deck = [...player.deck];
  let discard = player.discard.filter((card): card is ElementCard => card.cardType !== "material");
  const hand = [...player.hand];

  for (let index = 0; index < count; index += 1) {
    if (deck.length === 0) {
      deck = discard.length > 0 ? shuffle(discard) : shuffle(ELEMENTS);
      discard = [];
    }
    const next = deck[0];
    deck = deck.slice(1);
    hand.push(next);
  }

  return { ...player, deck, discard, hand };
};

export const isNobleGasCard = (card: CardInstance) => card.cardType !== "material" && ["He", "Ne", "Ar"].includes(card.symbol);
export const isMetalElementCard = (card: CardInstance) => card.cardType !== "material" && ["Fe", "Cu", "Al", "Au", "Ag", "Mg", "Ca"].includes(card.symbol);
export const isAlkaliMetalCard = (card: CardInstance) => ["Li", "Na", "K"].includes(card.symbol) || card.tags.includes("알칼리 금속");

export const isShieldCard = (card: CardInstance) => isNobleGasCard(card) || card.tags.includes("방어막") || (card.effects as string[]).includes("shield");
export const hasNobleShield = (player: PlayerState) => player.field.some(isShieldCard);
export const hasStableShield = (card: CardInstance) => isNobleGasCard(card);
export const hasAlkaliChain = (player: PlayerState) => player.field.filter(isAlkaliMetalCard).length >= 2;
export const getMetalBondBonus = (player: PlayerState) => Math.min(2, Math.max(0, player.field.filter(isMetalElementCard).length - 1));
export const hasMetalPair = (player: PlayerState) => getMetalBondBonus(player) > 0;

export const findAvailableCombos = (field: CardInstance[]): Array<{ combo: ComboRecipe; cards: CardInstance[] }> => {
  const elementField = field.filter((card) => card.cardType !== "material");
  const results: Array<{ combo: ComboRecipe; cards: CardInstance[] }> = [];

  for (const combo of MATERIAL_COMBOS) {
    const usedIds = new Set<string>();
    const cards = combo.requiredSymbols
      .map((symbol) => {
        const card = elementField.find((candidate) => candidate.symbol === symbol && !usedIds.has(candidate.instanceId));
        if (card) usedIds.add(card.instanceId);
        return card;
      })
      .filter(Boolean) as CardInstance[];

    if (cards.length === combo.requiredSymbols.length) {
      results.push({ combo, cards });
    }
  }

  return results;
};

export const reduceSpecialDamageForStableShield = (damage: number, target: CardInstance) => (hasStableShield(target) ? Math.max(1, damage - 1) : damage);

export const calculateAttackDamage = (attacker: CardInstance, player: PlayerState, target: PlayerState) => {
  const isAlkali = isAlkaliMetalCard(attacker);
  const waterExplosion = isAlkali && player.waterExplosionReady;
  let damage = attacker.attack;
  const notes: string[] = [];

  if (waterExplosion) {
    damage += 3;
    notes.push("물 반응 폭발! 1족 원소는 물과 반응하여 수소 기체를 발생시킵니다.");
  } else if (isAlkali && hasAlkaliChain(player)) {
    damage += 1;
    notes.push("알칼리 금속 연쇄! 1족 원소들의 일반 공격력이 증가했습니다.");
  }

  if (target.nextAttackPenalty > 0) {
    damage = Math.max(0, damage - target.nextAttackPenalty);
    notes.push("상대 약화 효과로 일반 공격 피해가 1 감소했습니다.");
  }

  if (isAlkali) {
    notes.push("반응성 공격! 공격 후 자신의 체력이 1 감소합니다.");
  }

  return { damage, waterExplosion, selfDamage: isAlkali ? 1 : 0, notes };
};
