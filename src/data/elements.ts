import { ElementCard } from "../types/game";

const makeElement = (
  symbol: string,
  name: string,
  attack: number,
  hp: number,
  group: string,
  tags: string[],
  description: string,
  comboHints: string[],
  effects: ElementCard["effects"],
): ElementCard => ({
  symbol,
  name,
  attack,
  hp,
  maxHp: hp,
  group,
  tags,
  description,
  comboHints,
  effects,
});

const metalHint = "금속 결속: 금속 원소가 2장이면 체력 +1, 3장 이상이면 체력 +2.";

export const ELEMENTS: ElementCard[] = [
  makeElement("H", "수소", 1, 1, "1족", ["비금속", "조합 핵심"], "가장 가벼운 원소입니다. 산소와 물, 탄소와 메테인을 만드는 데 쓰입니다.", ["H + H -> H2 수소 기체", "H + O -> H2O 물", "N + H -> NH3 암모니아", "C + H -> CH4 메테인"], []),
  makeElement("O", "산소", 2, 2, "16족", ["비금속", "조합 핵심"], "생물이 숨 쉬는 데 필요하며 물질이 타는 것을 돕는 기체입니다.", ["O + O -> O2 산소 기체", "H + O -> H2O 물", "C + O -> CO2 이산화 탄소"], []),
  makeElement("Li", "리튬", 2, 2, "1족", ["알칼리 금속", "금속"], "1족 원소입니다. 나트륨, 칼륨과 성질이 비슷하고 반응성이 큰 금속입니다.", ["Li, Na, K가 2장 이상이면 알칼리 금속 연쇄가 발동합니다."], ["alkaliReactiveAttack", "alkaliChain"]),
  makeElement("Na", "나트륨", 3, 2, "1족", ["알칼리 금속", "금속"], "1족 원소입니다. 리튬, 칼륨과 성질이 비슷합니다. 염소와 조합하면 염화 나트륨을 만들 수 있습니다.", ["Na + Cl -> NaCl 염화 나트륨"], ["alkaliReactiveAttack", "alkaliChain"]),
  makeElement("K", "칼륨", 3, 2, "1족", ["알칼리 금속", "금속"], "1족 원소입니다. 리튬, 나트륨과 성질이 비슷하고 물과 반응성이 큽니다.", ["Li, Na, K가 2장 이상이면 알칼리 금속 연쇄가 발동합니다."], ["alkaliReactiveAttack", "alkaliChain"]),
  makeElement("Cl", "염소", 2, 2, "17족", ["비금속", "할로젠"], "17족 원소입니다. 나트륨과 조합하면 염화 나트륨을 만들 수 있습니다.", ["Na + Cl -> NaCl 염화 나트륨"], []),
  makeElement("C", "탄소", 2, 3, "14족", ["비금속", "탄소"], "이산화 탄소와 메테인을 이루는 원소입니다. 흑연, 다이아몬드, 그래핀과도 관련됩니다.", ["C + O -> CO2 이산화 탄소", "C + H -> CH4 메테인"], ["carbonTransform"]),
  makeElement("He", "헬륨", 0, 4, "18족", ["18족", "방어막"], "18족 원소는 다른 물질과 거의 반응하지 않는 안정한 원소입니다. 안정한 보호막으로 특수 피해를 1 줄입니다.", ["비활성 방어막: 상대는 이 카드를 먼저 공격해야 합니다."], ["nobleShield", "nobleBarrier"]),
  makeElement("Ne", "네온", 0, 4, "18족", ["18족", "방어막"], "18족 원소는 다른 물질과 거의 반응하지 않는 안정한 원소입니다. 네온사인에도 쓰입니다.", ["비활성 방어막: 상대는 이 카드를 먼저 공격해야 합니다."], ["nobleShield", "nobleBarrier"]),
  makeElement("Ar", "아르곤", 0, 5, "18족", ["18족", "방어막"], "18족 원소는 다른 물질과 거의 반응하지 않는 안정한 원소입니다. 안정한 보호막으로 특수 피해를 1 줄입니다.", ["비활성 방어막: 상대는 이 카드를 먼저 공격해야 합니다."], ["nobleShield", "nobleBarrier"]),
  makeElement("Mg", "마그네슘", 2, 2, "2족", ["금속"], "금속 원소입니다. 광택이 있고 전기가 잘 통하는 성질을 가집니다.", [metalHint], ["metalEquipment"]),
  makeElement("Ca", "칼슘", 2, 3, "2족", ["금속"], "금속 원소입니다. 뼈와 치아와 관련된 원소로 알려져 있습니다.", [metalHint], ["metalEquipment"]),
  makeElement("S", "황", 2, 2, "16족", ["비금속"], "비금속 원소입니다. 여러 화합물에 포함되며 노란색 고체로 알려져 있습니다.", ["O, H 등과 다양한 물질을 이룹니다."], []),
  makeElement("N", "질소", 1, 3, "15족", ["비금속"], "공기 중에 많이 있는 원소입니다. 질소 기체와 암모니아 조합에 쓰입니다.", ["N + N -> N2 질소 기체", "N + H -> NH3 암모니아"], []),
  makeElement("Fe", "철", 2, 4, "전이 금속", ["금속"], "금속 원소입니다. 단단한 재료와 구조물에 널리 쓰입니다.", [metalHint], ["metalEquipment"]),
  makeElement("Cu", "구리", 2, 3, "전이 금속", ["금속"], "금속 원소입니다. 전기가 잘 통해 전선 등에 쓰입니다.", [metalHint], ["metalEquipment"]),
  makeElement("Al", "알루미늄", 2, 3, "13족", ["금속"], "가볍고 생활 속 재료로 많이 쓰이는 금속 원소입니다.", [metalHint], ["metalEquipment"]),
  makeElement("Be", "베릴륨", 1, 2, "2족", ["금속", "원자번호 1~20"], "원자번호 1~20에 포함되는 금속 원소입니다.", ["원자번호 1~20 학습 카드입니다."], []),
  makeElement("B", "붕소", 1, 2, "13족", ["준금속", "원자번호 1~20"], "원자번호 1~20에 포함되는 원소입니다. 금속과 비금속의 중간 성질을 보입니다.", ["원자번호 1~20 학습 카드입니다."], []),
  makeElement("F", "플루오린", 2, 1, "17족", ["비금속", "할로젠", "원자번호 1~20"], "원자번호 1~20에 포함되는 17족 원소입니다.", ["원자번호 1~20 학습 카드입니다."], []),
  makeElement("Si", "규소", 1, 3, "14족", ["준금속", "원자번호 1~20"], "원자번호 1~20에 포함되는 원소입니다. 반도체와 유리의 성분과 관련됩니다.", ["원자번호 1~20 학습 카드입니다."], []),
  makeElement("P", "인", 2, 2, "15족", ["비금속", "원자번호 1~20"], "원자번호 1~20에 포함되는 비금속 원소입니다.", ["원자번호 1~20 학습 카드입니다."], []),
  makeElement("Au", "금", 1, 5, "전이 금속", ["금속"], "광택이 뛰어나고 잘 변하지 않는 귀금속입니다.", [metalHint], ["metalEquipment"]),
  makeElement("Ag", "은", 1, 4, "전이 금속", ["금속"], "광택이 있고 전기가 잘 통하는 귀금속입니다.", [metalHint], ["metalEquipment"]),
];

export const ELEMENT_BY_SYMBOL = Object.fromEntries(ELEMENTS.map((element) => [element.symbol, element])) as Record<string, ElementCard>;
