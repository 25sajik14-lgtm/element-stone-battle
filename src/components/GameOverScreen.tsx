import { GameState } from "../types/game";

interface GameOverScreenProps {
  state: GameState;
  onRestart: () => void;
}

export function GameOverScreen({ state, onRestart }: GameOverScreenProps) {
  const wrong = [...state.players.A.wrongElements, ...state.players.B.wrongElements];
  const winnerName = state.winner === "A" ? "플레이어 A" : "컴퓨터";

  return (
    <main className="game-table min-h-screen px-8 py-10">
      <section className="mx-auto max-w-4xl rounded-2xl border border-amber-700/60 bg-stone-950/86 p-10 text-center text-amber-50 shadow-board">
        <div className="text-sm font-black text-cyan-200">게임 종료</div>
        <h1 className="mt-2 text-5xl font-black text-amber-100">{winnerName} 승리!</h1>
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-rose-300/40 bg-rose-950/55 p-6">
            <div className="text-sm font-bold text-rose-100">플레이어 A 최종 체력</div>
            <div className="text-4xl font-black text-white">{state.players.A.health}</div>
          </div>
          <div className="rounded-lg border border-rose-300/40 bg-rose-950/55 p-6">
            <div className="text-sm font-bold text-rose-100">컴퓨터 최종 체력</div>
            <div className="text-4xl font-black text-white">{state.players.B.health}</div>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-amber-700/45 bg-stone-900/75 p-6 text-left">
          <h2 className="text-xl font-black text-amber-100">이번에 헷갈린 원소</h2>
          {wrong.length === 0 ? (
            <p className="mt-3 text-stone-200">틀린 원소 이름 퀴즈가 없습니다.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {wrong.map((card, index) => (
                <span key={`${card.symbol}-${index}`} className="rounded bg-amber-100 px-3 py-2 text-sm font-bold text-stone-950">
                  {card.symbol} - {card.name}
                </span>
              ))}
            </div>
          )}
        </div>

        <button type="button" onClick={onRestart} className="control-button mt-8 px-8 py-4 text-lg">
          다시 시작
        </button>
      </section>
    </main>
  );
}
