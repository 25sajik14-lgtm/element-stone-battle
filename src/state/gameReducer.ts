import { makeComboQuiz, makeElementNameQuiz } from "../utils/quiz";
import {
  calculateAttackDamage,
  createFieldCard,
  createMaterialInstance,
  drawCards,
  findAvailableCombos,
  getMetalBondBonus,
  hasAlkaliChain,
  hasNobleShield,
  hasStableShield,
  isAlkaliMetalCard,
  isMetalElementCard,
  isShieldCard,
  makeDeck,
  reduceSpecialDamageForStableShield,
} from "../utils/gameRules";
import { AnimationClass, CardBase, CardInstance, ComboRecipe, Difficulty, ElementCard, GameState, PlayerId, PlayerState } from "../types/game";

type GameAction =
  | { type: "START_GAME"; difficulty: Difficulty }
  | { type: "SHOW_START" }
  | { type: "REQUEST_PLAY_CARD"; cardSymbol: string }
  | { type: "ANSWER_QUIZ"; answer: string }
  | { type: "COMPUTER_TAKE_ACTION" }
  | { type: "ATTACK_HERO"; attackerId: string }
  | { type: "ATTACK_CARD"; attackerId: string; targetId: string }
  | { type: "REQUEST_COMBO"; comboId: string }
  | { type: "RESOLVE_OXYGEN_CHOICE"; choice: "heal" | "boost" }
  | { type: "RESOLVE_OXYGEN_BOOST"; targetId: string }
  | { type: "USE_METHANE_BURN" }
  | { type: "DRAW_CARD" }
  | { type: "END_TURN" }
  | { type: "SELECT_ATTACKER"; attackerId?: string }
  | { type: "CLEAR_EFFECTS" };

const otherPlayer = (playerId: PlayerId): PlayerId => (playerId === "A" ? "B" : "A");
const playerName = (playerId: PlayerId) => (playerId === "A" ? "플레이어" : "컴퓨터");

const createPlayer = (id: PlayerId): PlayerState => {
  const base: PlayerState = {
    id,
    health: 20,
    deck: makeDeck(),
    hand: [],
    field: [],
    discard: [],
    wrongElements: [],
    waterExplosionReady: false,
    nextAttackPenalty: 0,
    metalEquipmentUsed: false,
    greenhouseTurns: 0,
    methaneBurnUsedThisTurn: false,
  };
  return drawCards(base, 5);
};

export const initialGameState: GameState = {
  screen: "start",
  difficulty: "easy",
  players: { A: createPlayer("A"), B: createPlayer("B") },
  currentPlayer: "A",
  turnNumber: 1,
  actionPoints: 2,
  computerActionAttempts: 0,
  comboUsedThisTurn: false,
  log: ["게임을 시작합니다. 난이도를 선택하세요."],
};

const addLog = (state: GameState, message: string): GameState => ({ ...state, log: [message, ...state.log].slice(0, 20) });
const spendAction = (state: GameState): GameState => ({ ...state, actionPoints: Math.max(0, state.actionPoints - 1) });
const event = (message: string, kind: NonNullable<GameState["battleEvent"]>["kind"]) => ({ id: `${Date.now()}-${Math.random()}`, message, kind });

const clearPlayerEffects = (player: PlayerState): PlayerState => ({
  ...player,
  heroAnimation: undefined,
  heroFloatingDamage: undefined,
  field: player.field.map((card) => ({ ...card, animationClass: undefined, floatingDamage: undefined })),
});

const animateCard = (player: PlayerState, cardId: string, animationClass: AnimationClass, floatingDamage?: number): PlayerState => ({
  ...player,
  field: player.field.map((card) => (card.instanceId === cardId ? { ...card, animationClass, floatingDamage } : card)),
});

const cleanupField = (player: PlayerState): PlayerState => {
  const living: CardInstance[] = [];
  const defeated: CardBase[] = [];
  player.field.forEach((card) => {
    if (card.hp <= 0) defeated.push(card);
    else living.push(card);
  });
  return { ...player, field: living, discard: [...player.discard, ...defeated] };
};

const applyMetalBondToPlayer = (player: PlayerState): PlayerState => {
  const bonus = getMetalBondBonus(player);
  return {
    ...player,
    field: player.field.map((card) => {
      if (!isMetalElementCard(card)) return card;
      const previousBonus = card.metalBonusHp ?? 0;
      const baseMaxHp = card.baseMaxHp ?? card.maxHp - previousBonus;
      const nextMaxHp = baseMaxHp + bonus;
      const nextHp = Math.min(nextMaxHp, Math.max(1, card.hp + bonus - previousBonus));
      return {
        ...card,
        baseMaxHp,
        metalBonusHp: bonus,
        maxHp: nextMaxHp,
        hp: nextHp,
        animationClass: bonus > previousBonus ? "metal-shine" : card.animationClass,
      };
    }),
  };
};

const applyMetalBond = (state: GameState, playerId: PlayerId): GameState => {
  const previousMaxBonus = Math.max(0, ...state.players[playerId].field.filter(isMetalElementCard).map((card) => card.metalBonusHp ?? 0));
  const player = applyMetalBondToPlayer(state.players[playerId]);
  const afterBonus = getMetalBondBonus(player);
  const next = { ...state, players: { ...state.players, [playerId]: player } };
  if (afterBonus > 0 && afterBonus > previousMaxBonus) {
    return addLog({ ...next, battleEvent: event("금속 결속 발동!", "metal") }, "금속 결속 발동! 금속 원소가 모여 더 단단한 방어를 형성합니다.");
  }
  return next;
};

const applyContinuousEffects = (state: GameState): GameState => applyMetalBond(applyMetalBond(state, "A"), "B");

const checkWinner = (state: GameState): GameState => {
  const defeated = (["A", "B"] as PlayerId[]).find((id) => state.players[id].health <= 0);
  if (!defeated) return state;
  const winner = otherPlayer(defeated);
  return addLog({ ...state, screen: "finished", winner, pendingQuiz: undefined, pendingAction: undefined, pendingOxygenChoice: undefined, battleEvent: event(`${playerName(winner)} 승리!`, "system") }, `${playerName(winner)} 승리!`);
};

const hasGreenhousePair = (player: PlayerState) => player.field.some((card) => card.cardType === "material" && card.formula === "CO2") && player.field.some((card) => card.cardType === "material" && card.formula === "CH4");
const hasMethaneBurn = (player: PlayerState) => player.field.some((card) => card.cardType === "material" && card.formula === "O2") && player.field.some((card) => card.cardType === "material" && card.formula === "CH4");

const maybeStartGreenhouse = (state: GameState, playerId: PlayerId): GameState => {
  const player = state.players[playerId];
  if (player.greenhouseTurns > 0 || !hasGreenhousePair(player)) return state;
  const nextPlayer = { ...player, greenhouseTurns: 2 };
  return addLog(
    { ...state, players: { ...state.players, [playerId]: nextPlayer }, battleEvent: event("온실 효과 발동!", "damage") },
    "온실 효과 발동! 이산화 탄소와 메테인은 지구 온난화와 관련 있는 기체입니다. 상대에게 피해를 주지만, 나에게도 피해가 돌아옵니다.",
  );
};

const applyTurnStartEffects = (state: GameState, playerId: PlayerId): GameState => {
  let next = state;
  const opponentId = otherPlayer(playerId);
  const player = next.players[playerId];

  if (player.greenhouseTurns > 0) {
    const remaining = player.greenhouseTurns - 1;
    next = addLog(
      {
        ...next,
        players: {
          ...next.players,
          [playerId]: { ...player, health: player.health - 1, greenhouseTurns: remaining, heroAnimation: "shake-hit", heroFloatingDamage: 1 },
          [opponentId]: { ...next.players[opponentId], health: next.players[opponentId].health - 2, heroAnimation: "shake-hit", heroFloatingDamage: 2 },
        },
        battleEvent: event("온실 효과: 상대 -2, 내 체력 -1", "damage"),
      },
      "온실 효과: 상대 체력 -2, 내 체력 -1",
    );
    next = addLog(next, remaining > 0 ? `온실 효과가 ${remaining}턴 남았습니다.` : "온실 효과가 종료되었습니다.");
  }

  next = maybeStartGreenhouse(next, playerId);
  return checkWinner(next);
};

const endTurn = (state: GameState, reason = "턴을 종료했습니다."): GameState => {
  const nextPlayer = otherPlayer(state.currentPlayer);
  const refreshedNext = {
    ...state.players[nextPlayer],
    methaneBurnUsedThisTurn: false,
    field: state.players[nextPlayer].field.map((card) => ({ ...card, hasAttacked: false })),
  };
  const switched = addLog(
    {
      ...state,
      currentPlayer: nextPlayer,
      actionPoints: 2,
      computerActionAttempts: 0,
      comboUsedThisTurn: false,
      selectedAttackerId: undefined,
      selectedComboId: undefined,
      pendingQuiz: undefined,
      pendingAction: undefined,
      pendingOxygenChoice: undefined,
      turnNumber: state.turnNumber + 1,
      players: { ...state.players, [nextPlayer]: refreshedNext },
      battleEvent: event(`${playerName(nextPlayer)} 턴`, "system"),
    },
    `${reason} 이제 ${playerName(nextPlayer)}의 턴입니다.`,
  );
  return applyTurnStartEffects(applyContinuousEffects(switched), nextPlayer);
};

const applySpecialDamageToCard = (player: PlayerState, targetId: string, baseDamage: number) => {
  const target = player.field.find((card) => card.instanceId === targetId);
  if (!target) return { player, damage: 0, reduced: false };
  const damage = reduceSpecialDamageForStableShield(baseDamage, target);
  const reduced = damage < baseDamage;
  const damaged = animateCard(
    { ...player, field: player.field.map((card) => (card.instanceId === targetId ? { ...card, hp: card.hp - damage } : card)) },
    targetId,
    isShieldCard(target) ? "shield-pulse" : "shake-hit",
    damage,
  );
  return { player: cleanupField(damaged), damage, reduced };
};

const applyOxygenHeal = (state: GameState, playerId: PlayerId): GameState => {
  const player = state.players[playerId];
  return checkWinner(
    addLog(
      {
        ...state,
        pendingOxygenChoice: undefined,
        players: { ...state.players, [playerId]: { ...player, health: Math.min(20, player.health + 2), heroAnimation: "summon-glow" } },
        battleEvent: event("산소 호흡!", "water"),
      },
      "산소 호흡! 산소는 생명 활동과 호흡에 중요한 기체입니다. 내 체력을 2 회복합니다.",
    ),
  );
};

const applyOxygenBoost = (state: GameState, playerId: PlayerId, targetId: string): GameState => {
  const player = state.players[playerId];
  const target = player.field.find((card) => card.instanceId === targetId);
  if (!target) return applyOxygenHeal(state, playerId);
  return checkWinner(
    addLog(
      {
        ...state,
        pendingOxygenChoice: undefined,
        players: {
          ...state.players,
          [playerId]: {
            ...player,
            field: player.field.map((card) => (card.instanceId === targetId ? { ...card, attack: card.attack + 1, animationClass: "summon-glow" } : card)),
          },
        },
        battleEvent: event("산소 연소 보조!", "combo"),
      },
      `산소 연소 보조! ${target.symbol} 카드의 공격력이 1 증가했습니다.`,
    ),
  );
};

const autoResolveComputerOxygen = (state: GameState, playerId: PlayerId): GameState => {
  const player = state.players[playerId];
  if (player.health <= 12) return applyOxygenHeal(state, playerId);
  const target = [...player.field].filter((card) => card.attack > 0).sort((a, b) => b.attack - a.attack)[0];
  return target ? applyOxygenBoost(state, playerId, target.instanceId) : applyOxygenHeal(state, playerId);
};

const applySummonEffects = (state: GameState, playerId: PlayerId, combo: ComboRecipe, material: CardInstance): GameState => {
  const defenderId = otherPlayer(playerId);
  let owner = state.players[playerId];
  let defender = state.players[defenderId];
  const notes: string[] = [];
  const materialEffects = material.effects as string[];

  if (materialEffects.includes("healOne")) {
    owner = { ...owner, health: Math.min(20, owner.health + 1), heroAnimation: "summon-glow" };
    notes.push("내 체력 +1");
  }

  if (materialEffects.includes("enableWaterExplosion")) {
    owner = { ...owner, waterExplosionReady: true };
    notes.push("물 반응 폭발 준비");
  }

  if (materialEffects.includes("damageTwoEnemyCard")) {
    const target = defender.field[0];
    if (target) {
      const result = applySpecialDamageToCard(defender, target.instanceId, 2);
      defender = result.player;
      notes.push(`상대 카드 1장에 ${result.damage} 피해${result.reduced ? " (안정한 보호막 -1)" : ""}`);
    }
  }

  if (materialEffects.includes("weakenEnemyCardAttack")) {
    const target = defender.field.find((card) => card.attack > 0);
    if (target) {
      defender = {
        ...defender,
        field: defender.field.map((card) => (card.instanceId === target.instanceId ? { ...card, attack: Math.max(0, card.attack - 1), animationClass: "shake-hit" } : card)),
      };
      notes.push("상대 카드 1장의 공격력 -1");
    }
  }

  let next = {
    ...state,
    players: { ...state.players, [playerId]: owner, [defenderId]: defender },
  };

  const kind = materialEffects.includes("enableWaterExplosion") ? "water" : materialEffects.includes("shield") ? "shield" : "combo";
  next = addLog({ ...next, battleEvent: event(`${combo.formula} ${combo.name} 소환!`, kind) }, `${combo.formula} ${combo.name} 물질 카드가 소환되었습니다. ${combo.description} ${notes.join(" ")}`);

  if (materialEffects.includes("oxygenChoice")) {
    next = { ...next, pendingOxygenChoice: { playerId, materialId: material.instanceId, mode: "choice" } };
    return playerId === "B" ? autoResolveComputerOxygen(next, playerId) : next;
  }

  next = maybeStartGreenhouse(next, playerId);
  return next;
};

const resolvePlayCardQuiz = (state: GameState, isCorrect: boolean): GameState => {
  const playerId = state.pendingAction?.playerId ?? state.currentPlayer;
  const cardSymbol = state.pendingAction?.cardSymbol;
  const player = state.players[playerId];
  const handIndex = player.hand.findIndex((item) => item.symbol === cardSymbol);
  const card = player.hand[handIndex];
  if (!card) return { ...state, pendingQuiz: undefined, pendingAction: undefined };

  if (!isCorrect) {
    const withWrong = {
      ...state,
      pendingQuiz: undefined,
      pendingAction: undefined,
      players: { ...state.players, [playerId]: { ...player, wrongElements: [...player.wrongElements, card] } },
      battleEvent: event(`오답! ${card.symbol}는 ${card.name}입니다.`, "system"),
    };
    return endTurn(addLog(withWrong, `오답입니다. 정답은 ${card.name}입니다. ${card.symbol} 카드는 손패에 남습니다.`), "오답으로");
  }

  const fieldCard = createFieldCard(card, playerId, state.turnNumber);
  const nextPlayer = { ...player, hand: player.hand.filter((_, index) => index !== handIndex), field: [...player.field, fieldCard] };
  let next = spendAction({ ...state, pendingQuiz: undefined, pendingAction: undefined, players: { ...state.players, [playerId]: nextPlayer }, battleEvent: event(`${card.symbol} 소환`, "system") });
  next = addLog(next, `${card.symbol} 원소 카드가 필드에 놓였습니다. ${card.description}`);
  return checkWinner(applyContinuousEffects(next));
};

const summonCombo = (state: GameState, playerId: PlayerId, combo: ComboRecipe, fieldCardIds: string[]): GameState => {
  const player = state.players[playerId];
  const usedCards = player.field.filter((card) => fieldCardIds.includes(card.instanceId));
  const carbonBonus = usedCards.some((card) => card.symbol === "C") && (combo.id === "co2" || combo.id === "ch4") ? 1 : 0;
  const material = createMaterialInstance(combo, playerId, state.turnNumber, carbonBonus);
  const playerAfterCombo: PlayerState = {
    ...player,
    field: [...player.field.filter((card) => !fieldCardIds.includes(card.instanceId)), material],
    discard: [...player.discard, ...usedCards],
  };

  let next = spendAction({
    ...state,
    comboUsedThisTurn: true,
    selectedComboId: undefined,
    pendingQuiz: undefined,
    pendingAction: undefined,
    players: { ...state.players, [playerId]: playerAfterCombo },
  });

  if (carbonBonus) next = addLog(next, "탄소의 변신! 생성된 물질 카드의 공격력이 1 증가했습니다.");
  next = applySummonEffects(next, playerId, combo, material);
  return checkWinner(applyContinuousEffects(next));
};

const resolveComboQuiz = (state: GameState, isCorrect: boolean): GameState => {
  const playerId = state.pendingAction?.playerId ?? state.currentPlayer;
  const comboId = state.pendingAction?.comboId;
  const fieldCardIds = state.pendingAction?.fieldCardIds ?? [];
  const comboInfo = findAvailableCombos(state.players[playerId].field).find((item) => item.combo.id === comboId);
  if (!comboInfo) return { ...state, pendingQuiz: undefined, pendingAction: undefined };

  if (!isCorrect) {
    return endTurn(addLog({ ...state, pendingQuiz: undefined, pendingAction: undefined, battleEvent: event("조합 퀴즈 오답", "system") }, `조합 퀴즈 오답입니다. 정답은 ${comboInfo.combo.name}입니다.`), "오답으로");
  }

  return summonCombo(state, playerId, comboInfo.combo, fieldCardIds);
};

const playCardWithoutQuiz = (state: GameState, playerId: PlayerId, card: ElementCard): GameState => {
  const player = state.players[playerId];
  const handIndex = player.hand.findIndex((item) => item === card);
  if (handIndex < 0) return state;

  const fieldCard = createFieldCard(card, playerId, state.turnNumber);
  const nextPlayer = { ...player, hand: player.hand.filter((_, index) => index !== handIndex), field: [...player.field, fieldCard] };
  let next = spendAction({ ...state, players: { ...state.players, [playerId]: nextPlayer }, battleEvent: event(`컴퓨터 ${card.symbol} 소환`, "system") });
  next = addLog(next, `컴퓨터가 ${card.symbol} 원소 카드를 냈습니다.`);
  return checkWinner(applyContinuousEffects(next));
};

const getAttackableCards = (player: PlayerState, turnNumber: number) => player.field.filter((card) => !card.hasAttacked && card.playedTurn !== turnNumber && card.attack > 0);

const getEstimatedAttackDamage = (attacker: CardInstance, aiPlayer: PlayerState, humanPlayer: PlayerState, waterAvailable: boolean) => {
  const isAlkali = isAlkaliMetalCard(attacker);
  let damage = attacker.attack;
  if (isAlkali && waterAvailable) damage += 3;
  else if (isAlkali && hasAlkaliChain(aiPlayer)) damage += 1;
  if (humanPlayer.nextAttackPenalty > 0) damage = Math.max(0, damage - 1);
  return damage;
};

const getAvailableFaceDamage = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number) => {
  if (hasNobleShield(humanPlayer)) return 0;
  let waterAvailable = aiPlayer.waterExplosionReady;
  return getAttackableCards(aiPlayer, turnNumber).reduce((total, attacker) => {
    const damage = getEstimatedAttackDamage(attacker, aiPlayer, humanPlayer, waterAvailable);
    if (isAlkaliMetalCard(attacker) && waterAvailable) waterAvailable = false;
    return total + damage;
  }, 0);
};

const canWinThisTurn = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number) => getAvailableFaceDamage(aiPlayer, humanPlayer, turnNumber) >= humanPlayer.health;

const findBestCombo = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number) => {
  const combos = findAvailableCombos(aiPlayer.field);
  if (combos.length === 0) return undefined;
  const hasAlkaliAttacker = aiPlayer.field.some((card) => isAlkaliMetalCard(card) && !card.hasAttacked && card.playedTurn !== turnNumber);
  const hasCo2 = aiPlayer.field.some((card) => card.cardType === "material" && card.formula === "CO2");
  const hasCh4 = aiPlayer.field.some((card) => card.cardType === "material" && card.formula === "CH4");

  const scored = combos.map((entry) => {
    const { combo } = entry;
    let score = combo.material.attack * 2 + combo.material.hp;
    let reason = `컴퓨터: ${combo.formula} 조합을 완성합니다.`;
    if (combo.id === "nacl") {
      score += 12;
      reason = "컴퓨터: NaCl은 강한 물질 카드라 먼저 완성합니다.";
    }
    if (combo.id === "h2o") {
      score += hasAlkaliAttacker ? 14 : 7;
      reason = "컴퓨터: H2O로 물 반응 폭발을 준비합니다.";
    }
    if (combo.id === "co2") {
      score += hasCh4 ? 16 : 8;
      reason = hasCh4 ? "컴퓨터: CO2와 CH4로 온실 효과를 노립니다." : "컴퓨터: CO2 조합을 준비합니다.";
    }
    if (combo.id === "ch4") {
      score += hasCo2 ? 16 : aiPlayer.field.some((card) => card.cardType === "material" && card.formula === "O2") ? 15 : 9;
      reason = hasCo2 ? "컴퓨터: CH4로 온실 효과 조건을 완성합니다." : "컴퓨터: CH4 공격형 물질을 완성합니다.";
    }
    if (combo.id === "o2") {
      score += hasCh4 ? 14 : aiPlayer.health <= 12 ? 9 : 5;
      reason = hasCh4 ? "컴퓨터: O2를 만들어 메테인 연소를 노립니다." : "컴퓨터: O2 선택 효과를 사용합니다.";
    }
    if (combo.id === "n2" && (aiPlayer.health <= 10 || getAvailableFaceDamage(humanPlayer, aiPlayer, turnNumber) >= 5)) {
      score += 11;
      reason = "컴퓨터: N2 방어막으로 본체를 보호합니다.";
    }
    if (combo.id === "nh3") score += humanPlayer.field.some((card) => card.attack >= 3) ? 8 : 4;
    return { ...entry, score, reason };
  });

  return scored.sort((a, b) => b.score - a.score)[0];
};

const findDangerousEnemyComboPieces = (humanPlayer: PlayerState) => {
  const dangerousPairs = [
    { symbols: ["Na", "Cl"], priority: 12, label: "Na-Cl" },
    { symbols: ["H", "O"], priority: 10, label: "H-O" },
    { symbols: ["C", "H"], priority: 11, label: "C-H" },
    { symbols: ["C", "O"], priority: 11, label: "C-O" },
    { symbols: ["O", "O"], priority: 8, label: "O-O" },
  ];
  const elementField = humanPlayer.field.filter((card) => card.cardType !== "material");
  const candidates: Array<{ target: CardInstance; priority: number; reason: string }> = [];

  dangerousPairs.forEach((pair) => {
    const pieces = pair.symbols.map((symbol) => elementField.find((card) => card.symbol === symbol)).filter(Boolean) as CardInstance[];
    if (pieces.length === pair.symbols.length) {
      pieces.forEach((target) => candidates.push({ target, priority: pair.priority + target.attack, reason: `컴퓨터: 상대의 ${pair.label} 조합을 막기 위해 ${target.symbol}를 공격합니다.` }));
    }
  });

  humanPlayer.field.forEach((target) => {
    if (target.cardType === "material" && ["CO2", "CH4", "O2"].includes(target.formula)) {
      candidates.push({ target, priority: target.formula === "CH4" ? 14 : 12, reason: `컴퓨터: 특수 시너지를 막기 위해 ${target.formula}를 공격합니다.` });
    }
    if (isMetalElementCard(target) && getMetalBondBonus(humanPlayer) > 0) {
      candidates.push({ target, priority: 10 + (target.metalBonusHp ?? 0), reason: `컴퓨터: 금속 결속을 약화하려고 ${target.symbol}를 공격합니다.` });
    }
  });

  return candidates.sort((a, b) => b.priority - a.priority || a.target.hp - b.target.hp)[0];
};

const findBestTrade = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number, preferredTarget?: CardInstance) => {
  const attackers = getAttackableCards(aiPlayer, turnNumber);
  const targets = preferredTarget ? [preferredTarget] : humanPlayer.field;
  const trades: Array<{ attacker: CardInstance; target: CardInstance; score: number; reason: string }> = [];

  attackers.forEach((attacker) => {
    targets.forEach((target) => {
      const damage = getEstimatedAttackDamage(attacker, aiPlayer, humanPlayer, aiPlayer.waterExplosionReady);
      const killsTarget = damage >= target.hp;
      const attackerSurvives = attacker.hp > target.attack + (isAlkaliMetalCard(attacker) ? 1 : 0);
      const targetIsDangerousPiece = ["Na", "Cl", "H", "O", "C"].includes(target.symbol) || (target.cardType === "material" && ["CO2", "CH4", "O2"].includes(target.formula));
      let score = 0;
      if (killsTarget) score += 8 + target.attack + target.hp;
      if (attackerSurvives) score += 5;
      else score -= Math.max(1, attacker.attack + attacker.hp - 2);
      if (targetIsDangerousPiece) score += 7;
      if (isShieldCard(target)) score += 10;
      if (isMetalElementCard(target) && getMetalBondBonus(humanPlayer) > 0) score += 5;
      if (target.attack >= 3 || target.hp >= 4) score += 4;
      if (!killsTarget && !attackerSurvives) score -= 8;

      if (score > 0) {
        const reason = targetIsDangerousPiece ? `컴퓨터: ${target.symbol} 핵심 카드 제거를 노립니다.` : attackerSurvives ? "컴퓨터: 살아남는 유리한 교환을 선택합니다." : "컴퓨터: 위협적인 카드를 제거합니다.";
        trades.push({ attacker, target, score, reason });
      }
    });
  });

  return trades.sort((a, b) => b.score - a.score)[0];
};

const shouldAttackFace = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number) => {
  if (hasNobleShield(humanPlayer)) return false;
  const faceDamage = getAvailableFaceDamage(aiPlayer, humanPlayer, turnNumber);
  if (humanPlayer.health <= 8 && faceDamage >= 4) return true;
  const bestTrade = findBestTrade(aiPlayer, humanPlayer, turnNumber);
  return faceDamage >= 3 && (!bestTrade || bestTrade.score < 7);
};

const getBestFaceAttacker = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number) =>
  getAttackableCards(aiPlayer, turnNumber).sort((a, b) => getEstimatedAttackDamage(b, aiPlayer, humanPlayer, aiPlayer.waterExplosionReady) - getEstimatedAttackDamage(a, aiPlayer, humanPlayer, aiPlayer.waterExplosionReady))[0];

const withComputerReason = (state: GameState, message: string) => {
  console.log(message);
  return addLog(state, message);
};

const AI_COMBO_PRIORITY = ["nacl", "ch4", "h2o", "co2", "o2", "nh3", "n2", "h2"];

const findPriorityCombo = (player: PlayerState) =>
  findAvailableCombos(player.field).sort((a, b) => AI_COMBO_PRIORITY.indexOf(a.combo.id) - AI_COMBO_PRIORITY.indexOf(b.combo.id))[0];

const wouldCompleteCombo = (field: CardInstance[], handCard: ElementCard) =>
  findAvailableCombos([
    ...field,
    {
      ...handCard,
      cardType: "element",
      owner: "B",
      playedTurn: 0,
      hasAttacked: false,
      instanceId: `preview-${handCard.symbol}`,
    } as CardInstance,
  ]).length > 0;

const findBestHandCardToPlay = (aiPlayer: PlayerState): { card: ElementCard; reason: string } | undefined => {
  if (aiPlayer.hand.length === 0) return undefined;
  const metalCount = aiPlayer.field.filter(isMetalElementCard).length;
  const scored = aiPlayer.hand.map((card) => {
    let score = card.attack + card.hp;
    let reason = `AI 판단: 손패에서 ${card.symbol} 카드를 냅니다.`;

    if (wouldCompleteCombo(aiPlayer.field, card)) {
      score += 40;
      reason = `AI 판단: 손패에서 ${card.symbol}를 내면 조합 가능`;
    } else if (["He", "Ne", "Ar"].includes(card.symbol)) {
      score += 30;
      reason = `AI 판단: ${card.symbol} 방어막 카드를 냅니다.`;
    } else if (["Li", "Na", "K"].includes(card.symbol) || card.tags.includes("알칼리 금속")) {
      score += 24;
      reason = `AI 판단: ${card.symbol} 알칼리 금속 카드를 냅니다.`;
    } else if (["Fe", "Cu", "Al", "Au", "Ag", "Mg", "Ca"].includes(card.symbol) && metalCount >= 1) {
      score += 22;
      reason = `AI 판단: ${card.symbol}로 금속 결속을 만듭니다.`;
    }

    return { card, score, reason };
  });
  return scored.sort((a, b) => b.score - a.score)[0];
};

const findBestAttackAction = (aiPlayer: PlayerState, humanPlayer: PlayerState, turnNumber: number) => {
  const attackers = getAttackableCards(aiPlayer, turnNumber);
  if (attackers.length === 0) return undefined;

  const shield = humanPlayer.field.find(isShieldCard);
  if (shield) {
    const trade = findBestTrade(aiPlayer, humanPlayer, turnNumber, shield);
    if (trade) return { kind: "card" as const, attacker: trade.attacker, target: shield, reason: "AI 판단: 공격 가능 - 방어막 제거" };
    return { kind: "card" as const, attacker: attackers.sort((a, b) => b.attack - a.attack)[0], target: shield, reason: "AI 판단: 공격 가능 - 방어막 우선 공격" };
  }

  const bestFaceAttacker = attackers.sort((a, b) => getEstimatedAttackDamage(b, aiPlayer, humanPlayer, aiPlayer.waterExplosionReady) - getEstimatedAttackDamage(a, aiPlayer, humanPlayer, aiPlayer.waterExplosionReady))[0];
  if (humanPlayer.health <= 10 || getEstimatedAttackDamage(bestFaceAttacker, aiPlayer, humanPlayer, aiPlayer.waterExplosionReady) >= 3) {
    return { kind: "face" as const, attacker: bestFaceAttacker, reason: "AI 판단: 공격 가능 - 본체 공격" };
  }

  const trade = findBestTrade(aiPlayer, humanPlayer, turnNumber);
  if (trade && trade.score >= 6) return { kind: "card" as const, attacker: trade.attacker, target: trade.target, reason: "AI 판단: 공격 가능 - 유리한 교환" };
  return { kind: "face" as const, attacker: bestFaceAttacker, reason: "AI 판단: 유리한 교환이 없어 본체 공격" };
};

const performMethaneBurn = (state: GameState, playerId: PlayerId): GameState => {
  const player = state.players[playerId];
  if (state.actionPoints < 1 || player.methaneBurnUsedThisTurn || !hasMethaneBurn(player)) return state;
  const defenderId = otherPlayer(playerId);
  const ch4 = player.field.find((card) => card.cardType === "material" && card.formula === "CH4");
  const o2 = player.field.find((card) => card.cardType === "material" && card.formula === "O2");
  if (!ch4 || !o2) return state;

  let defender = state.players[defenderId];
  let message = "메테인 연소! 상대 본체에 5 피해";
  if (hasNobleShield(defender)) {
    const shield = defender.field.find(isShieldCard);
    if (shield) {
      const result = applySpecialDamageToCard(defender, shield.instanceId, 5);
      defender = result.player;
      message = `비활성 방어막이 연소 피해를 막았습니다. 방어막 카드에 ${result.damage} 피해${result.reduced ? " (안정한 보호막 -1)" : ""}`;
    }
  } else {
    defender = { ...defender, health: defender.health - 5, heroAnimation: "shake-hit", heroFloatingDamage: 5 };
  }

  const nextO2: CardInstance = { ...o2, hp: o2.hp - 1, animationClass: "water-explosion", floatingDamage: 1 };
  const nextPlayer = cleanupField({
    ...player,
    methaneBurnUsedThisTurn: true,
    field: player.field
      .filter((card) => card.instanceId !== ch4.instanceId)
      .map((card) => (card.instanceId === o2.instanceId ? nextO2 : card)),
    discard: [...player.discard, ch4],
  });

  const next = spendAction({
    ...state,
    players: { ...state.players, [playerId]: nextPlayer, [defenderId]: defender },
    battleEvent: event("메테인 연소!", "water"),
  });
  return checkWinner(applyContinuousEffects(addLog(next, `${message}. 메테인은 산소와 함께 잘 타는 연료입니다.`)));
};

const performComputerTurn = (state: GameState): GameState => {
  if (state.screen !== "playing" || state.currentPlayer !== "B" || state.pendingQuiz || state.pendingOxygenChoice) return state;
  if (state.computerActionAttempts >= 10) return withComputerReason(endTurn(state, "AI 오류 방지: 행동 반복 감지, 턴 종료"), "AI 오류 방지: 행동 반복 감지, 턴 종료");
  if (state.actionPoints <= 0) return endTurn(state, "행동력이 없어 자동으로");
  const baseState = { ...state, computerActionAttempts: state.computerActionAttempts + 1 };
  const aiPlayer = baseState.players.B;
  const humanPlayer = baseState.players.A;
  let decisionState = baseState;

  const shieldTarget = humanPlayer.field.find(isShieldCard);

  if (canWinThisTurn(aiPlayer, humanPlayer, baseState.turnNumber)) {
    const attacker = getBestFaceAttacker(aiPlayer, humanPlayer, baseState.turnNumber);
    if (attacker && !shieldTarget) return withComputerReason(performHeroAttack(decisionState, "B", attacker.instanceId), "AI 판단: 승리 가능 공격 - 본체 공격");
    if (shieldTarget) {
      const trade = findBestTrade(aiPlayer, humanPlayer, baseState.turnNumber, shieldTarget);
      if (trade) return withComputerReason(performCardAttack(decisionState, "B", trade.attacker.instanceId, shieldTarget.instanceId), "AI 판단: 승리 공격이 방어막에 막혀 방어막 제거");
    }
  }
  console.log("AI 판단: 승리 가능 공격 없음");
  decisionState = addLog(decisionState, "AI 판단: 승리 가능 공격 없음");

  if (hasMethaneBurn(aiPlayer) && !aiPlayer.methaneBurnUsedThisTurn && !shieldTarget && humanPlayer.health <= 8) {
    return withComputerReason(performMethaneBurn(decisionState, "B"), "AI 판단: 메테인 연소로 승리 또는 압박 가능");
  }

  if (!baseState.comboUsedThisTurn) {
    const combo = findPriorityCombo(aiPlayer);
    if (combo) {
      return withComputerReason(summonCombo(decisionState, "B", combo.combo, combo.cards.map((card) => card.instanceId)), `AI 판단: 조합 가능 - ${combo.combo.formula} 선택`);
    }
    console.log("AI 판단: 조합 가능 없음");
    decisionState = addLog(decisionState, "AI 판단: 조합 가능 없음");
  }

  const attack = findBestAttackAction(aiPlayer, humanPlayer, baseState.turnNumber);
  if (attack) {
    if (attack.kind === "face") return withComputerReason(performHeroAttack(decisionState, "B", attack.attacker.instanceId), attack.reason);
    return withComputerReason(performCardAttack(decisionState, "B", attack.attacker.instanceId, attack.target.instanceId), attack.reason);
  }
  console.log("AI 판단: 공격 가능 카드 없음");
  decisionState = addLog(decisionState, "AI 판단: 공격 가능 카드 없음");

  const handCard = findBestHandCardToPlay(aiPlayer);
  if (handCard && baseState.actionPoints > 0) {
    return withComputerReason(playCardWithoutQuiz(decisionState, "B", handCard.card), handCard.reason);
  }

  if ((aiPlayer.hand.length <= 2 || aiPlayer.hand.length === 0) && baseState.actionPoints > 0) {
    return withComputerReason(addLog(spendAction({ ...decisionState, players: { ...decisionState.players, B: drawCards(aiPlayer, 1) } }), "컴퓨터가 카드 1장을 뽑았습니다."), "AI 판단: 할 행동이 없어 카드 뽑기");
  }

  return withComputerReason(endTurn(decisionState, "더 할 행동이 없어"), "AI 판단: 더 이상 의미 있는 행동이 없어 턴 종료");
};

const performHeroAttack = (state: GameState, playerId: PlayerId, attackerId: string): GameState => {
  const defenderId = otherPlayer(playerId);
  const attacker = state.players[playerId].field.find((card) => card.instanceId === attackerId);
  if (!attacker || attacker.hasAttacked || attacker.playedTurn === state.turnNumber || hasNobleShield(state.players[defenderId])) return state;

  const attackResult = calculateAttackDamage(attacker, state.players[playerId], state.players[defenderId]);
  const nextAttacker: CardInstance = { ...attacker, hp: attacker.hp - attackResult.selfDamage, hasAttacked: true, animationClass: attackResult.waterExplosion ? "water-explosion" : "attack-lunge" };
  const nextPlayer = cleanupField({
    ...state.players[playerId],
    field: state.players[playerId].field.map((card) => (card.instanceId === attacker.instanceId ? nextAttacker : card)),
    waterExplosionReady: attackResult.waterExplosion ? false : state.players[playerId].waterExplosionReady,
  });
  const nextDefender = {
    ...state.players[defenderId],
    health: state.players[defenderId].health - attackResult.damage,
    nextAttackPenalty: 0,
    heroAnimation: "shake-hit" as AnimationClass,
    heroFloatingDamage: attackResult.damage,
  };
  const next = spendAction({
    ...state,
    selectedAttackerId: undefined,
    players: { ...state.players, [playerId]: nextPlayer, [defenderId]: nextDefender },
    battleEvent: event(attackResult.waterExplosion ? "물 반응 폭발!" : `${attacker.symbol} 공격!`, attackResult.waterExplosion ? "water" : "attack"),
  });
  return checkWinner(applyContinuousEffects(addLog(next, `${attacker.symbol} 카드가 본체를 공격해 ${attackResult.damage} 피해를 주었습니다. ${attackResult.notes.join(" ")}`)));
};

const performCardAttack = (state: GameState, playerId: PlayerId, attackerId: string, targetId: string): GameState => {
  const defenderId = otherPlayer(playerId);
  const attacker = state.players[playerId].field.find((card) => card.instanceId === attackerId);
  const target = state.players[defenderId].field.find((card) => card.instanceId === targetId);
  if (!attacker || !target || attacker.hasAttacked || attacker.playedTurn === state.turnNumber) return state;

  const attackResult = calculateAttackDamage(attacker, state.players[playerId], state.players[defenderId]);
  const damagedTarget: CardInstance = { ...target, hp: target.hp - attackResult.damage, animationClass: isShieldCard(target) ? "shield-pulse" : "shake-hit", floatingDamage: attackResult.damage };
  const damagedAttacker: CardInstance = {
    ...attacker,
    hp: attacker.hp - target.attack - attackResult.selfDamage,
    hasAttacked: true,
    animationClass: attackResult.waterExplosion ? "water-explosion" : "attack-lunge",
    floatingDamage: target.attack > 0 ? target.attack : undefined,
  };
  const nextPlayer = cleanupField({
    ...state.players[playerId],
    field: state.players[playerId].field.map((card) => (card.instanceId === attacker.instanceId ? damagedAttacker : card)),
    waterExplosionReady: attackResult.waterExplosion ? false : state.players[playerId].waterExplosionReady,
  });
  const nextDefender = cleanupField({
    ...state.players[defenderId],
    field: state.players[defenderId].field.map((card) => (card.instanceId === target.instanceId ? damagedTarget : card)),
    nextAttackPenalty: 0,
  });
  const next = spendAction({
    ...state,
    selectedAttackerId: undefined,
    players: { ...state.players, [playerId]: nextPlayer, [defenderId]: nextDefender },
    battleEvent: event(attackResult.waterExplosion ? "물 반응 폭발!" : "카드 공격!", attackResult.waterExplosion ? "water" : isShieldCard(target) ? "shield" : "attack"),
  });
  return checkWinner(applyContinuousEffects(addLog(next, `${attacker.symbol} 카드가 ${target.symbol} 카드를 공격해 ${attackResult.damage} 피해를 주었습니다. ${attackResult.notes.join(" ")}`)));
};

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  if (state.screen === "finished" && action.type !== "START_GAME" && action.type !== "SHOW_START") return state;

  switch (action.type) {
    case "START_GAME":
      return {
        ...initialGameState,
        screen: "playing",
        difficulty: action.difficulty,
        players: { A: createPlayer("A"), B: createPlayer("B") },
        log: [`난이도 ${action.difficulty === "easy" ? "하" : "중"} 게임을 시작합니다. 플레이어의 턴입니다.`],
      };
    case "SHOW_START":
      return { ...initialGameState };
    case "CLEAR_EFFECTS":
      return {
        ...state,
        battleEvent: undefined,
        players: { A: clearPlayerEffects(state.players.A), B: clearPlayerEffects(state.players.B) },
      };
    case "REQUEST_PLAY_CARD": {
      if (state.pendingQuiz || state.pendingOxygenChoice || state.actionPoints < 1 || state.currentPlayer !== "A") return state;
      const card = state.players[state.currentPlayer].hand.find((item) => item.symbol === action.cardSymbol);
      if (!card) return state;
      return { ...state, pendingQuiz: makeElementNameQuiz(card), pendingAction: { kind: "playCard", playerId: state.currentPlayer, cardSymbol: action.cardSymbol } };
    }
    case "ANSWER_QUIZ": {
      if (!state.pendingQuiz || !state.pendingAction) return state;
      const isCorrect = action.answer === state.pendingQuiz.answer;
      if (state.pendingAction.kind === "playCard") return resolvePlayCardQuiz(state, isCorrect);
      if (state.pendingAction.kind === "combo") return resolveComboQuiz(state, isCorrect);
      return state;
    }
    case "RESOLVE_OXYGEN_CHOICE": {
      if (!state.pendingOxygenChoice || state.pendingOxygenChoice.playerId !== "A") return state;
      if (action.choice === "heal") return applyOxygenHeal(state, "A");
      const player = state.players.A;
      const boostTarget = player.field.filter((card) => card.attack > 0).sort((a, b) => b.attack - a.attack)[0];
      return boostTarget ? { ...state, pendingOxygenChoice: { ...state.pendingOxygenChoice, mode: "boostTarget" }, battleEvent: event("강화할 카드를 선택하세요.", "combo") } : applyOxygenHeal(state, "A");
    }
    case "RESOLVE_OXYGEN_BOOST":
      return state.pendingOxygenChoice?.playerId === "A" && state.pendingOxygenChoice.mode === "boostTarget" ? applyOxygenBoost(state, "A", action.targetId) : state;
    case "USE_METHANE_BURN":
      return state.currentPlayer === "A" && !state.pendingQuiz && !state.pendingOxygenChoice ? performMethaneBurn(state, "A") : state;
    case "COMPUTER_TAKE_ACTION":
      return performComputerTurn(state);
    case "SELECT_ATTACKER":
      return state.currentPlayer === "A" ? { ...state, selectedAttackerId: action.attackerId } : state;
    case "ATTACK_HERO":
      return state.currentPlayer === "A" && state.actionPoints > 0 && !state.pendingQuiz && !state.pendingOxygenChoice ? performHeroAttack(state, state.currentPlayer, action.attackerId) : state;
    case "ATTACK_CARD":
      return state.currentPlayer === "A" && state.actionPoints > 0 && !state.pendingQuiz && !state.pendingOxygenChoice ? performCardAttack(state, state.currentPlayer, action.attackerId, action.targetId) : state;
    case "REQUEST_COMBO": {
      if (state.pendingQuiz || state.pendingOxygenChoice || state.actionPoints < 1 || state.comboUsedThisTurn || state.currentPlayer !== "A") return state;
      const comboInfo = findAvailableCombos(state.players[state.currentPlayer].field).find((item) => item.combo.id === action.comboId);
      if (!comboInfo) return state;
      return {
        ...state,
        selectedComboId: action.comboId,
        pendingQuiz: makeComboQuiz(comboInfo.combo),
        pendingAction: { kind: "combo", playerId: state.currentPlayer, comboId: action.comboId, fieldCardIds: comboInfo.cards.map((card) => card.instanceId) },
        battleEvent: event("조합 퀴즈!", "combo"),
      };
    }
    case "DRAW_CARD": {
      if (state.pendingQuiz || state.pendingOxygenChoice || state.actionPoints < 1 || state.currentPlayer !== "A") return state;
      const player = drawCards(state.players[state.currentPlayer], 1);
      return addLog(spendAction({ ...state, players: { ...state.players, [state.currentPlayer]: player } }), "카드 1장을 뽑았습니다.");
    }
    case "END_TURN":
      return state.pendingQuiz || state.pendingOxygenChoice ? state : endTurn(state);
    default:
      return state;
  }
};
