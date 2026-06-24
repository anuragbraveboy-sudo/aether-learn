import { create } from 'zustand';

export interface ChatMessage {
  sender: 'user' | 'tutor';
  text: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning';
}

export interface TopicData {
  topic: string;
  domain: string;
  roadmap: any;
  nodes: any[];
  edges: any[];
  details: Record<string, any>;
  quiz: Record<string, any>;
  flashcards: Record<string, any>;
  projects: Record<string, any>;
  summary: Record<string, any>;
  revision: any;
}

interface OSState {
  activeTopic: string;
  activeRoadmap: any;
  activeModuleId: string;
  activeModuleMap: any;
  activeNodeId: string;
  activeNodeDetails: any;
  activeQuiz: any;
  activeFlashcards: any;
  activeDiagram: any;
  activeProjects: any;
  activeSummary: any;
  activeRevision: any;
  learningMode: string;
  activeProjectTab: 'Beginner' | 'Intermediate' | 'Advanced';
  isLoading: boolean;
  loaderTitle: string;
  loaderDesc: string;
  toasts: Toast[];
  chatHistory: ChatMessage[];
  isTtsSpeaking: boolean;
  isListening: boolean;
  activeTab: string; // "explain" | "whiteboard" | "diagram" | "projects"
  
  // Unified Learning Object
  topicData: TopicData | null;

  // Adaptive Study Session parameters
  studySession: {
    topic: string;
    activeNode: string;
    masteryScores: Record<string, number>;
    weakAreas: string[];
    completedNodes: string[];
    xp: number;
    streak: number;
    badges: string[];
    lastStudyDate: string;
    purpose: 'Academic Exam' | 'Job Interview' | 'Build Startup' | 'Curiosity';
    customGoal: string;
    hologramConfig: {
      rotationSpeed: number;
      nodeScale: number;
      showGridGuides: boolean;
      particleDensity: number;
    };
  };

  // Actions
  initSession: () => void;
  saveSession: () => void;
  addToast: (message: string, type?: 'info' | 'success' | 'warning') => void;
  removeToast: (id: string) => void;
  generateRoadmap: (topic: string) => Promise<void>;
  loadModuleMap: (moduleItem: any) => Promise<void>;
  loadNodeDetails: (nodeId: string, label: string) => Promise<void>;
  loadRevisionDesk: () => Promise<void>;
  awardXP: (amount: number) => void;
  awardBadge: (badgeId: string) => void;
  setLearningMode: (mode: string) => void;
  setProjectTab: (tab: 'Beginner' | 'Intermediate' | 'Advanced') => void;
  setActiveTab: (tab: string) => void;
  sendChatMessage: (message: string) => Promise<void>;
  resetQuizState: () => void;
  setIsTtsSpeaking: (val: boolean) => void;
  setIsListening: (val: boolean) => void;
  updatePurpose: (purpose: 'Academic Exam' | 'Job Interview' | 'Build Startup' | 'Curiosity', customGoal: string) => void;
  updateHologramConfig: (config: Partial<{ rotationSpeed: number; nodeScale: number; showGridGuides: boolean; particleDensity: number }>) => void;
}

// Client-side domain detector helper to update theme variables instantly
export function detectDomainFrontend(topic: string): string {
  const t = topic.toLowerCase();
  if (t.includes('neural') || t.includes('machine learning') || t.includes('deep learning') || t.includes('intelligence') || t.includes('ai ') || t.includes('nlp') || t.includes('vision') || t.includes('synapse') || t.includes('regression') || t.includes('classification')) {
    return 'ai';
  }
  if (t.includes('blockchain') || t.includes('smart contract') || t.includes('ethereum') || t.includes('bitcoin') || t.includes('solidity') || t.includes('consensus') || t.includes('crypto') || t.includes('miner') || t.includes('pow') || t.includes('pos')) {
    return 'blockchain';
  }
  if (t.includes('cell') || t.includes('photosynthesis') || t.includes('dna') || t.includes('rna') || t.includes('genetics') || t.includes('plant') || t.includes('biology') || t.includes('ecosystem') || t.includes('bacteria') || t.includes('evolution')) {
    return 'biology';
  }
  if (t.includes('atom') || t.includes('molecule') || t.includes('chemistry') || t.includes('reaction') || t.includes('organic') || t.includes('covalent') || t.includes('acid') || t.includes('base') || t.includes('chemical') || t.includes('periodic')) {
    return 'chemistry';
  }
  if (t.includes('orbit') || t.includes('kepler') || t.includes('gravity') || t.includes('physics') || t.includes('quantum') || t.includes('astronomy') || t.includes('space') || t.includes('wave') || t.includes('force') || t.includes('thermodynamics') || t.includes('relativity')) {
    return 'physics';
  }
  if (t.includes('calculus') || t.includes('algebra') || t.includes('geometry') || t.includes('math') || t.includes('equation') || t.includes('matrix') || t.includes('vector') || t.includes('integral') || t.includes('derivative') || t.includes('trigonometry') || t.includes('statistics')) {
    return 'math';
  }
  if (t.includes('operating system') || t.includes('unix') || t.includes('linux') || t.includes('kernel') || t.includes('thread') || t.includes('dbms') || t.includes('sql') || t.includes('query') || t.includes('database') || t.includes('binary search') || t.includes('tree') || t.includes('data structure') || t.includes('graph') || t.includes('stack') || t.includes('queue') || t.includes('compile') || t.includes('networking')) {
    return 'cs';
  }
  return 'general';
}

// Global theme color variable updater
export function setThemeVariables(domain: string) {
  const root = document.documentElement;
  let primary = '#94a3b8'; // Slate
  let secondary = '#64748b'; // Deep slate
  
  if (domain === 'ai') {
    primary = '#3b82f6'; // Blue
    secondary = '#2563eb';
  } else if (domain === 'physics') {
    primary = '#14b8a6'; // Teal
    secondary = '#0d9488';
  } else if (domain === 'biology') {
    primary = '#10b981'; // Emerald
    secondary = '#059669';
  } else if (domain === 'math') {
    primary = '#0ea5e9'; // Light Blue
    secondary = '#0284c7';
  } else if (domain === 'blockchain') {
    primary = '#64748b'; // Slate
    secondary = '#475569';
  } else if (domain === 'chemistry') {
    primary = '#0d9488'; // Deep Teal
    secondary = '#0f766e';
  } else if (domain === 'cs') {
    primary = '#6366f1'; // Indigo
    secondary = '#4f46e5';
  }

  root.style.setProperty('--color-theme-primary', primary);
  root.style.setProperty('--color-theme-secondary', secondary);
  // No more glow or shadow variables as per strict minimal design rules
}

export const useStore = create<OSState>((set, get) => ({
  activeTopic: '',
  activeRoadmap: null,
  activeModuleId: '',
  activeModuleMap: null,
  activeNodeId: '',
  activeNodeDetails: null,
  activeQuiz: null,
  activeFlashcards: null,
  activeDiagram: null,
  activeProjects: null,
  activeSummary: null,
  activeRevision: null,
  learningMode: 'Deep Mastery Mode',
  activeProjectTab: 'Beginner',
  isLoading: false,
  loaderTitle: '',
  loaderDesc: '',
  toasts: [],
  chatHistory: [{ sender: 'tutor', text: 'Hi! Ready to conquer the cosmos today?' }],
  isTtsSpeaking: false,
  isListening: false,
  activeTab: 'explain',
  
  topicData: null,

  studySession: {
    topic: '',
    activeNode: '',
    masteryScores: {},
    weakAreas: [],
    completedNodes: [],
    xp: 0,
    streak: 1,
    badges: [],
    lastStudyDate: '',
    purpose: 'Curiosity',
    customGoal: '',
    hologramConfig: {
      rotationSpeed: 1,
      nodeScale: 1,
      showGridGuides: true,
      particleDensity: 3000
    }
  },

  initSession: () => {
    const cached = localStorage.getItem('aether_study_session');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (!parsed.purpose) parsed.purpose = 'Curiosity';
        if (!parsed.customGoal) parsed.customGoal = '';
        if (!parsed.hologramConfig) {
          parsed.hologramConfig = {
            rotationSpeed: 1,
            nodeScale: 1,
            showGridGuides: true,
            particleDensity: 3000
          };
        }
        set({ studySession: parsed, learningMode: parsed.learningMode || 'Deep Mastery Mode' });
        if (parsed.topic) {
          get().generateRoadmap(parsed.topic);
        }
      } catch (e) {
        console.warn('Failed to parse cached session');
      }
    } else {
      set({
        studySession: {
          topic: '',
          activeNode: '',
          masteryScores: {},
          weakAreas: [],
          completedNodes: [],
          xp: 150,
          streak: 1,
          badges: [],
          lastStudyDate: new Date().toISOString().split('T')[0],
          purpose: 'Curiosity',
          customGoal: '',
          hologramConfig: {
            rotationSpeed: 1,
            nodeScale: 1,
            showGridGuides: true,
            particleDensity: 3000
          }
        }
      });
    }
  },

  saveSession: () => {
    const session = get().studySession;
    localStorage.setItem('aether_study_session', JSON.stringify(session));
    fetch('/api/save-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'demo_user', studySession: session })
    }).catch(() => console.log('[Offline Mode] Progress saved locally'));
  },

  addToast: (message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => get().removeToast(id), 3800);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  generateRoadmap: async (topic) => {
    set({ isLoading: true, loaderTitle: 'Calculating Roadmap', loaderDesc: `Consulting Gemini AI to map modules for: "${topic}"...` });
    const domain = detectDomainFrontend(topic);
    setThemeVariables(domain);

    try {
      const res = await fetch('/api/generate-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });
      const data = await res.json();
      const detectedDomain = data.domain || domain;
      setThemeVariables(detectedDomain);

      const newTopicData: TopicData = {
        topic,
        domain: detectedDomain,
        roadmap: data,
        nodes: [],
        edges: [],
        details: {},
        quiz: {},
        flashcards: {},
        projects: {},
        summary: {},
        revision: null
      };

      set((state) => ({
        activeTopic: topic,
        activeRoadmap: data,
        topicData: newTopicData,
        studySession: { ...state.studySession, topic }
      }));
      get().saveSession();

      if (data.modules && data.modules.length > 0) {
        await get().loadModuleMap(data.modules[0]);
      }
    } catch (e) {
      get().addToast('Error initializing roadmap. Please retry.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  loadModuleMap: async (moduleItem) => {
    set({ isLoading: true, loaderTitle: 'Plotting Sectors', loaderDesc: `Generating adaptive concept nodes for: "${moduleItem.title}"...` });
    try {
      const topic = get().activeTopic;
      const res = await fetch('/api/generate-map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          moduleTitle: moduleItem.title,
          moduleDescription: moduleItem.description
        })
      });
      const data = await res.json();

      set((state) => {
        const updatedTopicData = state.topicData ? {
          ...state.topicData,
          nodes: data.nodes || [],
          edges: data.edges || []
        } : null;

        return {
          activeModuleId: moduleItem.id,
          activeModuleMap: data,
          topicData: updatedTopicData
        };
      });
    } catch (e) {
      get().addToast('Error plotting concepts mapping.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  loadNodeDetails: async (nodeId, label) => {
    if (!nodeId) {
      set({ activeNodeId: '', activeNodeDetails: null });
      return;
    }

    set({ activeNodeId: nodeId });
    set({ isLoading: true, loaderTitle: 'Decoding Sector', loaderDesc: `Fetching specialized details for: "${label}"...` });
    
    const topic = get().activeTopic;
    const mode = get().learningMode;
    const masteryScore = get().studySession.masteryScores[nodeId] || 0;
    const weakAreas = get().studySession.weakAreas;
    const purpose = get().studySession.purpose || 'Curiosity';
    const customGoal = get().studySession.customGoal || '';

    const fetchDetails = async () => {
      const res = await fetch('/api/generate-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label, mode, purpose, customGoal })
      });
      return await res.json();
    };

    const fetchQuiz = async () => {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label, mode, masteryScore, weakAreas, purpose, customGoal })
      });
      return await res.json();
    };

    const fetchFlashcards = async () => {
      const res = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label })
      });
      return await res.json();
    };

    const fetchDiagram = async () => {
      const res = await fetch('/api/generate-diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label })
      });
      return await res.json();
    };

    const fetchProjects = async () => {
      const res = await fetch('/api/generate-projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label, purpose, customGoal })
      });
      return await res.json();
    };

    const fetchSummary = async () => {
      const res = await fetch('/api/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label })
      });
      return await res.json();
    };

    try {
      const [details, quiz, flashcards, diagram, projects, summary] = await Promise.all([
        fetchDetails(),
        fetchQuiz(),
        fetchFlashcards(),
        fetchDiagram(),
        fetchProjects(),
        fetchSummary()
      ]);

      set((state) => {
        const updatedTopicData = state.topicData ? {
          ...state.topicData,
          details: { ...state.topicData.details, [nodeId]: details },
          quiz: { ...state.topicData.quiz, [nodeId]: quiz },
          flashcards: { ...state.topicData.flashcards, [nodeId]: flashcards },
          projects: { ...state.topicData.projects, [nodeId]: projects },
          summary: { ...state.topicData.summary, [nodeId]: summary }
        } : null;

        return {
          activeNodeDetails: details,
          activeQuiz: quiz,
          activeFlashcards: flashcards,
          activeDiagram: diagram,
          activeProjects: projects,
          activeSummary: summary,
          topicData: updatedTopicData,
          studySession: { ...state.studySession, activeNode: label }
        };
      });
      get().saveSession();
    } catch (e) {
      console.error('Error fetching details concurrently:', e);
      get().addToast('Error fetching sub-concept details.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  loadRevisionDesk: async () => {
    set({ isLoading: true, loaderTitle: 'Assembling Revision Desk', loaderDesc: 'Consulting Gemini AI on weak areas...' });
    const topic = get().activeTopic;
    const weakAreas = get().studySession.weakAreas;
    try {
      const res = await fetch('/api/generate-revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, weakAreas })
      });
      const data = await res.json();
      
      set((state) => {
        const updatedTopicData = state.topicData ? {
          ...state.topicData,
          revision: data
        } : null;
        return { activeRevision: data, topicData: updatedTopicData };
      });
    } catch (e) {
      get().addToast('Error loading revision desk.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  awardXP: (amount) => {
    set((state) => ({
      studySession: { ...state.studySession, xp: state.studySession.xp + amount }
    }));
    get().saveSession();
    
    // XP fly-out animation trigger
    const notifier = document.createElement('div');
    notifier.className = 'xp-flyer';
    notifier.innerHTML = `+${amount} XP`;
    document.body.appendChild(notifier);
    setTimeout(() => notifier.remove(), 1800);
  },

  awardBadge: (badgeId) => {
    const badges = get().studySession.badges;
    if (!badges.includes(badgeId)) {
      set((state) => ({
        studySession: { ...state.studySession, badges: [...state.studySession.badges, badgeId] }
      }));
      get().saveSession();
      get().addToast(`Achievement Secured: Earned ${badgeId.toUpperCase()} badge!`, 'success');
    }
  },

  setLearningMode: (mode) => {
    set({ learningMode: mode });
    get().addToast(`Switched learning mode to: ${mode}`, 'success');
    
    const activeNodeId = get().activeNodeId;
    const activeNodeLabel = get().studySession.activeNode;
    if (activeNodeId && activeNodeLabel) {
      get().loadNodeDetails(activeNodeId, activeNodeLabel);
    }
  },

  setProjectTab: (tab) => set({ activeProjectTab: tab }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  sendChatMessage: async (message) => {
    const topic = get().activeTopic;
    const activeNode = get().studySession.activeNode;
    const mode = get().learningMode;
    const history = get().chatHistory;
    const purpose = get().studySession.purpose || 'Curiosity';
    const customGoal = get().studySession.customGoal || '';

    set((state) => ({
      chatHistory: [...state.chatHistory, { sender: 'user', text: message }]
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          activeNode,
          mode,
          messageHistory: history,
          userMessage: message,
          purpose,
          customGoal
        })
      });
      const data = await response.json();
      
      set((state) => ({
        chatHistory: [...state.chatHistory, { sender: 'tutor', text: data.reply }]
      }));

      if (data.followUpQuestion) {
        setTimeout(() => {
          set((state) => ({
            chatHistory: [...state.chatHistory, { sender: 'tutor', text: data.followUpQuestion }]
          }));
        }, 1200);
      }
    } catch (e) {
      set((state) => ({
        chatHistory: [...state.chatHistory, { sender: 'tutor', text: 'Synapse connection offline. AI Chat tutor disconnected.' }]
      }));
    }
  },

  resetQuizState: () => {},
  setIsTtsSpeaking: (val) => set({ isTtsSpeaking: val }),
  setIsListening: (val) => set({ isListening: val }),
  updatePurpose: (purpose, customGoal) => {
    set((state) => ({
      studySession: {
        ...state.studySession,
        purpose,
        customGoal
      }
    }));
    get().saveSession();
    get().addToast(`Goal updated: AI aligned with ${purpose}!`, 'success');
    
    // reload details if node active
    const activeNodeId = get().activeNodeId;
    const activeNodeLabel = get().studySession.activeNode;
    if (activeNodeId && activeNodeLabel) {
      get().loadNodeDetails(activeNodeId, activeNodeLabel);
    }
  },
  updateHologramConfig: (config) => {
    set((state) => ({
      studySession: {
        ...state.studySession,
        hologramConfig: {
          ...state.studySession.hologramConfig,
          ...config
        }
      }
    }));
    get().saveSession();
  },
}));
