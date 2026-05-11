import { MATERIAL_COMBOS } from "../data/combos";
import { ELEMENTS } from "../data/elements";
import { ElementCard, MaterialCombo, QuizQuestion } from "../types/game";
import { pickOne, shuffle } from "./random";

const distractorMap: Record<string, string[]> = {
  Na: ["네온", "질소", "니켈"],
  Cl: ["탄소", "칼슘", "구리"],
  Fe: ["플루오린", "프랑슘", "인"],
  C: ["칼슘", "구리", "염소"],
  N: ["나트륨", "네온", "니켈"],
  O: ["금", "은", "인"],
  H: ["헬륨", "철", "수소화물"],
  F: ["철", "인", "플루토늄"],
};

export const makeElementNameQuiz = (card: ElementCard): QuizQuestion => {
  const fallback = ELEMENTS.map((element) => element.name).filter((name) => name !== card.name);
  const distractors = (distractorMap[card.symbol] ?? shuffle(fallback)).slice(0, 3);
  return {
    id: `element-${card.symbol}-${Date.now()}`,
    type: "elementName",
    prompt: `${card.symbol}는 어떤 원소인가요?`,
    options: shuffle([card.name, ...distractors]),
    answer: card.name,
    explanation: `${card.symbol}는 ${card.name}입니다.`,
    relatedSymbol: card.symbol,
  };
};

export const makeComboQuiz = (combo: MaterialCombo): QuizQuestion => {
  const asksKind = Math.random() < 0.45;
  if (asksKind) {
    return {
      id: `combo-kind-${combo.id}-${Date.now()}`,
      type: "combo",
      prompt: `${combo.formula}는 원소로 이루어진 물질인가요, 화합물인가요?`,
      options: shuffle(["원소로 이루어진 물질", "화합물", "금속", "18족 원소"]),
      answer: combo.kindAnswer,
      explanation: combo.description,
    };
  }

  const names = MATERIAL_COMBOS.map((item) => item.name).filter((name) => name !== combo.name);
  return {
    id: `combo-name-${combo.id}-${Date.now()}`,
    type: "combo",
    prompt: `${combo.formula}는 무엇인가요?`,
    options: shuffle([combo.name, ...shuffle(names).slice(0, 3)]),
    answer: combo.name,
    explanation: combo.description,
  };
};

const propertyQuestions: QuizQuestion[] = [
  {
    id: "property-alkali",
    type: "property",
    prompt: "Li, Na, K의 공통점은 무엇인가요?",
    options: ["1족 원소이다", "18족 원소이다", "모두 기체이다", "모두 탄소 화합물이다"],
    answer: "1족 원소이다",
    explanation: "리튬, 나트륨, 칼륨은 1족 알칼리 금속으로 성질이 비슷합니다.",
  },
  {
    id: "property-noble",
    type: "property",
    prompt: "He, Ne, Ar의 공통 성질은 무엇인가요?",
    options: ["다른 물질과 거의 반응하지 않는다", "물과 격렬히 반응한다", "모두 금속이다", "염화 나트륨을 이룬다"],
    answer: "다른 물질과 거의 반응하지 않는다",
    explanation: "18족 원소는 안정하여 다른 물질과 거의 반응하지 않습니다.",
  },
  {
    id: "property-metal",
    type: "property",
    prompt: "금속 원소의 일반적인 성질로 알맞은 것은?",
    options: ["광택이 있고 전기가 잘 통한다", "항상 기체 상태이다", "다른 물질과 절대 반응하지 않는다", "원소 기호가 모두 한 글자이다"],
    answer: "광택이 있고 전기가 잘 통한다",
    explanation: "금속은 광택과 전기 전도성이 있어 생활 속 재료로 많이 쓰입니다.",
  },
  {
    id: "property-carbon",
    type: "property",
    prompt: "탄소와 관련 있는 물질로 알맞은 것은?",
    options: ["흑연", "네온사인", "염화 나트륨", "아르곤"],
    answer: "흑연",
    explanation: "탄소는 흑연, 다이아몬드, 그래핀 등 다양한 물질과 관련됩니다.",
  },
];

export const maybeMakePropertyQuiz = (effect: string): QuizQuestion | undefined => {
  const matching = propertyQuestions.filter((question) => question.id.includes(effect.replace("Chain", "").replace("Barrier", "").replace("Equipment", "").replace("Transform", "")));
  return pickOne(matching.length > 0 ? matching : propertyQuestions);
};
