import React, { useState, useEffect, useRef } from 'react';
import { useStore } from './store/useStore';
import AdaptiveCanvas from './components/AdaptiveCanvas';
import Whiteboard from './components/Whiteboard';
import Flashcards3D from './components/Flashcards3D';
import InteractiveDiagrams from './components/InteractiveDiagrams';
import ConfettiEngine from './components/ConfettiHelper';
import { speakText, stopSpeech, getSpeechRecognition } from './utils/speech';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Search, Award, Flame, Trophy, BookOpen, 
  Mic, MicOff, Volume2, VolumeX, ChevronRight, Sparkles, RotateCcw, 
  HelpCircle, CheckCircle, AlertCircle, X, Compass, Star, 
  Terminal, PenTool, LayoutTemplate, Layers, Bookmark, CheckSquare, MessageSquare
} from 'lucide-react';

export default function App() {
  const store = useStore();

  // Local UI states
  const [topicInput, setTopicInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [feynmanInput, setFeynmanInput] = useState('');
  const [showBadgesCabinet, setShowBadgesCabinet] = useState(false);
  
  // Quiz overlay states
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizCorrectAnswers, setQuizCorrectAnswers] = useState(0);
  
  // Flashcards overlay state
  const [showFlashcards, setShowFlashcards] = useState(false);
  
  // Revision Desk overlay state
  const [showRevision, setShowRevision] = useState(false);
  const [revisionSelectedOption, setRevisionSelectedOption] = useState<number | null>(null);
  const [revisionSubmitted, setRevisionSubmitted] = useState(false);

  // Chat window bottom reference for auto-scroll
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    store.initSession();
    if (store.studySession?.topic) {
      setTopicInput(store.studySession.topic);
    }
  }, []);

  useEffect(() => {
    if (store.activeTopic) {
      setTopicInput(store.activeTopic);
    }
  }, [store.activeTopic]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [store.chatHistory]);

  const handleInitializeTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;
    store.generateRoadmap(topicInput.trim());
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
      const textToSpeak = store.activeNodeDetails?.explanation || "No explanation sector decoded yet.";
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
        setChatInput(event.results[0][0].transcript);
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
  };

  const handleFeynmanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feynmanInput.trim()) return;
    store.awardXP(15);
    store.sendChatMessage(`Here is my summary of ${store.studySession.activeNode}: "${feynmanInput.trim()}"`);
    setFeynmanInput('');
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
      // Simplify mastery logic for brevity here; assuming store updates mastery
      store.addToast(`Quiz Complete!`, 'success');
      setQuizIndex(0);
      setQuizSelectedOption(null);
      setQuizSubmitted(false);
      setQuizCorrectAnswers(0);
    }
  };

  const toggleMasteryState = () => {
    const nodeId = store.activeNodeId;
    if (!nodeId) return;
    const isMastered = store.studySession.masteryScores[nodeId] === 100;
    const newMastery = isMastered ? 20 : 100;
    store.studySession.masteryScores[nodeId] = newMastery;
    if (newMastery === 100) {
      if (!store.studySession.completedNodes.includes(nodeId)) {
        store.studySession.completedNodes.push(nodeId);
      }
      store.awardXP(50);
      store.addToast(`Marked as mastered!`, 'success');
    }
    store.saveSession();
  };

  return (
    <div className="w-screen h-screen bg-[#0F1115] text-accent-primary font-main overflow-hidden flex flex-col selection:bg-accent-secondary/30 relative">
      
      <AnimatePresence>
        {store.isLoading && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0F1115]/80 backdrop-blur-xl"
          >
            <div className="w-16 h-16 rounded-full border-2 border-accent-secondary/20 border-t-accent-secondary animate-spin mb-6" />
            <h2 className="text-sm font-semibold tracking-wide text-accent-primary mb-2">{store.loaderTitle}</h2>
            <p className="text-xs text-accent-secondary max-w-sm text-center">{store.loaderDesc}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="h-14 shrink-0 border-b border-white/5 flex items-center justify-between px-6 bg-[#0F1115]/50 backdrop-blur-md z-40">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-accent-secondary flex items-center justify-center text-[#0F1115] font-bold text-xs">
            Ae
          </div>
          <span className="font-semibold tracking-wide text-sm">AetherLearn</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
            <TrendingUp className="w-4 h-4 text-accent-secondary" />
            <span className="text-xs font-mono">{store.studySession?.xp || 0} XP</span>
          </div>
          <button className="p-1.5 rounded-lg hover:bg-white/10 text-accent-secondary hover:text-white transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {!store.activeTopic && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
          <motion.div 
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, type: 'spring' }}
            className="w-full max-w-2xl bg-white/5 border border-white/5 rounded-xl p-10 flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="w-16 h-16 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center mb-6">
              <Brain className="w-8 h-8 text-accent-primary" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight mb-3">What do you want to learn?</h1>
            <p className="text-sm text-accent-secondary mb-8 max-w-md">
              AetherLearn dynamically builds a personalized, spatial knowledge environment for any subject.
            </p>

            <form onSubmit={handleInitializeTopic} className="w-full max-w-lg mb-10">
              <div className="relative flex items-center bg-space-deep border border-white/10 rounded-2xl p-2 shadow-panel focus-within:border-accent-secondary/40 transition-colors">
                <Search className="w-5 h-5 text-accent-secondary ml-3" />
                <input 
                  type="text" 
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="e.g., Quantum Physics, Machine Learning, Roman Empire..."
                  className="flex-1 bg-transparent border-none outline-none text-sm px-4 py-3 placeholder:text-accent-secondary/50 text-accent-primary"
                />
                <button 
                  type="submit"
                  className="bg-accent-primary text-space-deep font-medium text-sm px-6 py-3 rounded-xl hover:bg-white transition-colors"
                >
                  Explore
                </button>
              </div>
            </form>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full">
              {[
                { label: "Machine Learning", icon: "🧠", domain: "ai" },
                { label: "Molecular Biology", icon: "🧬", domain: "biology" },
                { label: "Data Structures", icon: "🌳", domain: "cs" },
                { label: "Blockchain", icon: "⛓️", domain: "blockchain" },
                { label: "Quantum Physics", icon: "⚛️", domain: "physics" },
                { label: "Organic Chemistry", icon: "🧪", domain: "chemistry" },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleSuggestTopic(item.label)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/15 transition-all text-sm text-left group"
                >
                  <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                  <span className="font-medium text-accent-secondary group-hover:text-accent-primary">{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* 3. Main Workspace Layout */}
      {store.activeTopic && (
        <div className="flex-1 flex flex-col h-full w-full p-4 gap-4 z-10 relative">
          
          {/* Header Bar */}
          <header className="flex items-center justify-between h-14 shrink-0 px-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-space-glass border border-white/10 shadow-sm">
                <Brain className="w-5 h-5 text-accent-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold tracking-wide text-accent-secondary uppercase">Active Domain</span>
                <span className="text-sm font-medium capitalize text-accent-primary">
                  {store.topicData?.domain || 'Generic Knowledge'}
                </span>
              </div>
            </div>

            <form onSubmit={handleInitializeTopic} className="flex-1 max-w-md mx-4">
              <div className="relative flex items-center bg-space-glass border border-white/10 rounded-xl p-1 shadow-sm">
                <Search className="w-4 h-4 text-accent-secondary mx-3" />
                <input 
                  type="text" 
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  className="flex-1 bg-transparent text-sm border-none outline-none py-1.5 placeholder:text-accent-secondary/50"
                  placeholder="Switch topic..."
                />
              </div>
            </form>

            <div className="flex items-center gap-4 text-sm font-medium text-accent-secondary">
              <div className="flex items-center gap-2 bg-space-glass px-3 py-1.5 rounded-lg border border-white/10">
                <Flame className="w-4 h-4 text-[#f97316]" />
                <span>{store.studySession?.streak || 0}</span>
              </div>
              <div className="flex items-center gap-2 bg-space-glass px-3 py-1.5 rounded-lg border border-white/10">
                <Trophy className="w-4 h-4 text-[#eab308]" />
                <span>{store.studySession?.xp || 0}</span>
              </div>
              <button 
                onClick={() => setShowBadgesCabinet(true)}
                className="w-9 h-9 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
              >
                <Award className="w-4 h-4 text-accent-primary" />
              </button>
            </div>
          </header>

          {/* Main 3-Pane Layout */}
          <main className="flex-1 flex gap-4 min-h-0">
            
            {/* Left Sidebar: Navigation & Structure */}
            <aside className="w-72 flex flex-col gap-4 overflow-y-auto shrink-0 pb-20">
              {store.activeRoadmap && (
                <div className="spatial-panel rounded-2xl p-5 flex flex-col gap-4 border border-white/5">
                  <h3 className="text-xs font-semibold tracking-wide text-accent-secondary uppercase flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5" />
                    Learning Structure
                  </h3>
                  <div className="flex flex-col gap-2">
                    {store.activeRoadmap.modules?.map((m: any, idx: number) => {
                      const isActive = m.id === store.activeModuleId;
                      return (
                        <button
                          key={m.id}
                          onClick={() => store.loadModuleMap(m)}
                          className={`text-left p-3 rounded-xl border transition-all ${
                            isActive 
                              ? 'bg-white/10 border-white/20 shadow-sm' 
                              : 'bg-white/5 border-transparent hover:bg-white/10'
                          }`}
                        >
                          <div className="text-[10px] text-accent-secondary font-medium mb-1">Module {idx + 1}</div>
                          <div className={`text-sm font-medium leading-tight ${isActive ? 'text-white' : 'text-accent-secondary'}`}>
                            {m.title}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </aside>

            {/* Center: Adaptive Knowledge Canvas or Whiteboard */}
            <section className="flex-1 relative flex flex-col rounded-2xl overflow-hidden pb-20">
              {store.activeTab === 'whiteboard' ? (
                <div className="w-full h-full rounded-2xl overflow-hidden border border-white/5 shadow-panel">
                  <Whiteboard />
                  <button 
                    onClick={() => store.setActiveTab('explain')}
                    className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs backdrop-blur-md transition-all border border-white/10"
                  >
                    Close Whiteboard
                  </button>
                </div>
              ) : (
                <AdaptiveCanvas />
              )}
            </section>

            {/* Right Panel: Detail & AI Tutor Context */}
            <aside className="w-96 flex flex-col shrink-0 pb-20">
              {store.activeNodeId && store.activeNodeDetails ? (
                <motion.div 
                  initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                  className="spatial-panel rounded-2xl flex flex-col h-full border border-white/5 overflow-hidden"
                >
                  <div className="p-5 border-b border-white/10 bg-white/5 flex items-start justify-between shrink-0">
                    <div>
                      <div className="text-[10px] font-semibold text-accent-secondary uppercase tracking-wider mb-1">
                        Selected Concept
                      </div>
                      <h2 className="text-lg font-semibold leading-tight text-white">{store.activeNodeDetails.concept}</h2>
                    </div>
                    <button onClick={() => store.loadNodeDetails('', '')} className="p-1 hover:bg-white/10 rounded-md text-accent-secondary hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex p-2 border-b border-white/5 shrink-0 bg-space-deep/50">
                    {[
                      { id: 'explain', label: 'Overview', icon: BookOpen },
                      { id: 'projects', label: 'Tasks', icon: CheckSquare },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => store.setActiveTab(tab.id)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition-colors ${
                          store.activeTab === tab.id ? 'bg-white/10 text-white' : 'text-accent-secondary hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Content Area */}
                  <div className="flex-1 overflow-y-auto p-5 text-sm leading-relaxed text-accent-secondary">
                    {store.activeTab === 'explain' && (
                      <div className="flex flex-col gap-6">
                        <div>
                          <h4 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">Explanation</h4>
                          <p className="text-accent-primary">{store.activeNodeDetails.explanation}</p>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">Analogy</h4>
                          <div className="pl-3 border-l-2 border-accent-secondary/30 italic">
                            {store.activeNodeDetails.analogy}
                          </div>
                        </div>
                        {store.activeNodeDetails.keyTerms && (
                          <div>
                            <h4 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">Key Terms</h4>
                            <div className="flex flex-col gap-3">
                              {store.activeNodeDetails.keyTerms.map((t: any, i: number) => (
                                <div key={i} className="bg-white/5 p-3 rounded-lg border border-white/5">
                                  <div className="font-medium text-white mb-1">{t.term}</div>
                                  <div className="text-xs">{t.definition}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {store.activeTab === 'projects' && store.activeProjects && (
                      <div className="flex flex-col gap-4">
                        {store.activeProjects.projects?.map((p: any, i: number) => (
                          <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-xl flex flex-col gap-2">
                            <div className="font-semibold text-white">{p.title}</div>
                            <div className="text-xs">{p.description}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="p-4 border-t border-white/10 bg-white/5 shrink-0 grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setShowQuiz(true)}
                      className="py-2.5 rounded-xl bg-white text-black font-medium text-xs hover:bg-gray-200 transition-colors"
                    >
                      Take Quiz
                    </button>
                    <button 
                      onClick={() => setShowFlashcards(true)}
                      className="py-2.5 rounded-xl bg-white/10 text-white font-medium text-xs border border-white/10 hover:bg-white/20 transition-colors"
                    >
                      Flashcards
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="spatial-panel rounded-2xl flex items-center justify-center h-full border border-white/5">
                  <div className="text-center p-6 flex flex-col items-center gap-3">
                    <Compass className="w-8 h-8 text-accent-secondary" />
                    <p className="text-sm font-medium text-accent-secondary">Select a concept from the canvas to decode details.</p>
                  </div>
                </div>
              )}
            </aside>

          </main>

          {/* Bottom Floating Dock (Apple Vision Pro style) */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 p-2 bg-space-glass border border-white/10 rounded-2xl shadow-glass backdrop-blur-2xl">
            {[
              { id: 'whiteboard', icon: PenTool, label: 'Whiteboard', onClick: () => store.setActiveTab('whiteboard') },
              { id: 'chat', icon: MessageSquare, label: 'AI Tutor', onClick: () => document.getElementById('chat-input')?.focus() },
              { id: 'mic', icon: Mic, label: 'Voice Input', onClick: handleToggleStt },
              { id: 'audio', icon: Volume2, label: 'Read Aloud', onClick: handleToggleTts },
              { id: 'bookmarks', icon: Bookmark, label: 'Bookmarks', onClick: () => {} },
            ].map((tool) => (
              <button
                key={tool.id}
                onClick={tool.onClick}
                className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 border border-transparent hover:border-white/10 text-accent-primary transition-all group relative"
              >
                <tool.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {tool.label}
                </span>
              </button>
            ))}

            {/* Quick Chat Input in Dock */}
            <form onSubmit={handleSendChat} className="flex items-center ml-2 relative">
              <input 
                id="chat-input"
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask the AI Tutor..."
                className="w-64 bg-black/40 border border-white/10 hover:border-white/20 focus:border-white/40 rounded-xl py-2.5 px-4 text-xs outline-none text-white transition-colors"
              />
              <button type="submit" className="absolute right-2 p-1.5 text-accent-secondary hover:text-white">
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Overlays */}
      <AnimatePresence>
        {showFlashcards && store.activeFlashcards && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F1115]/80 backdrop-blur-md p-6"
          >
            <div className="relative w-full max-w-4xl h-[600px] spatial-panel flex flex-col items-center justify-center">
              <button 
                onClick={() => setShowFlashcards(false)}
                className="absolute top-6 right-6 p-2 rounded-md bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>
              <Flashcards3D cards={store.activeFlashcards.cards} onClose={() => setShowFlashcards(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  );
}
