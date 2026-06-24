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

  // Drag swipes logic mapping
  const handleDragEnd = (_event: any, info: any) => {
    const swipeThreshold = 100;
    if (info.offset.x > swipeThreshold) {
      handlePrev(); // swipe right -> prev card
    } else if (info.offset.x < -swipeThreshold) {
      handleNext(); // swipe left -> next card
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-6 h-full p-4 select-none">
      <div className="flex flex-col items-center gap-1">
        <h4 className="font-semibold text-xs text-accent-secondary tracking-widest uppercase">Memorization Deck</h4>
        <span className="text-xs text-accent-primary font-medium">
          Card {currentIndex + 1} of {cards.length}
        </span>
      </div>

      {/* 3D Card Scene */}
      <div className="w-[320px] h-[200px] card-scene relative cursor-pointer">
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
          <div className="absolute inset-0 card-face card-front rounded-lg glass-border bg-space-deep p-6 flex flex-col items-center justify-center text-center shadow-glass">
            <Book className="w-8 h-8 text-accent-secondary mb-4 opacity-70" />
            <p className="text-accent-primary text-sm font-medium leading-relaxed">
              {activeCard.front}
            </p>
            <span className="absolute bottom-4 text-[10px] text-accent-secondary/60 tracking-wide font-medium">
              CLICK TO REVEAL • SWIPE FOR NEXT
            </span>
          </div>

          {/* Card Back face */}
          <div className="absolute inset-0 card-face card-back rounded-lg glass-border bg-white/5 p-6 flex flex-col items-center justify-center text-center shadow-glass backdrop-blur-md">
            <Brain className="w-8 h-8 text-accent-primary mb-4 opacity-70" />
            <p className="text-white text-sm font-medium leading-relaxed">
              {activeCard.back}
            </p>
            <span className="absolute bottom-4 text-[10px] text-accent-secondary/60 tracking-wide font-medium">
              SPACEBAR FLIPS • ARROWS NAVIGATE
            </span>
          </div>
        </motion.div>
      </div>

      {/* Manual buttons navigation */}
      <div className="flex items-center gap-4 mt-4">
        <button 
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`p-3 rounded-xl border border-white/10 bg-white/5 transition-all ${
            currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10 hover:border-white/20 text-accent-primary'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-accent-primary text-space-deep hover:bg-white font-semibold text-xs tracking-wide transition-all shadow-panel"
        >
          <RefreshCw size={14} className={isFlipped ? "rotate-180 transition-transform duration-500" : "transition-transform duration-500"} /> Flip Card
        </button>

        <button 
          onClick={handleNext}
          className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-accent-primary transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
