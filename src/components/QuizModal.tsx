import { QuizQuestion } from "../types/game";

interface QuizModalProps {
  quiz: QuizQuestion;
  onAnswer: (answer: string) => void;
}

export function QuizModal({ quiz, onAnswer }: QuizModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-6">
      <div className="w-full max-w-xl rounded-2xl border border-amber-500/60 bg-stone-950 p-6 text-amber-50 shadow-board">
        <div className="mb-2 text-sm font-black text-cyan-200">퀴즈</div>
        <h2 className="text-2xl font-black text-amber-100">{quiz.prompt}</h2>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {quiz.options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onAnswer(option)}
              className="rounded-lg border border-amber-700/50 bg-stone-900 px-4 py-4 text-base font-bold text-stone-100 transition hover:border-cyan-300 hover:bg-cyan-950/60"
            >
              {option}
            </button>
          ))}
        </div>
        <p className="mt-5 rounded bg-stone-900/80 px-4 py-3 text-sm leading-6 text-stone-200">정답이면 행동이 실행됩니다. 오답이면 정답을 확인하고 즉시 턴이 넘어갑니다.</p>
      </div>
    </div>
  );
}
