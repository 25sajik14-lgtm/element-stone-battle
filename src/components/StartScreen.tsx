import { Difficulty } from "../types/game";

interface StartScreenProps {
  difficulty: Difficulty;
  onDifficulty: (difficulty: Difficulty) => void;
  onStart: () => void;
}

export function StartScreen({ difficulty, onDifficulty, onStart }: StartScreenProps) {
  return (
    <main className="game-table min-h-screen px-8 py-10 text-amber-50">
      <div className="mx-auto grid max-w-6xl grid-cols-[1.1fr_0.9fr] gap-10">
        <section className="flex min-h-[560px] flex-col justify-between rounded-2xl border border-amber-700/60 bg-stone-950/82 p-10 shadow-board">
          <div>
            <div className="mb-4 text-sm font-black text-cyan-200">중학교 2학년 과학 카드게임</div>
            <h1 className="text-6xl font-black leading-tight tracking-normal text-amber-100">원소스톤: 물질 조합 배틀</h1>
            <p className="mt-6 max-w-2xl text-xl leading-9 text-stone-200">
              원소 기호를 맞히고 카드를 전개한 뒤, 물질 조합으로 컴퓨터의 체력을 0으로 만드세요.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onStart} className="control-button px-8 py-4 text-lg">
              게임 시작
            </button>
            <a href="#rules" className="rounded-lg border border-amber-500/50 bg-stone-900/80 px-6 py-4 text-lg font-black text-amber-100 transition hover:border-amber-300">
              간단한 규칙 보기
            </a>
          </div>
        </section>

        <aside className="rounded-2xl border border-amber-700/60 bg-stone-950/82 p-8 shadow-board">
          <h2 className="text-2xl font-black text-amber-100">난이도 선택</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onDifficulty("easy")}
              className={`rounded-lg border p-5 text-left transition ${difficulty === "easy" ? "border-cyan-300 bg-cyan-950/65" : "border-amber-700/50 bg-stone-900/70 hover:border-cyan-400"}`}
            >
              <div className="text-2xl font-black text-amber-100">하</div>
              <p className="mt-2 text-sm leading-6 text-stone-200">원소 이름/기호 퀴즈와 조합 퀴즈만 등장합니다.</p>
            </button>
            <button
              type="button"
              onClick={() => onDifficulty("normal")}
              className={`rounded-lg border p-5 text-left transition ${difficulty === "normal" ? "border-cyan-300 bg-cyan-950/65" : "border-amber-700/50 bg-stone-900/70 hover:border-cyan-400"}`}
            >
              <div className="text-2xl font-black text-amber-100">중</div>
              <p className="mt-2 text-sm leading-6 text-stone-200">원소·조합 퀴즈에 카드 정보 수준의 성질 퀴즈가 추가됩니다.</p>
            </button>
          </div>

          <div id="rules" className="mt-8 rounded-lg border border-amber-700/40 bg-stone-900/70 p-5">
            <h3 className="font-black text-amber-100">간단한 규칙</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-stone-200">
              <li>플레이어 A는 체력 20, 손패 5장으로 시작합니다.</li>
              <li>상대는 컴퓨터이며, 자기 턴에 자동으로 카드 내기, 공격, 조합을 선택합니다.</li>
              <li>턴마다 행동력 2로 카드 내기, 공격, 조합, 카드 뽑기를 할 수 있습니다.</li>
              <li>원소 카드를 내려면 원소 이름 퀴즈를 맞혀야 합니다.</li>
              <li>행동력이 0이 되면 턴은 자동으로 종료됩니다.</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
