import { useEffect, useMemo, useReducer, useState } from "react";
import { GameLayout } from "./components/GameLayout";
import { GameOverScreen } from "./components/GameOverScreen";
import { MainBattleArea } from "./components/MainBattleArea";
import { QuizModal } from "./components/QuizModal";
import { SelectedCardDetail } from "./components/CardDetailPanel";
import { SidebarPanel } from "./components/SidebarPanel";
import { StartScreen } from "./components/StartScreen";
import { ToastEffect } from "./components/ToastEffect";
import { gameReducer, initialGameState } from "./state/gameReducer";
import { CardInstance, Difficulty, ElementCard } from "./types/game";
import { findAvailableCombos, hasNobleShield } from "./utils/gameRules";

function App() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>("easy");
  const [logMode, setLogMode] = useState<"mini" | "expanded" | "hidden">("mini");
  const [selectedDetail, setSelectedDetail] = useState<SelectedCardDetail | undefined>();

  const opponentId = state.currentPlayer === "A" ? "B" : "A";
  const opponent = state.players[opponentId];
  const availableCombos = useMemo(() => findAvailableCombos(state.players.A.field), [state.players.A.field]);
  const isComputerTurn = state.currentPlayer === "B";
  const canAct = state.screen === "playing" && !state.pendingQuiz && !state.pendingOxygenChoice && state.actionPoints > 0 && !isComputerTurn;
  const directAttackBlocked = hasNobleShield(opponent);

  useEffect(() => {
    if (state.screen !== "playing" || state.pendingQuiz || state.pendingOxygenChoice) return;

    if (state.currentPlayer === "B") {
      const timer = window.setTimeout(() => dispatch({ type: "COMPUTER_TAKE_ACTION" }), 850);
      return () => window.clearTimeout(timer);
    }

    if (state.actionPoints <= 0) {
      const timer = window.setTimeout(() => dispatch({ type: "END_TURN" }), 700);
      return () => window.clearTimeout(timer);
    }
  }, [state.screen, state.currentPlayer, state.actionPoints, state.pendingQuiz, state.pendingOxygenChoice, state.players.B.field, state.players.B.hand, state.comboUsedThisTurn]);

  useEffect(() => {
    if (!state.battleEvent) return;
    const timer = window.setTimeout(() => dispatch({ type: "CLEAR_EFFECTS" }), 900);
    return () => window.clearTimeout(timer);
  }, [state.battleEvent]);

  if (state.screen === "start") {
    return <StartScreen difficulty={selectedDifficulty} onDifficulty={setSelectedDifficulty} onStart={() => dispatch({ type: "START_GAME", difficulty: selectedDifficulty })} />;
  }

  if (state.screen === "finished") {
    return <GameOverScreen state={state} onRestart={() => dispatch({ type: "SHOW_START" })} />;
  }

  const inspectHand = (card: ElementCard) => setSelectedDetail({ card, zone: "hand" });
  const inspectOwnField = (card: CardInstance) => {
    if (state.pendingOxygenChoice?.playerId === "A" && state.pendingOxygenChoice.mode === "boostTarget") {
      dispatch({ type: "RESOLVE_OXYGEN_BOOST", targetId: card.instanceId });
      return;
    }
    setSelectedDetail({ card, zone: "ownField" });
  };
  const inspectOpponentField = (card: CardInstance) => setSelectedDetail({ card, zone: "opponentField" });
  const playCard = (card: ElementCard) => dispatch({ type: "REQUEST_PLAY_CARD", cardSymbol: card.symbol });
  const selectAttack = (card: CardInstance) => {
    setSelectedDetail({ card, zone: "ownField" });
    dispatch({ type: "SELECT_ATTACKER", attackerId: card.instanceId });
  };
  const attackCard = (target: CardInstance) => {
    setSelectedDetail({ card: target, zone: "opponentField" });
    if (!state.selectedAttackerId) return;
    dispatch({ type: "ATTACK_CARD", attackerId: state.selectedAttackerId, targetId: target.instanceId });
  };

  return (
    <>
      <GameLayout
        sidebar={
          <SidebarPanel
            difficulty={state.difficulty}
            currentPlayer={state.currentPlayer}
            actionPoints={state.actionPoints}
            turnNumber={state.turnNumber}
            selectedDetail={selectedDetail}
            selectedAttackerId={state.selectedAttackerId}
            combos={availableCombos}
            canAct={canAct}
            comboUsedThisTurn={state.comboUsedThisTurn}
            methaneBurnAvailable={
              state.players.A.field.some((card) => card.cardType === "material" && card.formula === "O2") &&
              state.players.A.field.some((card) => card.cardType === "material" && card.formula === "CH4")
            }
            methaneBurnUsedThisTurn={state.players.A.methaneBurnUsedThisTurn}
            greenhouseAvailable={
              state.players.A.field.some((card) => card.cardType === "material" && card.formula === "CO2") &&
              state.players.A.field.some((card) => card.cardType === "material" && card.formula === "CH4")
            }
            log={state.log}
            logMode={logMode}
            onLogMode={setLogMode}
            onDraw={() => dispatch({ type: "DRAW_CARD" })}
            onEndTurn={() => dispatch({ type: "END_TURN" })}
            onHome={() => dispatch({ type: "SHOW_START" })}
            onCombo={(comboId) => dispatch({ type: "REQUEST_COMBO", comboId })}
            onMethaneBurn={() => dispatch({ type: "USE_METHANE_BURN" })}
            onPlayCard={playCard}
            onSelectAttack={selectAttack}
            onCancelAttack={() => dispatch({ type: "SELECT_ATTACKER", attackerId: undefined })}
            onCloseDetail={() => setSelectedDetail(undefined)}
          />
        }
        board={
          <MainBattleArea
            opponent={state.players.B}
            player={state.players.A}
            currentTurn={state.currentPlayer}
            turnNumber={state.turnNumber}
            canAct={canAct}
            selectedAttackerId={state.selectedAttackerId}
            onInspectHand={inspectHand}
            onInspectOwnField={inspectOwnField}
            onInspectOpponentField={inspectOpponentField}
            onSelectAttack={selectAttack}
            onAttackCard={attackCard}
          />
        }
      />

      {selectedDetail?.zone === "ownField" && state.selectedAttackerId && !directAttackBlocked && (
        <button type="button" className="floating-hero-attack" onClick={() => dispatch({ type: "ATTACK_HERO", attackerId: state.selectedAttackerId! })}>
          상대 본체 공격
        </button>
      )}
      {selectedDetail?.zone === "ownField" && state.selectedAttackerId && directAttackBlocked && <div className="floating-shield-note">방어막 때문에 본체 공격 불가</div>}
      <ToastEffect event={state.battleEvent} />
      {state.pendingQuiz && <QuizModal quiz={state.pendingQuiz} onAnswer={(answer) => dispatch({ type: "ANSWER_QUIZ", answer })} />}
      {state.pendingOxygenChoice?.playerId === "A" && state.pendingOxygenChoice.mode !== "boostTarget" && (
        <div className="quiz-backdrop">
          <div className="quiz-modal max-w-xl">
            <p className="text-sm font-bold uppercase tracking-wide text-cyan-200">O2 산소 기체 효과</p>
            <h2 className="mt-2 text-2xl font-black text-amber-50">효과를 선택하세요</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button type="button" className="quiz-option" onClick={() => dispatch({ type: "RESOLVE_OXYGEN_CHOICE", choice: "heal" })}>
                <b>산소 호흡</b>
                <span className="mt-1 block text-sm">내 체력 +2. 산소는 생명 활동과 호흡에 중요한 기체입니다.</span>
              </button>
              <button type="button" className="quiz-option" onClick={() => dispatch({ type: "RESOLVE_OXYGEN_CHOICE", choice: "boost" })}>
                <b>산소 연소 보조</b>
                <span className="mt-1 block text-sm">내 필드 카드 1장의 공격력 +1. 산소는 물질이 타는 것을 돕습니다.</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {state.pendingOxygenChoice?.playerId === "A" && state.pendingOxygenChoice.mode === "boostTarget" && <div className="floating-shield-note">공격력을 올릴 내 필드 카드를 선택하세요</div>}
    </>
  );
}

export default App;
