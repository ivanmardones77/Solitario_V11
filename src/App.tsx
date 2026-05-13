import { Clock, Menu, Undo2, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardSlot } from './components/Card';
import { dealGame, GameState, canMoveToTableau, canMoveToFoundation, CardState } from './lib/gameLogic';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(dealGame());
  const [history, setHistory] = useState<GameState[]>([]);
  const [dragItem, setDragItem] = useState<{ source: string, index: number } | null>(null);
  const [score, setScore] = useState(0);
  const [showBonus, setShowBonus] = useState(false);
  const [bonusKey, setBonusKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    if (showBonus) {
      const timer = setTimeout(() => setShowBonus(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [showBonus, bonusKey]);

  const handleDragStart = (e: React.DragEvent, source: string, index: number) => {
    setDragItem({ source, index });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleGoodMove = () => {
    setScore(s => s + 200);
    setBonusKey(k => k + 1);
    setShowBonus(true);
  };

  const handleDrop = (target: string) => (e: React.DragEvent) => {
    e.preventDefault();
    if (!dragItem) return;

    const { source, index } = dragItem;
    if (source === target) {
      setDragItem(null);
      return;
    }

    let isValidMove = false;
    const next = { 
      deck: [...gameState.deck], 
      waste: [...gameState.waste],
      foundations: gameState.foundations.map(arr => [...arr]),
      tableaus: gameState.tableaus.map(arr => [...arr]),
    };

    let movingCards: CardState[] = [];
    if (source === 'waste') {
      movingCards = [next.waste[next.waste.length - 1]];
    } else if (source.startsWith('tableau-')) {
      const col = parseInt(source.split('-')[1], 10);
      movingCards = next.tableaus[col].slice(index);
    }

    if (movingCards.length === 0) {
      setDragItem(null);
      return;
    }

    const movingCard = movingCards[0];

    if (target.startsWith('tableau-')) {
      const col = parseInt(target.split('-')[1], 10);
      const targetCol = next.tableaus[col];
      const targetCard = targetCol.length > 0 ? targetCol[targetCol.length - 1] : undefined;
      
      if (canMoveToTableau(movingCard, targetCard)) {
        targetCol.push(...movingCards);
        if (source === 'waste') {
          next.waste.pop();
        } else if (source.startsWith('tableau-')) {
          const fromCol = parseInt(source.split('-')[1], 10);
          next.tableaus[fromCol] = next.tableaus[fromCol].slice(0, index);
          const newTopBase = next.tableaus[fromCol];
          if (newTopBase.length > 0 && !newTopBase[newTopBase.length - 1].isFaceUp) {
            newTopBase[newTopBase.length - 1] = { ...newTopBase[newTopBase.length - 1], isFaceUp: true };
          }
        }
        isValidMove = true;
      }
    } else if (target.startsWith('foundation-')) {
      if (movingCards.length === 1) {
        const col = parseInt(target.split('-')[1], 10);
        const targetCol = next.foundations[col];
        const targetCard = targetCol.length > 0 ? targetCol[targetCol.length - 1] : undefined;

        if (canMoveToFoundation(movingCard, targetCard)) {
          targetCol.push(movingCard);
          if (source === 'waste') {
            next.waste.pop();
          } else if (source.startsWith('tableau-')) {
            const fromCol = parseInt(source.split('-')[1], 10);
            next.tableaus[fromCol].pop();
            const newTopBase = next.tableaus[fromCol];
            if (newTopBase.length > 0 && !newTopBase[newTopBase.length - 1].isFaceUp) {
              newTopBase[newTopBase.length - 1] = { ...newTopBase[newTopBase.length - 1], isFaceUp: true };
            }
          }
          isValidMove = true;
        }
      }
    }

    if (isValidMove) {
      setHistory(h => [...h, gameState].slice(-50));
      setGameState(next);
      setTimeout(handleGoodMove, 0);
    }
    setDragItem(null);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setHistory(h => {
      const previousState = h[h.length - 1];
      setGameState(previousState);
      return h.slice(0, -1);
    });
  };

  const drawCard = () => {
    const next = { ...gameState, deck: [...gameState.deck], waste: [...gameState.waste] };
    if (next.deck.length > 0) {
      const card = { ...next.deck.pop()! };
      card.isFaceUp = true;
      next.waste.push(card);
    } else {
      next.deck = next.waste.map(c => ({...c, isFaceUp: false})).reverse();
      next.waste = [];
    }
    setHistory(h => [...h, gameState].slice(-50));
    setGameState(next);
  };

  if (timeLeft <= 0) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="h-screen w-full overflow-hidden flex flex-col items-center justify-center text-white bg-gradient-to-b from-[#4a6b5d] to-[#759c6e] font-sans relative z-50 p-4"
      >
        <div className="flex flex-col items-center p-8 bg-black/20 rounded-3xl backdrop-blur-sm border border-white/10 shadow-2xl w-full max-w-sm">
          <motion.h2 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="text-4xl sm:text-5xl font-black mb-8 tracking-wider uppercase text-yellow-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
          >
            Time's Up!
          </motion.h2>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white overflow-hidden shadow-xl mb-6 bg-gray-300"
          >
            <img 
              alt="User Avatar" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAb2zRLbDn2hD64SZK6P4SgOvdN_XU9z3t4Gg_nY-h71teJ2rUMrgWRKhz8SaO6i3F60fNde27XOkzQOFc8Qw_e_2lrEfjfIGR2_plejC2QYpnNj3zHV2WmlNwJLnI79_iJWg78Pk8LUwDcNdbYLy85Yyv80ZSmpIH4XsHdZ6XzFtKzNsVJBm6EdfxuCB-8ryt735bL-q6MlgTd1OlI67qp_YXRhuqIRjFaRDUvC2j-9Y9wRwerpQol5Pv4hJXcAH338DMiP3Azo9g"
            />
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center mb-10"
          >
            <p className="text-lg text-white/80 font-medium mb-1 uppercase tracking-widest">Final Score</p>
            <p className="text-6xl font-black tracking-tighter drop-shadow-lg text-white">
              {score === 0 ? "2.130" : score.toLocaleString('es-ES')}
            </p>
          </motion.div>

          <motion.button 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.open('https://play.google.com/store/apps/details?id=com.example.app', '_blank')}
            className="w-full bg-gradient-to-br from-yellow-300 to-yellow-500 hover:from-yellow-200 hover:to-yellow-400 text-green-900 font-black py-4 px-8 rounded-full shadow-[0_8px_16px_rgba(0,0,0,0.3)] flex items-center justify-center gap-3 uppercase tracking-widest text-xl"
          >
            <Download className="w-7 h-7" strokeWidth={2.5} />
            Play Free
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col text-white bg-gradient-to-b from-[#4a6b5d] to-[#759c6e] font-sans relative">
      {/* Main Header */}
      <header className="w-full px-6 py-4 md:px-8 mt-2 flex items-center justify-between" data-purpose="game-header">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full border-[1.5px] border-white overflow-hidden bg-gray-300 shadow-md shrink-0" data-purpose="user-avatar">
            <img 
              alt="User Avatar" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAb2zRLbDn2hD64SZK6P4SgOvdN_XU9z3t4Gg_nY-h71teJ2rUMrgWRKhz8SaO6i3F60fNde27XOkzQOFc8Qw_e_2lrEfjfIGR2_plejC2QYpnNj3zHV2WmlNwJLnI79_iJWg78Pk8LUwDcNdbYLy85Yyv80ZSmpIH4XsHdZ6XzFtKzNsVJBm6EdfxuCB-8ryt735bL-q6MlgTd1OlI67qp_YXRhuqIRjFaRDUvC2j-9Y9wRwerpQol5Pv4hJXcAH338DMiP3Azo9g"
            />
          </div>
          <div className="flex items-center gap-2 relative">
            <span className="font-bold text-2xl md:text-3xl tracking-tight">{score === 0 ? "2.130" : score.toLocaleString('es-ES')}</span>
            <AnimatePresence>
              {showBonus && (
                <motion.span 
                  key={bonusKey}
                  initial={{ opacity: 0, y: 15, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  className="absolute left-full ml-3 text-[#1fb849] text-sm md:text-base font-bold leading-none whitespace-nowrap"
                >
                  +200
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="flex items-center gap-6 md:gap-8 pr-1">
          <div className={`flex items-center gap-2 ${timeLeft > 0 && timeLeft <= 5 ? 'text-red-400 animate-pulse scale-110 font-bold' : 'text-white'} transition-all`}>
            <Clock className="w-7 h-7 md:w-8 md:h-8" strokeWidth={1.5} />
            <span className="text-2xl md:text-3xl font-medium tracking-wide">
              0:{Math.max(0, timeLeft).toString().padStart(2, '0')}
            </span>
          </div>
          <button className="p-1 focus:outline-none hover:bg-white/10 rounded transition-colors active:scale-95">
            <Menu className="w-10 h-10 md:w-11 md:h-11" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* Game Board */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-2 md:px-4 flex flex-col gap-4 relative" data-purpose="solitaire-board">
        {/* Top Row: Foundations and Deck/Waste */}
        <section className="grid grid-cols-7 gap-1 md:gap-2 px-1 mt-2 md:mt-4" data-purpose="top-row">
          {/* Foundations */}
          {gameState.foundations.map((foundation, i) => (
            <CardSlot 
              key={`foundation-${i}`} 
              type="foundation"
              onDragOver={handleDragOver}
              onDrop={handleDrop(`foundation-${i}`)}
            >
              {foundation.map((card, cardIndex) => (
                <Card 
                  key={card.id}
                  {...card}
                  style={{ zIndex: cardIndex }}
                  draggable={false} // can't easily drag out of foundation in standard rules usually, or maybe we can, let's keep it simple
                />
              ))}
            </CardSlot>
          ))}
          
          <div className="col-span-1" />
          
          {/* Waste Pile */}
          <CardSlot>
            {gameState.waste.slice(-3).map((card, i, arr) => (
              <Card 
                key={card.id}
                {...card}
                style={{ transform: `translate(${i * 4}px, 0)`, zIndex: i }}
                draggable={i === arr.length - 1} // Only top card is draggable
                onDragStart={(e) => handleDragStart(e, 'waste', gameState.waste.length - 1)}
              />
            ))}
          </CardSlot>

          {/* Deck */}
          <div className="relative w-full aspect-[2/3] cursor-pointer ml-1 sm:ml-2" onClick={drawCard}>
             {gameState.deck.length > 1 && (
               <>
                 <Card isFaceUp={false} style={{ top: '2px', left: '-2px' }} />
                 <Card isFaceUp={false} style={{ top: '4px', left: '-4px' }} />
               </>
             )}
             {gameState.deck.length > 0 ? (
               <Card isFaceUp={false} className="z-10" />
             ) : (
               <div className="absolute inset-0 border-2 border-white/40 rounded flex items-center justify-center text-white/40 font-bold text-2xl">
                 ↺
               </div>
             )}
          </div>
        </section>

        {/* Tableau */}
        <section className="grid grid-cols-7 gap-1 md:gap-2 px-1 flex-1 items-start mt-2" data-purpose="tableau-area">
          {gameState.tableaus.map((tableau, colIndex) => (
            <CardSlot 
              key={`tableau-${colIndex}`}
              onDragOver={handleDragOver}
              onDrop={handleDrop(`tableau-${colIndex}`)}
            >
              {tableau.map((card, cardIndex) => (
                <Card 
                  key={card.id}
                  {...card}
                  style={{ transform: `translateY(${cardIndex * (window.innerWidth < 640 ? 12 : 20)}px)`, zIndex: cardIndex }}
                  draggable={card.isFaceUp}
                  onDragStart={(e) => handleDragStart(e, `tableau-${colIndex}`, cardIndex)}
                />
              ))}
            </CardSlot>
          ))}
        </section>
      </main>

      {/* Bottom Controls */}
      <footer className="w-full px-6 pb-6 lg:pb-8 pt-4 flex items-center justify-center gap-4 lg:gap-6" data-purpose="game-footer">
        <button 
          aria-label="Undo" 
          onClick={handleUndo}
          disabled={history.length === 0}
          className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3),0_2px_4px_-1px_rgba(0,0,0,0.2)] border-2 transition-transform ${history.length === 0 ? 'bg-gray-500 border-gray-600 opacity-50 cursor-not-allowed' : 'bg-[#007bff] border-[#1a5bc4] active:scale-95'}`}
        >
          <Undo2 className={`w-6 h-6 lg:w-7 lg:h-7 ${history.length === 0 ? 'text-gray-300' : 'text-white'}`} strokeWidth={2.5} />
        </button>
        <button 
          onClick={() => setTimeLeft(0)}
          className="bg-[#007bff] hover:bg-[#0056b3] text-white font-bold py-3 lg:py-3.5 px-10 lg:px-14 rounded-full shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3),0_2px_4px_-1px_rgba(0,0,0,0.2)] border-b-4 border-[#0056b3] active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wider text-lg lg:text-xl" 
          data-purpose="finish-button"
        >
          Finish
        </button>
      </footer>
    </div>
  );
}
