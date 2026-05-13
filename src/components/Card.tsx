import { cn } from "../lib/utils";

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface CardData {
  suit?: Suit;
  rank?: Rank;
  isFaceUp: boolean;
  style?: React.CSSProperties;
  className?: string;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
}

const suitSymbols: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

const suitColors: Record<Suit, string> = {
  spades: 'text-[#343872]',
  hearts: 'text-[#af212e]',
  diamonds: 'text-[#af212e]',
  clubs: 'text-[#343872]',
};

export function Card({ suit, rank, isFaceUp, style, className, draggable, onDragStart }: CardData) {
  if (!isFaceUp) {
    return (
      <div 
        className={cn(
          "absolute w-full aspect-[2/3] bg-[#2b4c8c] border-2 border-white rounded shadow-[0_1px_3px_rgba(0,0,0,0.3)]",
          className
        )}
        style={style}
      />
    );
  }

  if (!suit || !rank) return null;

  return (
    <div 
      draggable={draggable}
      onDragStart={onDragStart}
      className={cn(
        "absolute w-full aspect-[2/3] bg-[#f4f3e6] rounded-md shadow-[0_2px_4px_rgba(0,0,0,0.3)] flex flex-col p-1 sm:p-1.5 box-border",
        draggable && "cursor-grab active:cursor-grabbing",
        suitColors[suit],
        className
      )}
      style={style}
    >
      <div className="flex justify-between items-start w-full px-0.5 sm:px-1">
        <span className="font-bold leading-none text-xs sm:text-sm md:text-base tracking-tight">{rank}</span>
        <span className="leading-none text-xs sm:text-sm md:text-base">{suitSymbols[suit]}</span>
      </div>
      <div className="flex-1 flex items-center justify-center text-3xl sm:text-5xl md:text-[3.5rem] font-black tracking-tighter">
        {rank}
      </div>
    </div>
  );
}

export function CardSlot({ 
  children, 
  type = 'default', 
  className,
  onDragOver,
  onDrop
}: { 
  children?: React.ReactNode, 
  type?: 'default' | 'foundation', 
  className?: string,
  onDragOver?: (e: React.DragEvent) => void,
  onDrop?: (e: React.DragEvent) => void
}) {
  return (
    <div 
      className={cn("relative w-full aspect-[2/3]", className)}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {type === 'foundation' && (
        <div className="absolute inset-0 border-[2px] sm:border-[3px] border-[#8ba593] rounded sm:rounded-md flex items-center justify-center text-[#8ba593] font-black text-4xl sm:text-5xl md:text-6xl">
          A
        </div>
      )}
      {children}
    </div>
  );
}
