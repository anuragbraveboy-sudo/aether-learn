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
  moduleMaps: Record<string, any>;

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
  activeTheme: 'desk' | 'galaxy' | 'cyberpunk' | 'nature';
  setTheme: (theme: 'desk' | 'galaxy' | 'cyberpunk' | 'nature') => void;
  updatePurpose: (purpose: 'Academic Exam' | 'Job Interview' | 'Build Startup' | 'Curiosity', customGoal: string) => void;
  activeCognitiveProfile: any;
  activeFeynmanResult: any;
  setFeynmanResult: (val: any) => void;
  generateRoadmapFromImage: (imageBase64: string, mimeType: string) => Promise<void>;
  verifyFeynmanExplanation: (conceptLabel: string, userText: string) => Promise<void>;
  loadCognitiveProfile: () => Promise<void>;
  mascotMood: 'idle' | 'thinking' | 'happy' | 'surprised' | 'sleeping';
  setMascotMood: (mood: 'idle' | 'thinking' | 'happy' | 'surprised' | 'sleeping') => void;
  userName: string;
  setUserName: (name: string) => void;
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
  let primary = '#BDB7AB'; // Linen Stone
  let secondary = '#7A6B5E'; // Warm Cocoa
  
  if (domain === 'ai') {
    primary = '#DFACA4'; // Pastel Blush Peach
    secondary = '#C2938C';
  } else if (domain === 'physics') {
    primary = '#99B2B7'; // Soft Linen Slate Blue
    secondary = '#758C91';
  } else if (domain === 'biology') {
    primary = '#8F9E8B'; // Pastel Forest Sage Green
    secondary = '#6D7C6A';
  } else if (domain === 'math') {
    primary = '#CBA07A'; // Cozy Warm Caramel
    secondary = '#A88261';
  } else if (domain === 'blockchain') {
    primary = '#BDB7AB'; // Linen Stone
    secondary = '#938E83';
  } else if (domain === 'chemistry') {
    primary = '#A9C3B6'; // Light Pastel Sage
    secondary = '#88A195';
  } else if (domain === 'cs') {
    primary = '#A39BB0'; // Cozy Pastel Lavender
    secondary = '#827B8E';
  }

  root.style.setProperty('--color-theme-primary', primary);
  root.style.setProperty('--color-theme-secondary', secondary);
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
  chatHistory: [{ sender: 'tutor', text: 'Hi! Welcome to AetherLearn V2. What would you like to master today?' }],
  isTtsSpeaking: false,
  isListening: false,
  activeTab: 'explain',
  activeTheme: 'desk',
  activeCognitiveProfile: null,
  activeFeynmanResult: null,
  mascotMood: 'idle',
  setMascotMood: (mood) => set({ mascotMood: mood }),
  setFeynmanResult: (val) => set({ activeFeynmanResult: val }),
  userName: localStorage.getItem('aether_user_name') || '',
  setUserName: (name) => {
    set({ userName: name });
    localStorage.setItem('aether_user_name', name);
  },
  setTheme: (theme) => {
    set({ activeTheme: theme });
    localStorage.setItem('aether_theme_v2', theme);
    get().addToast(`Space shifted: ${theme === 'desk' ? 'Study Desk' : theme === 'galaxy' ? 'Galaxy Space' : theme === 'cyberpunk' ? 'Cyberpunk City' : 'Nature Reserve'}`, 'info');
  },
  
  topicData: null,
  moduleMaps: {},

  studySession: {
    topic: '',
    activeNode: '',
    masteryScores: {},
    weakAreas: [],
    completedNodes: [],
    xp: 150,
    streak: 1,
    badges: [],
    lastStudyDate: '',
    purpose: 'Curiosity',
    customGoal: ''
  },

  initSession: () => {
    const cachedTheme = localStorage.getItem('aether_theme_v2');
    if (cachedTheme === 'galaxy' || cachedTheme === 'desk') {
      set({ activeTheme: cachedTheme });
    }
    const cached = localStorage.getItem('aether_study_session_v2');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (!parsed.purpose) parsed.purpose = 'Curiosity';
        if (!parsed.customGoal) parsed.customGoal = '';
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
          customGoal: ''
        }
      });
    }
  },

  saveSession: () => {
    const session = get().studySession;
    localStorage.setItem('aether_study_session_v2', JSON.stringify(session));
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
    set({ isLoading: true, loaderTitle: 'Generating Roadmap', loaderDesc: `Consulting Gemini AI to build your customized layout for: "${topic}"...` });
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
        studySession: { ...state.studySession, topic },
        moduleMaps: {} // reset
      }));
      get().saveSession();

      // Concurrently pre-load maps for all modules
      if (data.modules && data.modules.length > 0) {
        const mapsPromises = data.modules.map(async (m: any) => {
          try {
            const mapRes = await fetch('/api/generate-map', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                topic,
                moduleTitle: m.title,
                moduleDescription: m.description
              })
            });
            const mapData = await mapRes.json();
            return { id: m.id, mapData };
          } catch (e) {
            console.error(`Failed to load map for module ${m.title}`, e);
            return { id: m.id, mapData: { nodes: [], edges: [] } };
          }
        });

        const mapsResults = await Promise.all(mapsPromises);
        const newModuleMaps: Record<string, any> = {};
        mapsResults.forEach(r => {
          newModuleMaps[r.id] = r.mapData;
        });

        const firstModule = data.modules[0];
        set((state) => ({
          moduleMaps: newModuleMaps,
          activeModuleId: firstModule.id,
          activeModuleMap: newModuleMaps[firstModule.id],
          topicData: state.topicData ? {
            ...state.topicData,
            nodes: newModuleMaps[firstModule.id].nodes || [],
            edges: newModuleMaps[firstModule.id].edges || []
          } : null
        }));
      }
    } catch (e) {
      get().addToast('Error generating learning roadmap.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  loadModuleMap: async (moduleItem) => {
    const cachedMap = get().moduleMaps[moduleItem.id];
    if (cachedMap) {
      set((state) => {
        const updatedTopicData = state.topicData ? {
          ...state.topicData,
          nodes: cachedMap.nodes || [],
          edges: cachedMap.edges || []
        } : null;
        return {
          activeModuleId: moduleItem.id,
          activeModuleMap: cachedMap,
          topicData: updatedTopicData
        };
      });
      return;
    }

    set({ isLoading: true, loaderTitle: 'Plotting Concept Map', loaderDesc: `Generating visual nodes for module: "${moduleItem.title}"...` });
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
          moduleMaps: { ...state.moduleMaps, [moduleItem.id]: data },
          topicData: updatedTopicData
        };
      });
    } catch (e) {
      get().addToast('Error generating concept path maps.', 'warning');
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
    set({ isLoading: true, loaderTitle: 'Decoding Sub-Concept', loaderDesc: `Gathering lessons, flashcards, and interactive files for: "${label}"...` });
    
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
      console.error('Error fetching concept metadata concurrently:', e);
      get().addToast('Error decoding node information.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  loadRevisionDesk: async () => {
    set({ isLoading: true, loaderTitle: 'Assembling Revision Desk', loaderDesc: 'Compiling review files and target exercises...' });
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
      get().addToast('Error compiling revision desk.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  awardXP: (amount) => {
    set((state) => ({
      studySession: { ...state.studySession, xp: state.studySession.xp + amount }
    }));
    get().saveSession();
    
    // Fly-out text notification
    const flyer = document.createElement('div');
    flyer.className = 'xp-flyer';
    flyer.innerHTML = `+${amount} XP`;
    document.body.appendChild(flyer);
    setTimeout(() => flyer.remove(), 1500);
  },

  awardBadge: (badgeId) => {
    const badges = get().studySession.badges;
    if (!badges.includes(badgeId)) {
      set((state) => ({
        studySession: { ...state.studySession, badges: [...state.studySession.badges, badgeId] }
      }));
      get().saveSession();
      get().addToast(`Goal Achieved: Received ${badgeId.toUpperCase()} badge!`, 'success');
    }
  },

  setLearningMode: (mode) => {
    set({ learningMode: mode });
    get().addToast(`Tutor set to: ${mode}`, 'success');
    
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
      chatHistory: [...state.chatHistory, { sender: 'user', text: message }],
      mascotMood: 'thinking'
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
          customGoal,
          userName: get().userName
        })
      });
      const data = await response.json();
      
      set((state) => ({
        chatHistory: [...state.chatHistory, { sender: 'tutor', text: data.reply }],
        mascotMood: 'happy'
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
        chatHistory: [...state.chatHistory, { sender: 'tutor', text: 'Synapse connection offline. AI Tutor disconnected.' }],
        mascotMood: 'surprised'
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
    
    const activeNodeId = get().activeNodeId;
    const activeNodeLabel = get().studySession.activeNode;
    if (activeNodeId && activeNodeLabel) {
      get().loadNodeDetails(activeNodeId, activeNodeLabel);
    }
  },

  generateRoadmapFromImage: async (imageBase64: string, mimeType: string) => {
    set({ isLoading: true, mascotMood: 'thinking', loaderTitle: 'Scanning Image', loaderDesc: 'Sending file to Gemini multimodal vision parser...' });
    const domain = 'general';
    setThemeVariables(domain);

    try {
      const res = await fetch('/api/generate-roadmap-from-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType })
      });
      const data = await res.json();
      const detectedDomain = data.domain || domain;
      setThemeVariables(detectedDomain);

      const newTopicData: TopicData = {
        topic: data.topic || 'Scanned Subject',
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
        activeTopic: data.topic || 'Scanned Subject',
        activeRoadmap: data,
        topicData: newTopicData,
        studySession: { ...state.studySession, topic: data.topic || 'Scanned Subject' },
        moduleMaps: {}
      }));
      get().saveSession();

      if (data.modules && data.modules.length > 0) {
        const mapsPromises = data.modules.map(async (m: any) => {
          try {
            const mapRes = await fetch('/api/generate-map', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                topic: data.topic || 'Scanned Subject',
                moduleTitle: m.title,
                moduleDescription: m.description
              })
            });
            const mapData = await mapRes.json();
            return { id: m.id, mapData };
          } catch (e) {
            console.error(`Failed to load map for module ${m.title}`, e);
            return { id: m.id, mapData: { nodes: [], edges: [] } };
          }
        });

        const mapsResults = await Promise.all(mapsPromises);
        const newModuleMaps: Record<string, any> = {};
        mapsResults.forEach(r => {
          newModuleMaps[r.id] = r.mapData;
        });

        const firstModule = data.modules[0];
        set((state) => ({
          moduleMaps: newModuleMaps,
          activeModuleId: firstModule.id,
          activeModuleMap: newModuleMaps[firstModule.id],
          topicData: state.topicData ? {
            ...state.topicData,
            nodes: newModuleMaps[firstModule.id].nodes || [],
            edges: newModuleMaps[firstModule.id].edges || []
          } : null
        }));
      }
      set({ mascotMood: 'happy' });
      get().addToast('Image analyzed! Constellation mapped successfully.', 'success');
    } catch (e) {
      set({ mascotMood: 'surprised' });
      get().addToast('Error scanning textbook upload.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  verifyFeynmanExplanation: async (conceptLabel: string, userText: string) => {
    set({ isLoading: true, mascotMood: 'thinking', loaderTitle: 'Analyzing Feynman Gap', loaderDesc: 'Tutor is evaluating your explanation against core principles...' });
    const topic = get().activeTopic;
    try {
      const res = await fetch('/api/verify-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: conceptLabel, userExplanation: userText })
      });
      const data = await res.json();
      set({ activeFeynmanResult: data });
      
      if (data.gapScore >= 80) {
        set({ mascotMood: 'happy' });
        get().awardXP(50);
        get().addToast(`Perfect active recall! Earned +50 XP!`, 'success');
        
        const nodeId = get().activeNodeId;
        if (nodeId) {
          const scores = { ...get().studySession.masteryScores, [nodeId]: data.gapScore };
          const completed = Array.from(new Set([...get().studySession.completedNodes, nodeId]));
          set((state) => ({
            studySession: {
              ...state.studySession,
              masteryScores: scores,
              completedNodes: completed
            }
          }));
          get().saveSession();
        }
      } else {
        set({ mascotMood: 'surprised' });
        get().awardXP(10);
        get().addToast(`Summary evaluated. Study recommendations updated.`, 'info');
      }
    } catch (e) {
      set({ mascotMood: 'surprised' });
      get().addToast('Error evaluating active recall.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },

  loadCognitiveProfile: async () => {
    set({ isLoading: true, loaderTitle: 'Consulting Learning Coach', loaderDesc: 'Gemini is running diagnostics on your telemetry details...' });
    const studySession = get().studySession;
    try {
      const res = await fetch('/api/generate-cognitive-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studySession })
      });
      const data = await res.json();
      set({ activeCognitiveProfile: data });
    } catch (e) {
      get().addToast('Failed to compile cognitive profile.', 'warning');
    } finally {
      set({ isLoading: false });
    }
  },
}));
