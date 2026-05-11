import { ReactNode } from "react";

export function GameLayout({ sidebar, board }: { sidebar: ReactNode; board: ReactNode }) {
  return (
    <main className="game-table game-layout text-stone-100">
      {sidebar}
      {board}
    </main>
  );
}
