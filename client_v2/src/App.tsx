import React, { useState, useEffect, useRef } from 'react';
import { useStore } from './store/useStore';
import AdaptiveCanvas from './components/AdaptiveCanvas';
import Whiteboard from './components/Whiteboard';
import Flashcards3D from './components/Flashcards3D';
import InteractiveDiagrams from './components/InteractiveDiagrams';
import ConfettiEngine from './components/ConfettiHelper';
import { speakText, stopSpeech, getSpeechRecognition } from './utils/speech';
import Mascot from './components/Mascot';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Search, Award, Flame, Trophy, BookOpen, 
  Mic, Volume2, HelpCircle, CheckCircle, AlertCircle, X, Compass, 
  PenTool, Layers, CheckSquare, MessageSquare, Target, ArrowLeft, Leaf,
  Camera, Sparkles
} from 'lucide-react';

export default function App() {
  const store = useStore();
  const isGalaxy = store.activeTheme === 'galaxy';

  // Local UI states
  const [topicInput, setTopicInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [showBadgesCabinet, setShowBadgesCabinet] = useState(false);
  const [showGoalAligner, setShowGoalAligner] = useState(false);
  const [customGoalInput, setCustomGoalInput] = useState('');
  const [userNameInput, setUserNameInput] = useState(store.userName || '');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCoachModal, setShowCoachModal] = useState(false);
  const [feynmanInput, setFeynmanInput] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<'Academic Exam' | 'Job Interview' | 'Build Startup' | 'Curiosity'>('Curiosity');
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Chat window bottom reference for auto-scroll
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // Quiz overlay states
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizCorrectAnswers, setQuizCorrectAnswers] = useState(0);
  
  // Flashcards overlay state
  const [showFlashcards, setShowFlashcards] = useState(false);



  useEffect(() => {
    store.initSession();
    if (store.studySession?.topic) {
      setTopicInput(store.studySession.topic);
      setCustomGoalInput(store.studySession.customGoal || '');
      setSelectedGoal(store.studySession.purpose || 'Curiosity');
    }
    setUserNameInput(store.userName || '');
  }, []);

  useEffect(() => {
    setUserNameInput(store.userName || '');
  }, [store.userName]);

  useEffect(() => {
    if (store.activeTopic) {
      setTopicInput(store.activeTopic);
    }
  }, [store.activeTopic]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [store.chatHistory]);



  useEffect(() => {
    const root = document.getElementById('root');
    if (root) {
      root.className = `theme-${store.activeTheme}`;
    }
  }, [store.activeTheme]);

  // Mascot Inactivity Sleep/Wake logic
  useEffect(() => {
    if (!store.activeTopic) return;
    
    let timer: any;
    
    const resetTimer = () => {
      clearTimeout(timer);
      
      // If mascot is sleeping, wake him up to idle
      if (store.mascotMood === 'sleeping') {
        store.setMascotMood('idle');
      }
      
      // Start a 45-second inactivity timer
      timer = setTimeout(() => {
        // Only go to sleep if we are not currently thinking or loading
        if (store.mascotMood !== 'thinking' && !store.isLoading) {
          store.setMascotMood('sleeping');
        }
      }, 45000);
    };

    // Bind event listeners for activity tracking
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('mousedown', resetTimer);
    window.addEventListener('touchstart', resetTimer);

    resetTimer();

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('mousedown', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [store.activeTopic, store.mascotMood, store.isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      setSelectedImage(base64);
      store.addToast(`Textbook page uploaded successfully!`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleInitializeTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedImage) {
      store.generateRoadmapFromImage(selectedImage, imageMimeType);
      setSelectedImage(null);
      setImageMimeType('');
    } else {
      if (!topicInput.trim()) return;
      store.generateRoadmap(topicInput.trim());
    }
  };

  const handleSuggestTopic = (topic: string) => {
    setTopicInput(topic);
    store.generateRoadmap(topic);
  };

  const handleToggleTts = () => {
    if (store.isTtsSpeaking) {
      stopSpeech();
      store.setIsTtsSpeaking(false);
    } else {
      const textToSpeak = store.activeNodeDetails?.explanation || "No explanation concept decoded yet.";
      speakText(textToSpeak, () => store.setIsTtsSpeaking(true), () => store.setIsTtsSpeaking(false));
    }
  };

  const handleToggleStt = () => {
    if (store.isListening) {
      store.setIsListening(false);
    } else {
      const recognition = getSpeechRecognition();
      if (!recognition) {
        store.addToast('Speech Recognition not supported in this browser.', 'warning');
        return;
      }
      recognition.onstart = () => {
        store.setIsListening(true);
        store.addToast('Listening...', 'info');
      };
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setChatInput('');
        store.sendChatMessage(text);
        setIsChatOpen(true);
        store.setIsListening(false);
      };
      recognition.onerror = () => {
        store.setIsListening(false);
        store.addToast('Voice capture failed.', 'warning');
      };
      recognition.onend = () => store.setIsListening(false);
      recognition.start();
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    store.sendChatMessage(chatInput.trim());
    setChatInput('');
    setIsChatOpen(true);
  };



  const handleQuizAnswer = (optionIdx: number) => {
    if (quizSubmitted) return;
    setQuizSelectedOption(optionIdx);
  };

  const submitQuizAnswer = () => {
    if (quizSelectedOption === null || quizSubmitted) return;
    setQuizSubmitted(true);
    const isCorrect = quizSelectedOption === store.activeQuiz?.questions[quizIndex].correctIndex;
    if (isCorrect) {
      setQuizCorrectAnswers(prev => prev + 1);
      store.awardXP(10);
    }
  };

  const advanceQuiz = () => {
    const questions = store.activeQuiz?.questions || [];
    if (quizIndex < questions.length - 1) {
      setQuizIndex(idx => idx + 1);
      setQuizSelectedOption(null);
      setQuizSubmitted(false);
    } else {
      setShowQuiz(false);
      ConfettiEngine.burst();
      store.awardXP(quizCorrectAnswers === questions.length ? 30 : 15);
      store.addToast(`Quiz Complete! Scored ${quizCorrectAnswers}/${questions.length}`, 'success');
      setQuizIndex(0);
      setQuizSelectedOption(null);
      setQuizSubmitted(false);
      setQuizCorrectAnswers(0);
    }
  };

  const updateGoalSettings = () => {
    store.updatePurpose(selectedGoal, customGoalInput);
    store.setUserName(userNameInput);
    setShowGoalAligner(false);
  };

  return (
    <div className="w-screen h-screen flex flex-col overflow-hidden relative select-none">
      
      {/* Ambient Cosmic Stars in Galaxy mode */}
      {isGalaxy && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-[12%] left-[15%] w-24 h-24 rounded-full bg-[#FFFDE0]/15 blur-xl animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute bottom-[20%] right-[10%] w-32 h-32 rounded-full bg-[#8A7FC9]/20 blur-2xl animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="absolute top-[40%] right-[25%] w-2 h-2 rounded-full bg-[#FFF] opacity-75 animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute bottom-[35%] left-[8%] w-1.5 h-1.5 rounded-full bg-[#FFF] opacity-50 animate-ping" style={{ animationDuration: '4s' }} />
          <div className="absolute top-[65%] left-[45%] w-3 h-3 text-[#F5D66F] opacity-35 animate-spin" style={{ animationDuration: '12s' }}>★</div>
          <div className="absolute top-[20%] right-[40%] w-2 h-2 text-[#FFF] opacity-25 animate-spin" style={{ animationDuration: '8s' }}>✦</div>
        </div>
      )}

      {/* Ambient Study Cafe Details in Desk mode */}
      {!isGalaxy && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40">
          <div className="absolute top-[8%] left-[12%] w-1.5 h-1.5 rounded-full bg-[#CBA07A] opacity-30 animate-pulse" />
          <div className="absolute bottom-[15%] right-[12%] w-2 h-2 rounded-full bg-[#8F9E8B] opacity-25 animate-pulse" />
        </div>
      )}

      {/* Dynamic Loader Overlay */}
      <AnimatePresence>
        {store.isLoading && store.loaderTitle !== 'Decoding Sub-Concept' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FDFBF7]/90 backdrop-blur-md"
          >
            <div className="w-10 h-10 rounded-full border-2 border-[#EBE5D9] border-t-[#CBA07A] animate-spin mb-4" />
            <h2 className="text-sm font-serif font-bold text-[#4A3B32] mb-1">{store.loaderTitle}</h2>
            <p className="text-[11px] font-space text-[#7A6B5E] max-w-xs text-center leading-normal">{store.loaderDesc}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Theme accent stripe above Global Header */}
      <div className={`h-1.5 shrink-0 transition-all duration-300 z-50 ${isGalaxy ? 'bg-[#8A7FC9]' : 'bg-[#CBA07A] opacity-70'}`} />

      {/* Global Header */}
      <header className="h-14 shrink-0 border-b border-[#EBE5D9] flex items-center justify-between px-6 bg-white/80 backdrop-blur-md z-40">
        <div className="flex items-center gap-3">
          <div className={`w-7 h-7 rounded text-[#FDFBF7] font-serif font-black flex items-center justify-center text-sm shadow-sm transition-colors duration-300 ${isGalaxy ? 'bg-[#8A7FC9]' : 'bg-[#8F9E8B]'}`}>
            A
          </div>
          <span className="font-serif font-black tracking-tight text-base text-[#4A3B32]">
            Aether<span className="text-[#CBA07A] font-normal italic">Learn</span>
            <span className="text-[9px] font-mono font-normal px-2 py-0.5 rounded bg-[#F5EFE4] text-[#7A6B5E] border border-[#EBE5D9] ml-2">
              {isGalaxy ? 'Galaxy Space' : 'Study Space'}
            </span>
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5EFE4] border border-[#EBE5D9]">
            <Trophy className="w-3.5 h-3.5 text-[#CBA07A]" />
            <span className="text-xs font-mono font-bold text-[#7A6B5E]">{store.studySession?.xp || 0} XP</span>
          </div>

          {/* Theme switcher pill */}
          <div className="flex items-center bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] rounded-lg p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => store.setTheme('desk')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                store.activeTheme === 'desk'
                  ? 'bg-[#8F9E8B] text-white shadow-sm' 
                  : 'text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)]'
              }`}
              title="Desk Theme"
            >
              <BookOpen className="w-3 h-3" />
              <span className="hidden sm:inline">Desk</span>
            </button>
            <button
              type="button"
              onClick={() => store.setTheme('galaxy')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                store.activeTheme === 'galaxy'
                  ? 'bg-[#8A7FC9] text-white shadow-sm' 
                  : 'text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)]'
              }`}
              title="Galaxy Theme"
            >
              <Compass className="w-3 h-3" />
              <span className="hidden sm:inline">Galaxy</span>
            </button>
            <button
              type="button"
              onClick={() => store.setTheme('cyberpunk')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                store.activeTheme === 'cyberpunk'
                  ? 'bg-[#FF00E6] text-white shadow-sm' 
                  : 'text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)]'
              }`}
              title="Cyberpunk Theme"
            >
              <Layers className="w-3 h-3" />
              <span className="hidden sm:inline">Cyber</span>
            </button>
            <button
              type="button"
              onClick={() => store.setTheme('nature')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                store.activeTheme === 'nature'
                  ? 'bg-[#5C8374] text-white shadow-sm' 
                  : 'text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)]'
              }`}
              title="Nature Theme"
            >
              <Leaf className="w-3 h-3" />
              <span className="hidden sm:inline">Nature</span>
            </button>
          </div>

          <button 
            onClick={() => {
              store.loadCognitiveProfile();
              setShowCoachModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FDFBF7] hover:bg-[#F5EFE4] border border-[#EBE5D9] text-xs font-semibold text-[#4A3B32] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8A7FC9]" />
            <span>AI Coach</span>
          </button>

          <button 
            onClick={() => setShowGoalAligner(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FDFBF7] hover:bg-[#F5EFE4] border border-[#EBE5D9] text-xs font-semibold text-[#4A3B32] transition-colors cursor-pointer"
          >
            <Target className="w-3.5 h-3.5 text-[#DFACA4]" />
            <span>Study Goal</span>
          </button>
        </div>
      </header>

      {/* 1. Landing / Explore Page (Empty State) */}
      {!store.activeTopic && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 relative">
          <motion.div 
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, type: 'spring' }}
            className="w-full max-w-xl bg-white border border-[#EBE5D9] rounded-lg p-8 flex flex-col items-center relative shadow-panel spatial-panel"
          >
            {/* Washi Tape or Galaxy Badge Accent at top */}
            {isGalaxy ? (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#8A7FC9] text-white border border-[#D1C9FF] text-[8.5px] font-mono font-bold rounded-full shadow-sm">
                ★ GALAXY SPACE ★
              </div>
            ) : (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-6 washi-tape-sand flex items-center justify-center text-[8.5px] font-mono text-[#7A6B5E] font-bold">
                ★ STUDY SPACE ★
              </div>
            )}

            {/* Top User Stat Pill */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F5EFE4] border border-[#EBE5D9] text-[9px] font-mono font-bold text-[#7A6B5E]">
              <Trophy className="w-3 h-3 text-[#CBA07A]" />
              <span>LEVEL {Math.floor(store.studySession?.xp / 100) + 1}</span>
            </div>

            <div className="w-12 h-12 bg-[#FDFBF7] rounded-full border border-[#EBE5D9] flex items-center justify-center mb-5 mt-4 shadow-sm">
              <Brain className="w-6 h-6 text-[#8F9E8B]" />
            </div>
            <h1 className="text-3xl font-serif font-black tracking-tight text-[#4A3B32] mb-1.5 flex items-center gap-2">
              Aether<span className="text-[#CBA07A] font-normal italic">Learn</span>
            </h1>
            <p className="text-xs font-sans text-[#7A6B5E] mb-8 max-w-sm leading-relaxed text-center">
              Enter any subject or scientific theory. AetherLearn will dynamically generate a clean concept path and sandbox simulations.
            </p>

            <form onSubmit={handleInitializeTopic} className="w-full mb-8 flex flex-col gap-3">
              <div className="relative flex items-center bg-[#FDFBF7] border border-[#EBE5D9] rounded-lg p-1.5 shadow-sm focus-within:border-[#CBA07A] transition-all">
                <Search className="w-4 h-4 text-[#7A6B5E] ml-3 shrink-0" />
                <input 
                  type="text" 
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  disabled={!!selectedImage}
                  placeholder={selectedImage ? "Textbook slide loaded. Press Scan below..." : "e.g., Quantum Computing, Cell Division, Binary Search Trees..."}
                  className="flex-1 bg-transparent border-none outline-none text-xs px-3 py-2 placeholder:text-[#A89E90] text-[#4A3B32] font-sans font-medium min-w-0"
                />
                
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-[#7A6B5E] hover:text-[#4A3B32] cursor-pointer rounded hover:bg-[#F5EFE4] mr-1 shrink-0"
                  title="Scan Textbook Page or Slide"
                >
                  <Camera className="w-4.5 h-4.5" />
                </button>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />

                <button 
                  type="submit"
                  className="bg-[#8F9E8B] text-white font-serif font-bold text-xs px-6 py-2 rounded hover:bg-[#7D8C79] transition-colors cursor-pointer shadow-sm shrink-0"
                >
                  {selectedImage ? 'Scan & Learn' : 'Explore'}
                </button>
              </div>

              {selectedImage && (
                <div className="flex items-center gap-2 p-2 bg-[#F5EFE4] border border-[#EBE5D9] rounded-lg self-start animate-fade-in">
                  <div 
                    className="w-10 h-10 bg-cover bg-center rounded border border-[#CBA07A]" 
                    style={{ backgroundImage: `url(data:${imageMimeType};base64,${selectedImage})` }} 
                  />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-sans font-bold text-[#4A3B32]">Textbook Page Loaded</span>
                    <span className="text-[8px] font-mono text-[#7A6B5E]">Ready to parse with Gemini Vision</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => { setSelectedImage(null); setImageMimeType(''); }}
                    className="p-1 hover:bg-white rounded text-rose-500 cursor-pointer ml-2"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </form>

            <div className="grid grid-cols-2 gap-3.5 w-full">
              {[
                { label: "Quantum Computing", icon: "⚛️", sub: "Physics & Mechanics" },
                { label: "Cell Division", icon: "🧬", sub: "Molecular Biology" },
                { label: "Data Structures", icon: "🌲", sub: "Computer Science" },
                { label: "Machine Learning", icon: "🧠", sub: "Neural Networks" },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleSuggestTopic(item.label)}
                  className="flex items-center gap-3.5 px-4.5 py-4 rounded bg-[#FDFBF7] border border-[#EBE5D9] hover:bg-[#F5EFE4] transition-all text-xs text-left group cursor-pointer shadow-sm"
                >
                  <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                  <div className="flex flex-col">
                    <span className="font-sans font-bold text-[#4A3B32] group-hover:text-[#CBA07A] leading-tight transition-colors">{item.label}</span>
                    <span className="text-[9px] font-mono text-[#7A6B5E] mt-0.5">{item.sub}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* 2. Main 3-Pane Operating Space */}
      {store.activeTopic && (
        <div className="flex-1 flex flex-col h-full w-full p-4 gap-4 z-10 relative min-h-0">
          
          {/* Active Status Ribbon */}
          <header className="flex items-center justify-between h-10 shrink-0 px-1">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  store.loadNodeDetails('', '');
                  useStore.setState({ activeTopic: '', activeRoadmap: null, topicData: null, activeModuleId: '', activeModuleMap: null });
                }}
                className="w-8 h-8 flex items-center justify-center rounded bg-[#FDFBF7] border border-[#EBE5D9] text-[#7A6B5E] hover:text-[#4A3B32] hover:bg-[#F5EFE4] transition-all cursor-pointer shadow-sm"
                title="Go Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center w-8 h-8 rounded bg-[#F5EFE4] border border-[#EBE5D9]">
                <Brain className="w-4 h-4 text-[#8F9E8B]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-mono font-bold text-[#7A6B5E] uppercase tracking-widest leading-none mb-0.5">COGNITIVE STUDY MAP</span>
                <span className="text-xs font-serif font-black tracking-tight text-[#4A3B32] leading-none capitalize">
                  {store.activeTopic} ({store.topicData?.domain || 'general'})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-medium text-[#7A6B5E]">
              <div className="flex items-center gap-1.5 bg-[#F5EFE4] px-2.5 py-1 rounded border border-[#EBE5D9] text-[#CBA07A] font-mono text-[9px] font-bold">
                <Flame className="w-3.5 h-3.5 text-[#DFACA4]" />
                <span>{store.studySession?.streak || 1} DAY STREAK</span>
              </div>
              <button 
                onClick={() => setShowBadgesCabinet(true)}
                className="w-7 h-7 flex items-center justify-center bg-[#FDFBF7] hover:bg-[#F5EFE4] border border-[#EBE5D9] rounded transition-colors cursor-pointer shadow-sm"
                title="Achievements"
              >
                <Award className="w-3.5 h-3.5 text-[#7A6B5E]" />
              </button>
            </div>
          </header>

          {/* Main Workplace Grid */}
          <main className="flex-1 flex gap-4 min-h-0 pb-16">
            
            {/* Left Sidebar - Concept Modules list */}
            <aside className="w-72 flex flex-col gap-4 overflow-y-auto shrink-0 select-none">
              {store.activeRoadmap && (
                <div className="spatial-panel p-4 flex flex-col gap-3 h-full overflow-y-auto relative">
                  {/* binder ring holes on the left to simulate a binder */}
                  <div className="absolute left-1 top-4 bottom-4 flex flex-col justify-between w-2 pointer-events-none opacity-40">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                      <div key={i} className="w-2 h-2 rounded-full bg-[#7A6B5E]/30 border border-[#EBE5D9]" />
                    ))}
                  </div>

                  <h3 className="text-[9px] font-mono font-bold tracking-widest text-[#7A6B5E] uppercase flex items-center gap-1.5 mb-1 pl-3">
                    <Layers className="w-3.5 h-3.5 text-[#CBA07A]" />
                    STUDY MODULES
                  </h3>
                  <div className="flex flex-col gap-2 pl-3">
                    {store.activeRoadmap.modules?.map((m: any, idx: number) => {
                      const isActive = m.id === store.activeModuleId;
                      const moduleMap = store.moduleMaps[m.id];
                      return (
                        <div key={m.id} className="flex flex-col gap-1">
                          <button
                            onClick={() => store.loadModuleMap(m)}
                            className={`text-left p-3 rounded border transition-all cursor-pointer binder-tab ${
                              isActive 
                                ? 'bg-[var(--color-bg-darker)] border-[var(--color-accent-gold)] border-l-4 shadow-sm' 
                                : 'bg-[var(--color-bg-panel)] border-[var(--color-accent-subtle)] hover:bg-[var(--color-bg-darker)] hover:border-[var(--color-accent-secondary)]'
                            }`}
                          >
                            <div className={`text-[8px] font-mono font-bold mb-0.5 uppercase ${isActive ? 'text-[var(--color-accent-gold)]' : 'text-[var(--color-accent-secondary)]'}`}>MODULE {idx + 1}</div>
                            <div className={`text-xs font-sans font-bold leading-relaxed ${isActive ? 'text-[var(--color-accent-primary)]' : 'text-[var(--color-accent-secondary)]'}`}>
                              {m.title}
                            </div>
                          </button>

                          {/* Sub Subjects list nested under the module */}
                          {moduleMap?.nodes && (
                            <div className="mt-1 pl-3.5 ml-2 border-l border-[var(--color-accent-gold)]/40 flex flex-col gap-1.5 animate-slide-up mb-2">
                              {moduleMap.nodes.map((node: any) => {
                                const isNodeActive = node.id === store.activeNodeId;
                                return (
                                  <button
                                    key={node.id}
                                    onClick={() => {
                                      if (!isActive) {
                                        store.loadModuleMap(m);
                                      }
                                      store.loadNodeDetails(node.id, node.label || node.title);
                                    }}
                                    className={`text-left text-[11px] font-sans py-1.5 px-2.5 rounded transition-all cursor-pointer ${
                                      isNodeActive 
                                        ? 'bg-[var(--color-bg-darker)] text-[var(--color-accent-primary)] font-bold pl-2 border-l-2 border-[var(--color-accent-gold)]' 
                                        : 'text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)] hover:bg-[var(--color-bg-darker)]'
                                    }`}
                                  >
                                    {node.label || node.title}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </aside>

            {/* Center Canvas / Whiteboard Switcher */}
            <section className="flex-1 relative flex flex-col min-w-0">
              {store.activeTab === 'whiteboard' ? (
                <div className="w-full h-full rounded-lg overflow-hidden border border-[#EBE5D9] bg-white shadow-md relative animate-fade-in">
                  <Whiteboard />
                  <button 
                    onClick={() => store.setActiveTab('explain')}
                    className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded bg-white text-[#4A3B32] font-bold text-[10px] shadow hover:bg-[#F5EFE4] transition-all border border-[#EBE5D9] cursor-pointer animate-fade-in"
                  >
                    Exit Whiteboard
                  </button>
                </div>
              ) : (
                <div className="relative w-full h-full">
                  <AdaptiveCanvas />
                  
                  {/* Study Session Log HUD Overlay */}
                  <div className="absolute top-4 right-14 z-10 hidden lg:flex items-center gap-4 bg-white/95 border border-[#EBE5D9] px-4.5 py-2.5 rounded-lg text-[9px] font-mono text-[#7A6B5E] select-none shadow-md">
                    <div className="flex flex-col">
                      <span className="text-[7.5px] text-[#A89E90] uppercase tracking-widest leading-none mb-1">Study Timer</span>
                      <span className="text-[#CBA07A] font-bold leading-none">25:00</span>
                    </div>
                    <div className="w-px h-6 bg-[#EBE5D9]" />
                    <div className="flex flex-col">
                      <span className="text-[7.5px] text-[#A89E90] uppercase tracking-widest leading-none mb-1">Ambient Music</span>
                      <span className="text-[#8F9E8B] font-bold leading-none">Lofi Rain Cafe</span>
                    </div>
                    <div className="w-px h-6 bg-[#EBE5D9]" />
                    <div className="flex flex-col">
                      <span className="text-[7.5px] text-[#A89E90] uppercase tracking-widest leading-none mb-1">Session Mode</span>
                      <span className="text-[#CBA07A] font-bold uppercase tracking-wider leading-none">Calm Desk</span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Right Panel - Decoded concept viewer */}
            <aside className="w-96 flex flex-col shrink-0 min-h-0">
              {store.activeNodeId ? (
                store.isLoading && store.loaderTitle === 'Decoding Sub-Concept' ? (
                  <div className="spatial-panel flex flex-col h-full overflow-hidden p-6 gap-6 relative select-none bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] rounded-lg">
                    {/* Clipboard Clip decoration at the top */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-[#7A6B5E]/30 rounded-b-md border border-t-0 border-[#EBE5D9] flex justify-center items-center pointer-events-none">
                      <div className="w-12 h-1 bg-[#4A3B32]/40 rounded-full" />
                    </div>
                    {/* Header Shimmer */}
                    <div className="flex flex-col gap-2 animate-pulse mt-4">
                      <div className="w-24 h-3 bg-stone-200 dark:bg-stone-800 rounded" />
                      <div className="w-48 h-6 bg-stone-300 dark:bg-stone-700 rounded" />
                    </div>
                    
                    {/* Content Shimmer */}
                    <div className="flex-1 flex flex-col gap-5 mt-4">
                      <div className="flex flex-col gap-2 animate-pulse">
                        <div className="w-16 h-3 bg-stone-200 dark:bg-stone-800 rounded" />
                        <div className="w-full h-24 bg-stone-100 dark:bg-stone-900/50 rounded border border-stone-200/50 dark:border-stone-800/50" />
                      </div>
                      <div className="flex flex-col gap-2 animate-pulse">
                        <div className="w-16 h-3 bg-stone-200 dark:bg-stone-800 rounded" />
                        <div className="w-3/4 h-4 bg-stone-100 dark:bg-stone-900/50 rounded" />
                      </div>
                      <div className="flex flex-col gap-3 animate-pulse mt-2">
                        <div className="w-20 h-3 bg-stone-200 dark:bg-stone-800 rounded" />
                        <div className="w-full h-12 bg-stone-100 dark:bg-stone-900/50 rounded border border-stone-200/50 dark:border-stone-800/50" />
                        <div className="w-full h-12 bg-stone-100 dark:bg-stone-900/50 rounded border border-stone-200/50 dark:border-stone-800/50" />
                      </div>
                    </div>
                  </div>
                ) : store.activeNodeDetails ? (
                  <motion.div 
                    initial={{ x: 12, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                    className="spatial-panel flex flex-col h-full overflow-hidden relative"
                  >
                    {/* Clipboard Clip decoration at the top */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-[#7A6B5E]/30 rounded-b-md border border-t-0 border-[#EBE5D9] flex justify-center items-center pointer-events-none">
                      <div className="w-12 h-1 bg-[#4A3B32]/40 rounded-full" />
                    </div>

                    {/* Selected Node Details Header */}
                    <div className="p-4 pt-6 border-b border-[#EBE5D9] bg-[#FDFBF7] flex items-start justify-between shrink-0">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[8px] font-mono font-bold text-[#CBA07A] uppercase tracking-widest">
                            STUDIED CONCEPT NODE
                          </span>
                          {/* ELI5 Toggle Button */}
                          <button
                            onClick={() => {
                              const nextMode = store.learningMode === 'Child Mode' ? 'Deep Mastery Mode' : 'Child Mode';
                              store.setLearningMode(nextMode);
                            }}
                            className={`px-1.5 py-0.5 rounded text-[8.5px] font-sans font-bold border transition-colors cursor-pointer ${
                              store.learningMode === 'Child Mode'
                                ? 'bg-amber-100 border-amber-300 text-amber-700 font-bold dark:bg-amber-900/40 dark:border-amber-700 dark:text-amber-300'
                                : 'bg-transparent border-stone-200 text-stone-500 hover:text-stone-800 hover:border-stone-400 dark:border-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                            }`}
                          >
                            {store.learningMode === 'Child Mode' ? '👶 ELI5 Active' : '👶 ELI5 Mode'}
                          </button>
                        </div>
                        <h2 className="text-sm font-serif font-black tracking-tight text-[#4A3B32] leading-tight">{store.activeNodeDetails.concept}</h2>
                      </div>
                      <button 
                        onClick={() => store.loadNodeDetails('', '')} 
                        className="p-1 hover:bg-[#F5EFE4] rounded text-[#7A6B5E] hover:text-[#4A3B32] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  {/* Context Panel Tabs */}
                  <div className="flex p-1 border-b border-[#EBE5D9] shrink-0 bg-[#FDFBF7] select-none overflow-x-auto">
                    {[
                      { id: 'explain', label: 'Lessons', icon: BookOpen },
                      { id: 'feynman', label: 'Feynman', icon: Brain },
                      { id: 'projects', label: 'Tasks', icon: CheckSquare },
                      { id: 'diagram', label: 'Sandbox', icon: Compass }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          store.setActiveTab(tab.id);
                          if (tab.id !== 'feynman') {
                            store.setFeynmanResult(null);
                          }
                        }}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[10px] font-sans font-bold uppercase tracking-wider rounded transition-colors cubic-bezier(0.2, 0.8, 0.2, 1) cursor-pointer shrink-0 ${
                          store.activeTab === tab.id ? 'bg-[#F5EFE4] text-[#4A3B32] border border-[#EBE5D9]' : 'text-[#7A6B5E] hover:text-[#4A3B32] hover:bg-[#FDFBF7] border border-transparent'
                        }`}
                      >
                        <tab.icon className="w-3 h-3" />
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Scrollable context content */}
                  <div className="flex-1 overflow-y-auto p-4 text-xs leading-relaxed text-[#7A6B5E]">
                    {store.activeTab === 'explain' && (
                      <div className="flex flex-col gap-5">
                        <div>
                          <h4 className="text-[9px] font-mono font-bold text-[#CBA07A] mb-1.5 uppercase tracking-widest">Explanation</h4>
                          <p className="text-[#4A3B32] bg-[#FDFBF7] p-3.5 rounded border border-[#EBE5D9] font-sans leading-relaxed notebook-grid">{store.activeNodeDetails.explanation}</p>
                        </div>
                        <div>
                          <h4 className="text-[9px] font-mono font-bold text-[#CBA07A] mb-1.5 uppercase tracking-widest">Analogy</h4>
                          <div className="pl-3 border-l-2 border-[#CBA07A] italic text-[#7A6B5E] font-sans leading-relaxed">
                            {store.activeNodeDetails.analogy}
                          </div>
                        </div>
                        {store.activeNodeDetails.keyTerms && (
                          <div>
                            <h4 className="text-[9px] font-mono font-bold text-[#CBA07A] mb-2 uppercase tracking-widest">Key Terms</h4>
                            <div className="flex flex-col gap-2 font-sans">
                              {store.activeNodeDetails.keyTerms.map((t: any, i: number) => (
                                <div key={i} className="bg-[#FDFBF7] p-2.5 rounded border border-[#EBE5D9]">
                                  <div className="font-bold text-[#4A3B32] mb-0.5 uppercase tracking-wide text-[10px]">{t.term}</div>
                                  <div className="text-[10px] text-[#7A6B5E] leading-normal">{t.definition}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {store.activeTab === 'feynman' && (
                      <div className="flex flex-col gap-4 animate-fade-in">
                        <div className="flex flex-col">
                          <h4 className="text-[9px] font-mono font-bold text-[#CBA07A] mb-1 uppercase tracking-widest">
                            Feynman Room: Active Recall Challenge
                          </h4>
                          <p className="text-[10px] text-[#7A6B5E] leading-normal mb-3">
                            Explain this concept in your own words. Gemini AI will run a conceptual gap analysis on your explanation, score your mastery, and map what details you missed.
                          </p>
                        </div>

                        {!store.activeFeynmanResult ? (
                          <div className="flex flex-col gap-3">
                            <textarea
                              rows={6}
                              placeholder={`Explain "${store.activeNodeDetails?.concept}" in your own words...`}
                              value={feynmanInput}
                              onChange={(e) => setFeynmanInput(e.target.value)}
                              className="w-full bg-[#FDFBF7] border border-[#EBE5D9] rounded-lg p-3 text-xs text-[#4A3B32] outline-none focus:border-[#CBA07A] resize-none font-medium placeholder:text-[#A89E90]"
                            />
                            <button
                              onClick={() => {
                                if (feynmanInput.trim()) {
                                  store.verifyFeynmanExplanation(store.activeNodeDetails?.concept, feynmanInput.trim());
                                }
                              }}
                              disabled={!feynmanInput.trim()}
                              className={`w-full py-2.5 rounded font-serif font-bold text-xs tracking-wide transition-colors cursor-pointer text-center text-white ${
                                feynmanInput.trim() ? 'bg-[#8F9E8B] hover:bg-[#7D8C79] shadow-sm' : 'bg-[#EBE5D9] text-[#7A6B5E] cursor-not-allowed'
                              }`}
                            >
                              Evaluate Active Recall
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-4">
                            <div className="bg-[#F5EFE4] border border-[#EBE5D9] p-4 rounded-lg flex flex-col items-center justify-center relative overflow-hidden shadow-sm">
                              <span className="text-[9px] font-mono font-bold text-[#7A6B5E] uppercase tracking-wider block mb-2">
                                Conceptual Mastery Score
                              </span>
                              <div className="relative w-20 h-20 rounded-full border-4 border-[#EBE5D9] flex items-center justify-center mb-1 bg-white">
                                <span className="text-xl font-serif font-black text-[#4A3B32]">
                                  {store.activeFeynmanResult.gapScore}%
                                </span>
                              </div>
                              <span className="text-[10px] font-sans font-bold text-[#4A3B32] uppercase tracking-wide mt-1">
                                {store.activeFeynmanResult.gapScore >= 80 ? 'Mastery Achieved! 🏆' : 'Needs Practice 📚'}
                              </span>
                            </div>

                            <div className="bg-[#FDFBF7] border border-[#EBE5D9] p-3 rounded-lg flex flex-col gap-1">
                              <span className="text-[8.5px] font-mono font-bold text-[#CBA07A] uppercase tracking-wider">Coach Diagnostic</span>
                              <p className="text-[#4A3B32] leading-relaxed italic text-[11px]">{store.activeFeynmanResult.coachFeedback}</p>
                            </div>

                            {store.activeFeynmanResult.correctPoints?.length > 0 && (
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[8.5px] font-mono font-bold text-emerald-600 uppercase tracking-wider">What You Got Right</span>
                                <div className="flex flex-col gap-1">
                                  {store.activeFeynmanResult.correctPoints.map((point: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-1.5 text-[10px] text-[#7A6B5E]">
                                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                      <span>{point}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {store.activeFeynmanResult.gaps?.length > 0 && (
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[8.5px] font-mono font-bold text-[#DFACA4] uppercase tracking-wider">Concepts You Missed</span>
                                <div className="flex flex-col gap-1">
                                  {store.activeFeynmanResult.gaps.map((gap: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-1.5 text-[10px] text-[#7A6B5E]">
                                      <AlertCircle className="w-3.5 h-3.5 text-[#DFACA4] shrink-0 mt-0.5" />
                                      <span>{gap}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <button
                              onClick={() => {
                                store.setFeynmanResult(null);
                                setFeynmanInput('');
                              }}
                              className="w-full py-2.5 rounded bg-white hover:bg-[#F5EFE4] border border-[#EBE5D9] text-[#4A3B32] font-serif font-bold text-xs transition-colors cursor-pointer text-center"
                            >
                              Try Re-explaining
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {store.activeTab === 'projects' && store.activeProjects && (
                      <div className="flex flex-col gap-3">
                        <div className="text-[9px] font-mono font-bold text-[#7A6B5E] uppercase tracking-wider mb-1">
                          Personalized Study Projects
                        </div>
                        {store.activeProjects.projects?.map((p: any, i: number) => (
                          <div key={i} className="bg-[#FDFBF7] border border-[#EBE5D9] p-3 rounded flex flex-col gap-1.5">
                            <div className="font-semibold text-[#4A3B32]">{p.title}</div>
                            <div className="text-[10px] text-[#7A6B5E] leading-normal">{p.description}</div>
                            {p.steps && (
                              <div className="mt-2 flex flex-col gap-1 pl-1">
                                {p.steps.map((step: string, sIdx: number) => (
                                  <div key={sIdx} className="text-[10px] text-[#7A6B5E] flex items-start gap-1">
                                    <span className="text-[#CBA07A]">•</span>
                                    <span>{step}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {store.activeTab === 'diagram' && store.activeDiagram && (
                      <div className="flex flex-col gap-4 animate-fade-in">
                        <div className="text-[9px] font-mono font-bold text-[#7A6B5E] uppercase tracking-wider">
                          {store.activeDiagram.svg ? 'Concept Visualization' : '2D Concept Sandbox Simulator'}
                        </div>
                        {store.activeDiagram.svg ? (
                          <div 
                            className="w-full rounded-lg border border-[#EBE5D9] bg-[#040410] overflow-hidden shadow-sm flex items-center justify-center p-2"
                            dangerouslySetInnerHTML={{ __html: store.activeDiagram.svg }}
                          />
                        ) : (
                          <InteractiveDiagrams mode={store.activeDiagram.mode || 'bst'} />
                        )}
                        <div className="text-[10px] text-[#7A6B5E] leading-normal italic px-1">
                          {store.activeDiagram.caption || store.activeDiagram.description || 'Interact with the concept diagram above.'}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Drawer Footer Actions */}
                  <div className="p-3 border-t border-[#EBE5D9] bg-[#FDFBF7] shrink-0 grid grid-cols-2 gap-2 select-none">
                    <button 
                      onClick={() => {
                        setQuizIndex(0);
                        setQuizSelectedOption(null);
                        setQuizSubmitted(false);
                        setQuizCorrectAnswers(0);
                        setShowQuiz(true);
                      }}
                      className="py-2 rounded bg-[#8F9E8B] text-white font-serif font-bold hover:bg-[#7D8C79] transition-colors cursor-pointer text-center text-xs shadow-sm"
                    >
                      Quiz Session
                    </button>
                    <button 
                      onClick={() => setShowFlashcards(true)}
                      className="py-2 rounded bg-[#FFFFFF] text-[#4A3B32] font-serif font-bold border border-[#EBE5D9] hover:bg-[#F5EFE4] transition-colors cursor-pointer text-center text-xs shadow-sm"
                    >
                      Flashcards
                    </button>
                  </div>
                </motion.div>
              ) : null) : (
                <div className="spatial-panel flex items-center justify-center h-full">
                  <div className="text-center p-6 flex flex-col items-center gap-3 select-none">
                    <Compass className="w-6 h-6 text-[#7A6B5E] opacity-50 animate-pulse" />
                    <p className="text-xs font-sans font-medium text-[#7A6B5E]">Select any concept node on the canvas to inspect its educational sandbox contents.</p>
                  </div>
                </div>
              )}
            </aside>

          </main>

          {/* Floating Dock */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 p-2 bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] rounded-xl shadow-glass backdrop-blur-md">
            {[
              { id: 'whiteboard', icon: PenTool, label: 'Whiteboard', onClick: () => store.setActiveTab(store.activeTab === 'whiteboard' ? 'explain' : 'whiteboard') },
              { id: 'chat', icon: MessageSquare, label: 'AI Tutor', onClick: () => setIsChatOpen(!isChatOpen) },
              { id: 'mic', icon: Mic, label: 'Voice Input', onClick: handleToggleStt },
              { id: 'audio', icon: Volume2, label: 'Read Aloud', onClick: handleToggleTts },
            ].map((tool) => {
              const active = 
                (tool.id === 'whiteboard' && store.activeTab === 'whiteboard') ||
                (tool.id === 'chat' && isChatOpen) ||
                (tool.id === 'mic' && store.isListening) ||
                (tool.id === 'audio' && store.isTtsSpeaking);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    tool.onClick();
                  }}
                  className={`w-10 h-10 flex items-center justify-center rounded-lg border transition-all group relative cursor-pointer ${
                    active ? 'bg-[var(--color-bg-darker)] text-[var(--color-accent-gold)] border-[var(--color-accent-gold)] font-bold' : 'bg-transparent hover:bg-[var(--color-bg-darker)] border-transparent text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)]'
                  }`}
                >
                  <tool.icon className={`w-4.5 h-4.5 group-hover:scale-105 transition-transform ${active && tool.id === 'mic' ? 'animate-pulse text-red-500' : ''} ${active && tool.id === 'audio' ? 'animate-bounce' : ''}`} />
                  <span className="absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 bg-[var(--color-bg-darker)] text-[var(--color-accent-primary)] border border-[var(--color-accent-subtle)] text-[9px] font-sans font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                    {tool.label}
                  </span>
                </button>
              );
            })}

            {/* Quick Chat Input inside Floating Dock */}
            {store.activeTopic && (
              <form onSubmit={handleSendChat} className="flex items-center ml-1 relative">
                <input 
                  id="chat-input-v2"
                  type="text" 
                  placeholder="Ask cosmic tutor..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="w-32 bg-transparent text-xs text-stone-700 dark:text-stone-300 placeholder-stone-400 focus:outline-none pr-6 pl-1 py-1"
                />
                <button 
                  type="submit" 
                  className="absolute right-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                >
                  <Search size={12} />
                </button>
              </form>
            )}
          </div>
        </div>
      )}



      {/* Modals & Overlays */}
      <AnimatePresence>
        
        {/* Floating Mascot companion when chat is closed */}
        {store.activeTopic && !isChatOpen && (
          <div 
            onClick={() => {
              setIsChatOpen(true);
              if (store.mascotMood === 'sleeping') {
                store.setMascotMood('idle');
              }
            }}
            className="fixed bottom-24 right-6 z-40 cursor-pointer hover:scale-105 transition-transform"
          >
            <Mascot />
          </div>
        )}

        {/* Floating Global Chat Log overlay (Cozy Memo Pad style) */}
        {store.activeTopic && isChatOpen && (
          <>
            {/* Cosmo Mascot floating above open chat panel */}
            <div className="fixed bottom-[470px] right-14 z-50 pointer-events-auto">
              <Mascot />
            </div>
            <div className="fixed bottom-24 w-80 h-96 bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] flex flex-col overflow-hidden z-40 rounded-xl shadow-glass right-6">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--color-accent-subtle)] bg-[var(--color-bg-darker)]">
              <div className="flex items-center gap-1.5 text-[var(--color-accent-primary)] font-serif font-bold text-xs tracking-wide">
                <MessageSquare size={14} className="text-[var(--color-accent-gold)]" />
                Cosmic Tutor Chat
              </div>
              <button 
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {/* Chat Messages */}
            <div 
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin"
            >
              {store.chatHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <Brain size={24} className="text-[var(--color-accent-secondary)] opacity-50 mb-2 animate-pulse" />
                  <p className="text-[10px] text-[var(--color-accent-secondary)]">
                    Ask me anything about {store.activeTopic || "your study topic"}. I am here to guide you.
                  </p>
                </div>
              ) : (
                store.chatHistory.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[9px] text-[var(--color-accent-secondary)] opacity-60 mb-0.5 px-1 font-mono">
                      {msg.sender === 'user' ? 'You' : 'Tutor'}
                    </span>
                    <div className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-xs shadow-sm ${
                      msg.sender === 'user' 
                        ? 'bg-[var(--color-accent-gold)]/10 text-[var(--color-accent-primary)] border border-[var(--color-accent-gold)]/20 rounded-tr-none'
                        : 'bg-[var(--color-bg-darker)] text-[var(--color-accent-primary)] border border-[var(--color-accent-subtle)] rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendChat} className="p-2 border-t border-[var(--color-accent-subtle)] flex gap-1 bg-[var(--color-bg-darker)]">
              <input 
                type="text" 
                placeholder="Ask anything..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-[var(--color-bg-panel)] border border-[var(--color-accent-subtle)] text-[var(--color-accent-primary)] rounded px-2.5 py-1 text-xs focus:outline-none focus:border-[var(--color-accent-gold)] placeholder-stone-400"
              />
              <button 
                type="submit" 
                className="bg-[#8F9E8B] hover:bg-[#7D8C79] text-white rounded-md px-3 py-1 text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                Send
              </button>
            </form>
          </div>
        </>
      )}

        {/* Achievements / Badge cabinet Modal */}
        {showBadgesCabinet && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#4A3B32]/20 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.98, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 10 }}
              className="w-full max-w-md bg-white border border-[#EBE5D9] p-6 relative flex flex-col gap-4 rounded-lg shadow-panel"
            >
              <button 
                onClick={() => setShowBadgesCabinet(false)}
                className="absolute top-4 right-4 p-1 hover:bg-[#F5EFE4] rounded text-[#7A6B5E] hover:text-[#4A3B32] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-sm font-serif font-black tracking-tight text-[#4A3B32] flex items-center gap-2 border-b border-[#EBE5D9] pb-2">
                <Award className="w-4 h-4 text-[#CBA07A]" />
                Achievements Cabinet
              </h3>
              <div className="grid grid-cols-2 gap-3 mt-1">
                {[
                  { id: 'first_roadmap', title: 'Roadmap Builder', desc: 'Initialize your first dynamic topic vector' },
                  { id: 'quiz_master', title: 'Quiz Master', desc: 'Score a perfect grade on any concept quiz' },
                  { id: 'xp_warrior', title: 'XP Collector', desc: 'Surpass 250 learning points' },
                  { id: 'voice_explorer', title: 'Tutor Listener', desc: 'Activate AI Speech voice narration' }
                ].map(badge => {
                  const unlocked = store.studySession?.badges?.includes(badge.id) || store.studySession?.xp >= 250 && badge.id === 'xp_warrior';
                  return (
                    <div 
                      key={badge.id} 
                      className={`p-3 rounded border flex flex-col gap-1 transition-all ${
                        unlocked 
                          ? 'border-[#CBA07A]/40 bg-[#F5EFE4] text-[#4A3B32]' 
                          : 'border-[#EBE5D9] bg-[#FDFBF7] opacity-40 text-[#7A6B5E]'
                      }`}
                    >
                      <Trophy className={`w-5 h-5 mb-1 ${unlocked ? 'text-[#CBA07A] animate-pulse' : 'text-[#7A6B5E]'}`} />
                      <span className="font-bold text-xs leading-none">{badge.title}</span>
                      <span className="text-[9px] text-[#7A6B5E] leading-normal mt-0.5">{badge.desc}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* AI Coach Diagnostic Modal */}
        {showCoachModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#4A3B32]/20 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.98, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 10 }}
              className="w-full max-w-lg bg-white border border-[#EBE5D9] p-6 relative flex flex-col gap-4 rounded-lg shadow-panel max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowCoachModal(false)}
                className="absolute top-4 right-4 p-1 hover:bg-[#F5EFE4] rounded text-[#7A6B5E] hover:text-[#4A3B32] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              
              <h3 className="text-sm font-serif font-black tracking-tight text-[#4A3B32] flex items-center gap-2 border-b border-[#EBE5D9] pb-2">
                <Sparkles className="w-4 h-4 text-[#8A7FC9]" />
                AI Cognitive Diagnostic Coach
              </h3>

              {!store.activeCognitiveProfile ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <div className="w-8 h-8 rounded-full border-2 border-[#EBE5D9] border-t-[#8A7FC9] animate-spin" />
                  <span className="text-xs font-medium text-[#7A6B5E]">Running cognitive diagnostic tests...</span>
                </div>
              ) : (
                <div className="flex flex-col gap-4 mt-1">
                  <div className="p-4 rounded-lg border border-[#CBA07A]/35 bg-[#F5EFE4]/80 flex flex-col items-center text-center shadow-sm">
                    <span className="text-[8.5px] font-mono font-bold text-[#CBA07A] uppercase tracking-widest block mb-1">YOUR COGNITIVE ARCHETYPE</span>
                    <h4 className="text-lg font-serif font-black text-[#4A3B32] leading-tight">
                      {store.activeCognitiveProfile.archetype}
                    </h4>
                  </div>

                  <div className="flex flex-col gap-1 bg-[#FDFBF7] p-3.5 border border-[#EBE5D9] rounded-lg">
                    <span className="text-[8.5px] font-mono font-bold text-[#7A6B5E] uppercase tracking-wider mb-0.5">Psychologist's Diagnostic Analysis</span>
                    <p className="text-xs text-[#4A3B32] leading-relaxed">{store.activeCognitiveProfile.analysis}</p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[8.5px] font-mono font-bold text-[#7A6B5E] uppercase tracking-wider">Coach Recommendations</span>
                    <div className="flex flex-col gap-2">
                      {store.activeCognitiveProfile.recommendations?.map((rec: string, idx: number) => (
                        <div key={idx} className="flex gap-2.5 p-2.5 bg-[#FDFBF7] border border-[#EBE5D9] rounded text-xs text-[#7A6B5E]">
                          <span className="font-bold text-[#CBA07A] shrink-0">0{idx + 1}.</span>
                          <span className="leading-relaxed">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[8.5px] font-mono font-bold text-[#7A6B5E] uppercase tracking-wider">Custom Strategy Timeline</span>
                    <div className="grid grid-cols-3 gap-2">
                      {store.activeCognitiveProfile.schedule?.map((item: any, idx: number) => (
                        <div key={idx} className="p-2.5 bg-[#FDFBF7] border border-[#EBE5D9] rounded flex flex-col gap-1 text-[10px] leading-snug">
                          <span className="font-bold text-[#4A3B32] line-clamp-1">{item.phase}</span>
                          <span className="text-[#CBA07A] font-mono font-bold">{item.hours}</span>
                          <span className="text-[#7A6B5E] text-[9.5px] leading-tight line-clamp-2 mt-0.5">{item.focus}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setShowCoachModal(false)}
                    className="w-full mt-2 py-2.5 rounded bg-[#8F9E8B] hover:bg-[#7D8C79] text-white font-serif font-bold text-xs tracking-wide transition-colors cursor-pointer text-center"
                  >
                    Confirm Diagnostic
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* Cognitive Goal Alignment Modal */}
        {showGoalAligner && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#4A3B32]/20 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.98, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 10 }}
              className="w-full max-w-md bg-white border border-[#EBE5D9] p-6 relative flex flex-col gap-4 rounded-lg shadow-panel"
            >
              <button 
                onClick={() => setShowGoalAligner(false)}
                className="absolute top-4 right-4 p-1 hover:bg-[#F5EFE4] rounded text-[#7A6B5E] hover:text-[#4A3B32] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-sm font-serif font-black tracking-tight text-[#4A3B32] flex items-center gap-2 border-b border-[#EBE5D9] pb-2">
                <Target className="w-4 h-4 text-[#DFACA4]" />
                Study Goal Alignment
              </h3>
              <div className="flex flex-col gap-4 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono font-bold text-[#7A6B5E] uppercase">Your Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name..."
                    value={userNameInput}
                    onChange={(e) => setUserNameInput(e.target.value)}
                    className="w-full bg-[#FDFBF7] border border-[#EBE5D9] rounded-lg p-2.5 text-xs text-[#4A3B32] outline-none focus:border-[#CBA07A] font-medium"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono font-bold text-[#7A6B5E] uppercase">Alignment Context</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'Curiosity', label: 'Curiosity' },
                      { id: 'Academic Exam', label: 'Academic Exam' },
                      { id: 'Job Interview', label: 'Job Interview' },
                      { id: 'Build Startup', label: 'Build Startup' },
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedGoal(opt.id as any)}
                        className={`py-2 px-3 text-xs font-bold rounded border transition-all cursor-pointer ${
                          selectedGoal === opt.id 
                            ? 'bg-[#F5EFE4] text-[#4A3B32] border-[#CBA07A]' 
                            : 'bg-white border-[#EBE5D9] text-[#7A6B5E] hover:bg-[#F5EFE4]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono font-bold text-[#7A6B5E] uppercase">Objectives & Focus</label>
                  <textarea
                    rows={3}
                    placeholder="e.g., to prepare for my computer science finals tomorrow, to design a decentralized database system..."
                    value={customGoalInput}
                    onChange={(e) => setCustomGoalInput(e.target.value)}
                    className="w-full bg-[#FDFBF7] border border-[#EBE5D9] rounded-lg p-2.5 text-xs text-[#4A3B32] outline-none focus:border-[#CBA07A] resize-none font-medium placeholder:text-[#A89E90]"
                  />
                </div>

                <button
                  onClick={updateGoalSettings}
                  className="w-full mt-2 py-2.5 rounded bg-[#8F9E8B] hover:bg-[#7D8C79] text-white font-serif font-bold text-xs tracking-wide transition-colors cursor-pointer text-center"
                >
                  Save Alignment
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Flashcards Modal */}
        {showFlashcards && store.activeFlashcards && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#4A3B32]/35 backdrop-blur-sm p-6"
          >
            <div className="relative w-full max-w-md h-[400px] bg-[var(--color-bg-main)] border border-[var(--color-accent-subtle)] rounded-lg flex flex-col items-center justify-center p-6 shadow-panel">
              <button 
                onClick={() => setShowFlashcards(false)}
                className="absolute top-4 right-4 p-1 hover:bg-[var(--color-bg-darker)] rounded text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)] cursor-pointer z-10"
              >
                <X className="w-4 h-4" />
              </button>
              <Flashcards3D cards={store.activeFlashcards.flashcards || store.activeFlashcards.cards || []} onClose={() => setShowFlashcards(false)} />
            </div>
          </motion.div>
        )}

        {/* Quiz Modal */}
        {showQuiz && store.activeQuiz && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#4A3B32]/35 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.98, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 10 }}
              className="w-full max-w-lg bg-white border border-[#EBE5D9] p-6 relative flex flex-col gap-4 rounded-lg shadow-panel"
            >
              <button 
                onClick={() => setShowQuiz(false)}
                className="absolute top-4 right-4 p-1 hover:bg-[var(--color-bg-darker)] rounded text-[var(--color-accent-secondary)] hover:text-[var(--color-accent-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center justify-between border-b border-[var(--color-accent-subtle)] pb-2.5">
                <h3 className="text-sm font-serif font-black text-[var(--color-accent-primary)] flex items-center gap-1.5">
                  <HelpCircle className="w-5 h-5 text-[var(--color-domain-biology)]" />
                  Concept Assessment
                </h3>
                <span className="text-xs font-mono font-bold text-[var(--color-accent-secondary)] px-2 py-1 bg-[var(--color-bg-darker)] rounded">
                  Question {quizIndex + 1} of {store.activeQuiz.questions?.length || 0}
                </span>
              </div>

              {/* Stepper indicator dots to show which question is active */}
              <div className="flex items-center justify-center gap-2 py-2 bg-[var(--color-bg-darker)]/60 rounded-lg border border-[var(--color-accent-subtle)] px-4">
                {store.activeQuiz.questions?.map((_: any, idx: number) => {
                  const isActive = idx === quizIndex;
                  const isCompleted = idx < quizIndex;
                  return (
                    <div key={idx} className="flex items-center">
                      <div 
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold border transition-all duration-300 ${
                          isActive 
                            ? 'bg-[var(--color-accent-gold)] text-white border-[var(--color-accent-gold)] shadow-sm scale-110 ring-2 ring-[var(--color-accent-gold)]/25 animate-pulse'
                            : isCompleted
                              ? 'bg-[var(--color-bg-panel)] text-[var(--color-accent-secondary)] border-[var(--color-accent-subtle)]'
                              : 'bg-[var(--color-bg-panel)]/40 text-[var(--color-accent-secondary)]/50 border-[var(--color-accent-subtle)]/40'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      {idx < store.activeQuiz.questions.length - 1 && (
                        <div className={`w-8 h-1 ml-2 ${idx < quizIndex ? 'bg-[var(--color-accent-gold)]' : 'bg-[var(--color-accent-subtle)]'}`} />
                      )}
                    </div>
                  );
                })}
              </div>

              {store.activeQuiz.questions && store.activeQuiz.questions[quizIndex] && (
                <div className="flex flex-col gap-4 mt-1">
                  <div className="bg-[var(--color-bg-darker)]/40 border border-[var(--color-accent-subtle)] p-6 rounded-lg text-center shadow-sm">
                    <span className="text-[10px] font-mono font-bold text-[var(--color-accent-gold)] uppercase tracking-wider block mb-3">
                      Active Question
                    </span>
                    <p className="text-xl font-serif font-black text-[var(--color-accent-primary)] leading-relaxed">
                      {store.activeQuiz.questions[quizIndex].question || store.activeQuiz.questions[quizIndex].text}
                    </p>
                    <div className="flex flex-col gap-2 mt-4">
                      {store.activeQuiz.questions[quizIndex].options?.map((opt: string, optIdx: number) => {
                        let btnClass = 'bg-[var(--color-bg-main)] border-[var(--color-accent-subtle)] text-[var(--color-accent-secondary)] hover:bg-[var(--color-bg-darker)]';
                        if (quizSelectedOption === optIdx) {
                          btnClass = 'bg-[var(--color-bg-darker)] border-[var(--color-accent-gold)] text-[var(--color-accent-primary)] font-bold';
                        }
                        if (quizSubmitted) {
                          if (optIdx === store.activeQuiz.questions[quizIndex].correctIndex) {
                            btnClass = 'bg-emerald-500/20 border-emerald-500 text-emerald-600 font-bold';
                          } else if (quizSelectedOption === optIdx) {
                            btnClass = 'bg-rose-500/20 border-rose-500 text-rose-600';
                          } else {
                            btnClass = 'opacity-40 bg-[var(--color-bg-main)]/30 border-[var(--color-accent-subtle)]/30 text-[var(--color-accent-secondary)]/50';
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleQuizAnswer(optIdx)}
                            disabled={quizSubmitted}
                            className={`p-3 text-left border rounded-lg transition-all flex items-center justify-between group ${btnClass}`}
                          >
                            <span className="text-sm">{opt}</span>
                            {quizSubmitted && optIdx === store.activeQuiz.questions[quizIndex].correctIndex && (
                              <CheckCircle className="w-4 h-4 text-emerald-500" />
                            )}
                            {quizSubmitted && quizSelectedOption === optIdx && optIdx !== store.activeQuiz.questions[quizIndex].correctIndex && (
                              <AlertCircle className="w-4 h-4 text-rose-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {quizSubmitted && (
                    <div className="bg-[var(--color-bg-darker)] p-3 rounded-lg border border-[var(--color-accent-subtle)] text-[10px] text-[var(--color-accent-secondary)] leading-normal">
                      <span className="font-bold text-[var(--color-accent-primary)]">Explanation:</span> {store.activeQuiz.questions[quizIndex].explanation}
                    </div>
                  )}

                  <div className="mt-2 flex justify-end shrink-0">
                    {!quizSubmitted ? (
                      <button
                        onClick={submitQuizAnswer}
                        disabled={quizSelectedOption === null}
                        className={`px-6 py-2 rounded-lg font-serif font-bold text-xs cursor-pointer ${
                          quizSelectedOption !== null 
                            ? 'bg-[#8F9E8B] text-white hover:bg-[#7D8C79]' 
                            : 'bg-[#EBE5D9] text-[#7A6B5E] cursor-not-allowed'
                        }`}
                      >
                        Submit
                      </button>
                    ) : (
                      <button
                        onClick={advanceQuiz}
                        className="px-6 py-2 rounded-lg bg-[#CBA07A] hover:bg-[#B78E68] text-white font-serif font-bold text-xs cursor-pointer"
                      >
                        {quizIndex === store.activeQuiz.questions.length - 1 ? 'Finish Assessment' : 'Next Question'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>

      {/* Global Toasts rendering */}
      <div className="fixed top-4 right-4 z-[99] flex flex-col gap-2 pointer-events-none select-none">
        {store.toasts.map((toast) => (
          <div 
            key={toast.id}
            className={`px-4.5 py-3 rounded shadow-md border text-xs font-semibold flex items-center gap-2 backdrop-blur-md animate-slide-up pointer-events-auto min-w-[200px] ${
              toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-400' :
              toast.type === 'warning' ? 'bg-rose-950/80 border-rose-500/30 text-rose-400' :
              'bg-slate-900/90 border-white/10 text-slate-200'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> :
             toast.type === 'warning' ? <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" /> :
             <InfoIcon className="w-4 h-4 text-slate-400 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
}

// Simple Helper Info icon
function InfoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
