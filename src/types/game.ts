export type Difficulty = "easy" | "normal";
export type PlayerId = "A" | "B";

export type ElementEffect =
  | "alkaliReactiveAttack"
  | "alkaliChain"
  | "waterExplosion"
  | "nobleShield"
  | "nobleBarrier"
  | "metalEquipment"
  | "carbonTransform";

export type MaterialEffect =
  | "charge"
  | "oxygenChoice"
  | "oxygenHeal"
  | "oxygenBoostAttack"
  | "damageOneEnemyCard"
  | "damageTwoEnemyCard"
  | "healOne"
  | "enableWaterExplosion"
  | "weakenNextAttack"
  | "weakenEnemyCardAttack"
  | "shield"
  | "greenhousePartner"
  | "methaneBurn"
  | "aggressive";

export type AnimationClass =
  | "attack-lunge"
  | "shake-hit"
  | "summon-glow"
  | "fade-burst"
  | "combo-merge"
  | "big-explosion"
  | "water-explosion"
  | "shield-pulse"
  | "metal-shine";

export interface ElementCard {
  cardType?: "element";
  symbol: string;
  name: string;
  attack: number;
  hp: number;
  maxHp: number;
  group: string;
  tags: string[];
  description: string;
  comboHints: string[];
  effects: ElementEffect[];
}

export interface MaterialCard {
  cardType: "material";
  id: string;
  symbol: string;
  formula: string;
  name: string;
  attack: number;
  hp: number;
  maxHp: number;
  tags: string[];
  description: string;
  effects: MaterialEffect[];
}

export type CardBase = ElementCard | MaterialCard;

export type CardInstance = CardBase & {
  instanceId: string;
  owner: PlayerId;
  playedTurn: number;
  hasAttacked: boolean;
  baseMaxHp?: number;
  metalBonusHp?: number;
  animationClass?: AnimationClass;
  floatingDamage?: number;
};

export type FieldCard = CardInstance;

export interface ComboRecipe {
  id: string;
  requiredSymbols: string[];
  formula: string;
  name: string;
  description: string;
  quizFacts: string[];
  kindAnswer: "원소로 이루어진 물질" | "화합물";
  material: Omit<MaterialCard, "id" | "formula" | "name" | "description">;
}

export type MaterialCombo = ComboRecipe;

export interface QuizQuestion {
  id: string;
  type: "elementName" | "combo" | "property";
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  relatedSymbol?: string;
}

export interface PlayerState {
  id: PlayerId;
  health: number;
  deck: ElementCard[];
  hand: ElementCard[];
  field: CardInstance[];
  discard: CardBase[];
  wrongElements: ElementCard[];
  waterExplosionReady: boolean;
  nextAttackPenalty: number;
  metalEquipmentUsed: boolean;
  greenhouseTurns: number;
  methaneBurnUsedThisTurn: boolean;
  heroAnimation?: AnimationClass;
  heroFloatingDamage?: number;
}

export interface BattleEvent {
  id: string;
  message: string;
  kind: "attack" | "damage" | "combo" | "shield" | "metal" | "water" | "system";
}

export interface PendingAction {
  kind: "playCard" | "combo" | "propertyEffect";
  playerId: PlayerId;
  cardSymbol?: string;
  comboId?: string;
  fieldCardIds?: string[];
  propertyEffect?: "alkaliChain" | "nobleBarrier" | "metalEquipment" | "carbonTransform";
}

export interface PendingOxygenChoice {
  playerId: PlayerId;
  materialId: string;
  mode?: "choice" | "boostTarget";
}

export interface GameState {
  screen: "start" | "playing" | "finished";
  difficulty: Difficulty;
  players: Record<PlayerId, PlayerState>;
  currentPlayer: PlayerId;
  turnNumber: number;
  actionPoints: number;
  computerActionAttempts: number;
  comboUsedThisTurn: boolean;
  pendingOxygenChoice?: PendingOxygenChoice;
  selectedAttackerId?: string;
  selectedComboId?: string;
  pendingQuiz?: QuizQuestion;
  pendingAction?: PendingAction;
  log: string[];
  battleEvent?: BattleEvent;
  winner?: PlayerId;
}
