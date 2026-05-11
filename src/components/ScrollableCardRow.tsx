import { useRef, useState } from "react";
import { CardBase, CardInstance } from "../types/game";
import { ElementCardView } from "./ElementCardView";

interface ScrollableCardRowProps {
  cards: Array<CardBase | CardInstance>;
  size: "hand" | "ownField" | "opponentField";
  emptyText: string;
  selectedId?: string;
  showControls?: boolean;
  getDisabled?: (card: CardBase | CardInstance) => boolean;
  onCardClick?: (card: CardBase | CardInstance) => void;
}

export function ScrollableCardRow({ cards, size, emptyText, selectedId, showControls = false, getDisabled, onCardClick }: ScrollableCardRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const shouldShowControls = showControls || size !== "opponentField";

  const scrollBy = (left: number) => scrollRef.current?.scrollBy({ left, behavior: "smooth" });

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    dragStartX.current = event.clientX;
    dragStartScroll.current = scrollRef.current.scrollLeft;
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !scrollRef.current) return;
    event.preventDefault();
    scrollRef.current.scrollLeft = dragStartScroll.current - (event.clientX - dragStartX.current);
  };

  const stopDragging = () => setIsDragging(false);

  return (
    <div className="scroll-row-wrap">
      {shouldShowControls && (
        <button type="button" className="scroll-button left" onClick={() => scrollBy(-320)} aria-label="왼쪽으로 이동">
          ◀
        </button>
      )}
      <div
        ref={scrollRef}
        className={`scroll-card-row ${shouldShowControls ? "with-scroll-controls" : ""} ${isDragging ? "is-dragging" : ""}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
      >
        <div className="scroll-card-track">
          {cards.length === 0 ? (
            <div className="empty-field">{emptyText}</div>
          ) : (
            cards.map((card, index) => {
              const instance = card as CardInstance;
              return (
                <ElementCardView
                  key={instance.instanceId ?? `${card.symbol}-${index}`}
                  card={card}
                  variant={size === "hand" ? "hand" : "field"}
                  size={size}
                  active={instance.instanceId === selectedId}
                  disabled={getDisabled?.(card) ?? false}
                  onClick={() => onCardClick?.(card)}
                />
              );
            })
          )}
        </div>
      </div>
      {shouldShowControls && (
        <button type="button" className="scroll-button right" onClick={() => scrollBy(320)} aria-label="오른쪽으로 이동">
          ▶
        </button>
      )}
    </div>
  );
}
