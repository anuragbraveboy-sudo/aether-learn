import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { mascotSounds } from '../utils/mascotSounds';

const MOOD_PHRASES: Record<string, string[]> = {
  idle: [
    "Let's explore the cosmos of knowledge! 🚀",
    "Select a concept star to decode it! 🌌",
    "I'm ready for questions. Ask me anything! 📡",
    "Curiosity is the engine of the mind. 🧠",
    "Cosmic database online. Standing by! 🪐"
  ],
  thinking: [
    "Consulting the Gemini knowledge vault... 📡",
    "Analyzing semantic vectors... 🧠",
    "Retrieving concept nodes from deep space... 🚀",
    "Decoding sub-atomic details... ⚛️"
  ],
  happy: [
    "Phenomenal! +50 XP! You're shining bright! 🏆",
    "Amazing recall! Core nodes synchronized! 🎉",
    "Yes! That explanation was spot-on! 🚀",
    "Concept decoded successfully! Let's keep going! 🌟"
  ],
  surprised: [
    "Oh! A conceptual gap detected. Let's study it! 💡",
    "Ah! Let's review the Lessons tab for this one. 📚",
    "Interesting error. A perfect opportunity to learn! 🔍",
    "Let's check the analogies for a clearer model. 👶"
  ],
  sleeping: [
    "Zzz... cosmic batteries recharging... 🔋",
    "Dreaming of infinite dimensions... 🌌",
    "System in low-power rest mode... 😴",
    "Press any key to wake me up! ⏰"
  ]
};

export default function Mascot({ isMini = false }: { isMini?: boolean }) {
  const store = useStore();
  const mood = store.mascotMood;
  
  const [speech, setSpeech] = useState("Hi! I'm Cosmo, your cosmic study guide! 🚀");
  const [showBubble, setShowBubble] = useState(true);
  const [rotation, setRotation] = useState(0);
  const prevMoodRef = useRef(mood);

  // Update speech bubble text and visibility when mood changes
  useEffect(() => {
    const phrases = MOOD_PHRASES[mood] || MOOD_PHRASES.idle;
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    setSpeech(randomPhrase);
    setShowBubble(true);

    // Play procedural audio chimes based on active mood shifts
    if (mood === 'happy') {
      mascotSounds.playHappy();
    } else if (mood === 'surprised') {
      mascotSounds.playSurprised();
    } else if (mood === 'thinking') {
      mascotSounds.playThinking();
    } else if (mood === 'idle' && prevMoodRef.current === 'sleeping') {
      mascotSounds.playWakeUp();
    }

    prevMoodRef.current = mood;
    
    // Automatically close the speech bubble after 6 seconds for cleaner UI, unless sleeping/thinking
    if (mood !== 'sleeping' && mood !== 'thinking') {
      const timer = setTimeout(() => setShowBubble(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [mood]);

  // Cosmo's eyes display mapping based on active mood
  const renderEyes = () => {
    switch (mood) {
      case 'sleeping':
        return (
          <div className="flex gap-4 justify-center items-center h-full w-full">
            {/* Sleeping eyes: flat dashes */}
            <div className="w-4 h-0.5 bg-indigo-200/80 rounded" />
            <div className="w-4 h-0.5 bg-indigo-200/80 rounded" />
          </div>
        );
      case 'thinking':
        return (
          <div className="flex gap-4 justify-center items-center h-full w-full relative">
            {/* Thinking eyes: spinning glowing circles */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-3.5 h-3.5 border-2 border-dashed border-indigo-400 rounded-full"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-3.5 h-3.5 border-2 border-dashed border-indigo-400 rounded-full"
            />
          </div>
        );
      case 'happy':
        return (
          <div className="flex gap-4 justify-center items-center h-full w-full">
            {/* Happy eyes: upward arches ^ ^ */}
            <svg className="w-4 h-3 text-emerald-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
              <path d="M2 18 Q10 2 18 18" />
            </svg>
            <svg className="w-4 h-3 text-emerald-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
              <path d="M2 18 Q10 2 18 18" />
            </svg>
          </div>
        );
      case 'surprised':
        return (
          <div className="flex gap-4 justify-center items-center h-full w-full">
            {/* Surprised eyes: wide glowing circles O O */}
            <div className="w-4.5 h-4.5 rounded-full border-[3px] border-[#DFACA4] animate-ping absolute opacity-20" />
            <div className="w-3.5 h-3.5 rounded-full border-[2.5px] border-[#DFACA4] bg-transparent" />
            <div className="w-3.5 h-3.5 rounded-full border-[2.5px] border-[#DFACA4] bg-transparent" />
          </div>
        );
      case 'idle':
      default:
        return (
          <div className="flex gap-4 justify-center items-center h-full w-full">
            {/* Idle eyes: rounded blinking LEDs */}
            <motion.div 
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ repeat: Infinity, duration: 4, times: [0, 0.9, 0.93, 0.96, 1] }}
              className="w-3 h-3 bg-amber-200 rounded-sm shadow-[0_0_8px_rgba(251,191,36,0.8)]"
            />
            <motion.div 
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ repeat: Infinity, duration: 4, times: [0, 0.9, 0.93, 0.96, 1] }}
              className="w-3 h-3 bg-amber-200 rounded-sm shadow-[0_0_8px_rgba(251,191,36,0.8)]"
            />
          </div>
        );
    }
  };

  const ledColor = () => {
    switch (mood) {
      case 'sleeping': return 'bg-indigo-400 shadow-[0_0_6px_#818CF8]';
      case 'thinking': return 'bg-indigo-400 shadow-[0_0_6px_#818CF8]';
      case 'happy': return 'bg-emerald-400 shadow-[0_0_6px_#34D399]';
      case 'surprised': return 'bg-[#DFACA4] shadow-[0_0_6px_#DFACA4]';
      case 'idle':
      default:
        return 'bg-amber-400 shadow-[0_0_6px_#FBBF24]';
    }
  };

  // Tiny custom Z sleep particles
  const sleepZParticles = () => {
    if (mood !== 'sleeping') return null;
    return (
      <div className="absolute -top-6 -right-2 pointer-events-none select-none">
        <motion.div 
          initial={{ y: 5, x: 0, opacity: 0, scale: 0.6 }}
          animate={{ y: -25, x: 10, opacity: [0, 1, 0], scale: 1 }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut" }}
          className="text-[9px] font-mono font-bold text-indigo-300"
        >
          z
        </motion.div>
        <motion.div 
          initial={{ y: 5, x: -5, opacity: 0, scale: 0.5 }}
          animate={{ y: -18, x: 5, opacity: [0, 1, 0], scale: 0.8 }}
          transition={{ repeat: Infinity, duration: 2.2, delay: 0.7, ease: "easeOut" }}
          className="text-[8px] font-mono font-bold text-indigo-300/80"
        >
          z
        </motion.div>
      </div>
    );
  };

  if (isMini) {
    return (
      <button
        onClick={() => setRotation(r => r + 360)}
        className="w-10 h-10 rounded-full bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] flex items-center justify-center hover:bg-[var(--color-bg-darker)] transition-all shadow-glass relative cursor-pointer group"
      >
        <motion.div 
          animate={{ rotate: rotation }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="w-7 h-7 relative flex flex-col justify-center items-center"
        >
          {/* Miniature Cosmo face screen */}
          <div className="w-6 h-5 bg-stone-900 border border-stone-800 rounded-md flex justify-center items-center relative shadow-inner">
            <div className={`w-1 h-1 rounded-full absolute -top-1 left-1/2 -translate-x-1/2 ${ledColor()}`} />
            <div className="flex gap-1 justify-center items-center scale-75">
              <div className="w-1 h-1 bg-amber-200 rounded-full" />
              <div className="w-1 h-1 bg-amber-200 rounded-full" />
            </div>
          </div>
        </motion.div>
      </button>
    );
  }

  return (
    <div className="relative flex flex-col items-center select-none pointer-events-auto">
      {/* Speech Bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white/95 text-[#4A3B32] border border-[#EBE5D9] shadow-glass rounded-xl p-2.5 w-52 text-[10px] font-sans font-medium leading-relaxed text-center z-[50]"
          >
            {speech}
            {/* Small speech arrow */}
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-[#EBE5D9] rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cosmo Floating Body */}
      <motion.div 
        animate={{ 
          y: mood === 'happy' ? [0, -12, 0, -6, 0] : [0, -6, 0],
          rotate: rotation
        }}
        transition={{ 
          y: {
            repeat: mood === 'happy' ? 0 : Infinity,
            duration: mood === 'happy' ? 0.8 : 2.5,
            ease: "easeInOut"
          },
          rotate: { duration: 0.6, ease: "easeInOut" }
        }}
        onClick={() => {
          setRotation(r => r + 360);
          mascotSounds.playSpin();
          setSpeech(mood === 'sleeping' ? "Yawwwn... I'm awake! Let's study! ⏰" : "Hahaha! Whoa, that was a spin! 🔄");
          setShowBubble(true);
          if (mood === 'sleeping') {
            store.setMascotMood('idle');
          }
        }}
        className="relative w-14 h-14 cursor-pointer group flex flex-col items-center justify-center"
      >
        {/* Antenna */}
        <div className="w-0.5 h-3 bg-stone-500 rounded relative">
          <div className={`w-2 h-2 rounded-full absolute -top-1.5 left-1/2 -translate-x-1/2 animate-pulse ${ledColor()}`} />
        </div>
        
        {/* Sleeping particles */}
        {sleepZParticles()}

        {/* Head / Body Screen */}
        <div className="w-13 h-11 bg-stone-900 border-[2.5px] border-stone-400 rounded-xl flex items-center justify-center relative shadow-glass overflow-hidden">
          {/* Inner glass reflection */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
          {/* Glow screen edges */}
          <div className="absolute inset-px rounded-lg border border-white/5 pointer-events-none" />
          {/* Render face screen eyes */}
          {renderEyes()}
        </div>

        {/* floating ears / hands */}
        <motion.div 
          animate={{ y: [0, 1.5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="absolute -left-1.5 top-5 w-2 h-4 bg-stone-400 border border-stone-500 rounded-l-md shadow-sm"
        />
        <motion.div 
          animate={{ y: [0, -1.5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="absolute -right-1.5 top-5 w-2 h-4 bg-stone-400 border border-stone-500 rounded-r-md shadow-sm"
        />

        {/* Glowing floating thruster ring under body */}
        <div className="w-6 h-1 bg-indigo-400/30 rounded-full blur-[2px] mt-1.5 animate-pulse" />
      </motion.div>
    </div>
  );
}
