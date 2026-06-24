import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { ChevronLeft, ChevronRight, RefreshCw, Book, Brain } from 'lucide-react';

interface Card {
  front: string;
  back: string;
}

export default function Flashcards3D({ cards, onClose }: { cards: Card[]; onClose: () => void }) {
  const awardXP = useStore((state) => state.awardXP);
  const addToast = useStore((state) => state.addToast);
  const isGalaxy = useStore((state) => state.activeTheme === 'galaxy');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const activeCard = cards[currentIndex] || { front: 'No cards loaded.', back: 'Generate deck from details.' };

  // Listen to keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, cards]);

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((i) => i + 1);
      }, 100);
    } else {
      awardXP(20);
      addToast('Memorization deck completed! +20 XP', 'success');
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((i) => i - 1);
      }, 100);
    }
  };

  const handleDragEnd = (_event: any, info: any) => {
    const swipeThreshold = 100;
    if (info.offset.x > swipeThreshold) {
      handlePrev(); // swipe right -> prev card
    } else if (info.offset.x < -swipeThreshold) {
      handleNext(); // swipe left -> next card
    }
  };

  // Theme-adaptive classes
  const cardFrontClass = isGalaxy
    ? 'bg-[#F4F2FF] border-2 border-[#D1C9FF] text-[#3B316E] shadow-panel'
    : 'bg-[#FFFFFF] border border-[#EBE5D9] text-[#4A3B32] shadow-md notebook-grid border-l-4 border-l-[#CBA07A]';

  const cardBackClass = isGalaxy
    ? 'bg-[#ECE9FF] border-2 border-[#D1C9FF] text-[#3B316E] shadow-panel'
    : 'bg-[#FDFBF7] border border-[#EBE5D9] text-[#4A3B32] shadow-md notebook-grid border-l-4 border-l-[#8F9E8B]';

  const btnClass = isGalaxy
    ? 'bg-[#F4F2FF] border border-[#D1C9FF] text-[#6458A3] hover:bg-[#ECE9FF]'
    : 'bg-white border border-[#EBE5D9] text-[#7A6B5E] hover:bg-[#F5EFE4]';

  const flipBtnClass = isGalaxy
    ? 'bg-[#8A7FC9] text-white hover:bg-[#786DB8]'
    : 'bg-[#8F9E8B] text-white hover:bg-[#7D8C79]';

  return (
    <div className="flex flex-col items-center justify-center gap-6 h-full p-4 select-none w-full">
      <div className="flex flex-col items-center gap-1">
        <h4 className="font-mono font-bold text-[10px] text-[var(--color-accent-gold)] tracking-widest uppercase">
          MEMORIZATION DECK
        </h4>
        <span className="text-xs text-[var(--color-accent-secondary)] font-medium">
          Card {currentIndex + 1} of {cards.length}
        </span>
      </div>

      {/* 3D Card Scene */}
      <div className="w-full max-w-[340px] h-[220px] card-scene relative cursor-pointer">
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
          onClick={() => setIsFlipped(!isFlipped)}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 120, damping: 20 }}
          className="w-full h-full relative study-card"
        >
          {/* Card Front face */}
          <div className={`absolute inset-0 card-face card-front p-6 flex flex-col items-center justify-center text-center rounded-2xl ${cardFrontClass}`}>
            <Book className={`w-8 h-8 mb-4 opacity-80 ${isGalaxy ? 'text-[#8A7FC9]' : 'text-[#CBA07A]'}`} />
            <p className="text-sm font-serif font-black leading-relaxed px-2">
              {activeCard.front}
            </p>
            <span className="absolute bottom-4 text-[9px] text-[var(--color-accent-secondary)] opacity-60 tracking-wider font-semibold uppercase">
              Click to Flip • Swipe to Skip
            </span>
          </div>

          {/* Card Back face */}
          <div className={`absolute inset-0 card-face card-back p-6 flex flex-col items-center justify-center text-center rounded-2xl ${cardBackClass}`}>
            <Brain className={`w-8 h-8 mb-4 opacity-80 ${isGalaxy ? 'text-[#D1C9FF]' : 'text-[#8F9E8B]'}`} />
            <p className="text-sm font-serif font-black leading-relaxed px-2">
              {activeCard.back}
            </p>
            <span className="absolute bottom-4 text-[9px] text-[var(--color-accent-secondary)] opacity-60 tracking-wider font-semibold uppercase">
              Spacebar Flips • Arrow Keys Navigate
            </span>
          </div>
        </motion.div>
      </div>

      {/* Manual buttons navigation */}
      <div className="flex items-center gap-4 mt-2">
        <button 
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`p-2.5 rounded-xl transition-all cursor-pointer ${btnClass} ${
            currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : ''
          }`}
          title="Previous Card"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-serif font-bold text-xs tracking-wide transition-all shadow-sm cursor-pointer ${flipBtnClass}`}
        >
          <RefreshCw size={14} className={isFlipped ? "rotate-180 transition-transform duration-500" : "transition-transform duration-500"} /> Flip Card
        </button>

        <button 
          onClick={handleNext}
          className={`p-2.5 rounded-xl transition-all cursor-pointer ${btnClass}`}
          title="Next Card"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
