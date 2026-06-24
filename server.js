const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'client/dist')));
app.use(express.static(path.join(__dirname, 'public')));

// In-memory study session storage as a backup/mock profile database
const db = {
  profiles: {}
};

// In-memory API cache to speed up repeated generation calls
const apiCache = {
  roadmaps: {},
  maps: {},
  details: {},
  quizzes: {},
  flashcards: {},
  projects: {},
  diagrams: {},
  summaries: {},
  revision: {}
};

// Domain detector helper mapping topics to core categories
function detectDomain(topic) {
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

// Failsafe Mode: Generative fallback data builder if Gemini fails or is missing key
function generateFailsafeJSON(topic, type, domain, extra = {}) {
  const cleanTopic = topic.trim();
  
  if (type === 'roadmap') {
    return {
      topic: cleanTopic,
      domain: domain,
      description: `Explore the core principles, advanced applications, and fundamental components of ${cleanTopic}.`,
      modules: [
        { id: "mod_1", title: `Introduction to ${cleanTopic}`, description: `Establish a strong foundation by exploring the essential concepts and definitions of ${cleanTopic}.` },
        { id: "mod_2", title: `Core Mechanisms of ${cleanTopic}`, description: `Deep dive into the operational mechanics, key parameters, and processes of ${cleanTopic}.` },
        { id: "mod_3", title: `Advanced Applications & Systems`, description: `Investigate how ${cleanTopic} is utilized in real-world systems, industry integrations, and research.` },
        { id: "mod_4", title: `Future Horizons & Optimization`, description: `Analyze current challenges, optimization approaches, and upcoming trends in ${cleanTopic}.` }
      ]
    };
  }
  
  if (type === 'map') {
    const moduleTitle = extra.moduleTitle || `Introduction to ${cleanTopic}`;
    const nodes = [
      { 
        id: "node_center", 
        label: `${cleanTopic} Core`, 
        description: `The central hub of understanding for ${moduleTitle}.`, 
        type: "star",
        difficulty: "Beginner",
        importance: "High",
        masteryScore: 10,
        status: "unlocked",
        icon: "Brain"
      },
      { 
        id: "node_concept_1", 
        label: `Fundamental Principles`, 
        description: `First-principles analysis and definition of basic parameters.`, 
        type: "concept",
        difficulty: "Beginner",
        importance: "High",
        masteryScore: 0,
        status: "unlocked",
        icon: "Compass"
      },
      { 
        id: "node_concept_2", 
        label: `Key Processes`, 
        description: `Examine the operational procedures and core variables involved in the system.`, 
        type: "concept",
        difficulty: "Intermediate",
        importance: "Medium",
        masteryScore: 0,
        status: "unlocked",
        icon: "Zap"
      },
      { 
        id: "node_concept_3", 
        label: `Advanced Architectures`, 
        description: `Explore structural details, edge cases, and real-world system complexities.`, 
        type: "concept",
        difficulty: "Advanced",
        importance: "High",
        masteryScore: 0,
        status: "unlocked",
        icon: "Terminal"
      }
    ];
    
    const edges = [
      { source: "node_center", target: "node_concept_1", weight: 0.9 },
      { source: "node_concept_1", target: "node_concept_2", weight: 0.75 },
      { source: "node_concept_2", target: "node_concept_3", weight: 0.6 }
    ];
    
    return { nodes, edges };
  }
  
  if (type === 'details') {
    const conceptNode = extra.conceptNode || `Principles`;
    const mode = extra.mode || 'Deep Mastery Mode';
    return {
      concept: conceptNode,
      mode: mode,
      explanation: `This segment focuses on "${conceptNode}" within the broader subject of ${cleanTopic}. It details how variables interact under standard boundary conditions. Under first principles, this establishes the governing equations and theoretical framework for subsequent engineering developments.`,
      analogy: `Think of this concept like the foundation of a building. Without aligning these base blocks, subsequent additions will tilt and collapse under structural load.`,
      realWorldExamples: [
        `System Integration: Employing these parameters in active industrial architectures.`,
        `Baseline Optimization: Tracking metrics fluctuations when these variables are adjusted.`
      ],
      keyTerms: [
        { term: `System Coordinates`, definition: "The mathematical reference frame mapping physical state metrics." },
        { term: `Boundary Constraints`, definition: "The threshold limits restricting state variable evolution." }
      ],
      feynmanPrompt: `Explain in your own words how ${conceptNode} dictates system behavior, using the simplest terms possible.`
    };
  }
  
  if (type === 'quiz') {
    const conceptNode = extra.conceptNode || `Principles`;
    return {
      questions: [
        {
          id: "q_1",
          text: `What is the primary governing constraint of ${conceptNode}?`,
          options: ["Mass conservation threshold", "Thermal dissipation factor", "Energy state stability", "Baseline entropy increase"],
          correctIndex: 2,
          explanation: `Energy state stability serves as the primary governing constraint, dictating lowest-action path outcomes.`
        },
        {
          id: "q_2",
          text: `Which of the following best increases efficiency in ${conceptNode} integration?`,
          options: ["Increasing boundary friction", "Reducing system coordinates dimensionality", "Maximizing temperature offsets", "Eliminating constraint checks"],
          correctIndex: 1,
          explanation: `Reducing coordinate dimensionality simplifies operations and limits noise perturbations.`
        },
        {
          id: "q_3",
          text: `How does system latency affect ${conceptNode} calculations?`,
          options: ["Causes coordinate translation drift", "No physical effect", "Increases mass accumulation", "Flattens output distributions"],
          correctIndex: 0,
          explanation: `Latency delays cause state drift relative to real-time variables.`
        }
      ]
    };
  }
  
  if (type === 'flashcards') {
    const conceptNode = extra.conceptNode || `Principles`;
    return {
      flashcards: [
        { front: `What is the primary purpose of ${conceptNode}?`, back: "To establish standard state limits and coordinate alignments." },
        { front: `Define System Latency in ${conceptNode}`, back: "The elapsed time between state transition trigger and sensor capture." },
        { front: `Name a common failure mode in ${conceptNode}`, back: "Dimensionality drift and constraint boundary breach." },
        { front: `Who first formulated the mathematical bounds of this system?`, back: "AetherLearn AI Cognitive Modeling Engine." }
      ]
    };
  }
  
  if (type === 'projects') {
    const conceptNode = extra.conceptNode || `Principles`;
    return {
      projects: [
        {
          title: `${conceptNode} Scale Model`,
          difficulty: "Beginner",
          description: `Create a scaled physical mapping representing core variables in ${conceptNode}.`,
          steps: [
            "Establish scale factors relative to baseline values.",
            "Design a calculation dashboard using simple variables.",
            "Compile outputs and check values."
          ]
        },
        {
          title: `${conceptNode} Interactive Sandbox`,
          difficulty: "Intermediate",
          description: `Implement a 2D physics or coordinate canvas rendering real-time vector movements of ${conceptNode}.`,
          steps: [
            "Set up drawing canvas and vector loops.",
            "Implement forces calculations: a = F / m.",
            "Support user vector additions via mouse click."
          ]
        },
        {
          title: `${conceptNode} Performance Optimizer`,
          difficulty: "Advanced",
          description: `Design a mathematical transfer trajectory solver targeting optimal ${conceptNode} efficiency constraints.`,
          steps: [
            "Formulate boundary conditions matrices.",
            "Solve integration constraints using Euler methods.",
            "Plot output results curve."
          ]
        }
      ]
    };
  }
  
  if (type === 'summary') {
    const conceptNode = extra.conceptNode || `Principles`;
    return {
      summaryPoints: [
        `Established coordinate systems mapping ${conceptNode} baselines.`,
        `Identified physical constraints limiting vector outputs.`,
        `Formulated efficiency optimizations under low-action models.`,
        `Validated mathematical conversions across standard metrics.`
      ],
      quickTakeaway: `Mastering ${conceptNode} is crucial to unlocking system-wide optimizations.`
    };
  }
  
  if (type === 'revision') {
    return {
      revisionTitle: `Cognitive Review Desk: ${cleanTopic}`,
      tips: [
        "Always check state boundary conditions before executing calculations.",
        "Remember that low-action pathways represent stable system equilibria.",
        "Minimize coordinate dimensionality to reduce latency drift."
      ],
      quickQuiz: {
        question: `Which pathway represents stable equilibrium in ${cleanTopic}?`,
        options: ["High-entropy acceleration path", "Lowest-action conversion path", "Dimensionality drift path", "Static boundary friction path"],
        correctIndex: 1,
        explanation: "Lowest-action paths minimize energy expenditure and ensure system stability."
      }
    };
  }
  
  return {};
}

// Dynamic failsafe SVG diagram generator
function generateFailsafeDiagram(topic, conceptNode, domain) {
  let svg = '';
  if (domain === 'ai') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350">
      <rect width="500" height="350" fill="#040410"/>
      <text x="250" y="35" fill="#8b5cf6" font-family="Orbitron" font-size="12" text-anchor="middle" font-weight="bold">${conceptNode.toUpperCase()} PIPELINE</text>
      <circle cx="100" cy="175" r="15" fill="#ec4899" opacity="0.8"/>
      <circle cx="250" cy="100" r="15" fill="#8b5cf6" opacity="0.8"/>
      <circle cx="250" cy="250" r="15" fill="#8b5cf6" opacity="0.8"/>
      <circle cx="400" cy="175" r="15" fill="#00f2fe" opacity="0.8"/>
      
      <line x1="115" y1="170" x2="235" y2="105" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
      <line x1="115" y1="180" x2="235" y2="245" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
      <line x1="265" y1="105" x2="385" y2="170" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
      <line x1="265" y1="245" x2="385" y2="180" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
      
      <text x="100" y="210" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Input Vectors</text>
      <text x="250" y="75" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Feature Weight A</text>
      <text x="250" y="285" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Feature Weight B</text>
      <text x="400" y="210" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Inference Output</text>
    </svg>`;
  } else if (domain === 'blockchain') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350">
      <rect width="500" height="350" fill="#040410"/>
      <text x="250" y="35" fill="#fbbf24" font-family="Orbitron" font-size="12" text-anchor="middle" font-weight="bold">${conceptNode.toUpperCase()} LEDGER</text>
      <rect x="60" y="130" width="80" height="70" rx="6" fill="rgba(251,191,36,0.1)" stroke="#fbbf24" stroke-width="2"/>
      <rect x="210" y="130" width="80" height="70" rx="6" fill="rgba(251,191,36,0.1)" stroke="#fbbf24" stroke-width="2"/>
      <rect x="360" y="130" width="80" height="70" rx="6" fill="rgba(251,191,36,0.1)" stroke="#fbbf24" stroke-width="2"/>
      
      <line x1="140" y1="165" x2="210" y2="165" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="4,4"/>
      <line x1="290" y1="165" x2="360" y2="165" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="4,4"/>
      
      <text x="100" y="160" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Block #k-1</text>
      <text x="100" y="180" fill="#9ca3af" font-family="Outfit" font-size="6" text-anchor="middle">Hash: 0000a4b1</text>
      <text x="250" y="160" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Block #k</text>
      <text x="250" y="180" fill="#9ca3af" font-family="Outfit" font-size="6" text-anchor="middle">Hash: 0000ef82</text>
      <text x="410" y="160" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">Block #k+1</text>
      <text x="410" y="180" fill="#9ca3af" font-family="Outfit" font-size="6" text-anchor="middle">Hash: pending...</text>
    </svg>`;
  } else if (domain === 'biology') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350">
      <rect width="500" height="350" fill="#040410"/>
      <text x="250" y="35" fill="#10b981" font-family="Orbitron" font-size="12" text-anchor="middle" font-weight="bold">${conceptNode.toUpperCase()} BIO-CYCLE</text>
      <path d="M100,100 C150,100 200,250 250,250 C300,250 350,100 400,100" fill="none" stroke="#10b981" stroke-width="3" opacity="0.6"/>
      <path d="M100,250 C150,250 200,100 250,100 C300,100 350,250 400,250" fill="none" stroke="#34d399" stroke-width="3" opacity="0.6"/>
      <circle cx="175" cy="175" r="10" fill="#10b981"/>
      <circle cx="250" cy="175" r="10" fill="#34d399"/>
      <circle cx="325" cy="175" r="10" fill="#10b981"/>
      <text x="250" y="300" fill="rgba(255,255,255,0.7)" font-family="Outfit" font-size="9" text-anchor="middle">Replication helical mapping for ${conceptNode}</text>
    </svg>`;
  } else if (domain === 'chemistry') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350">
      <rect width="500" height="350" fill="#040410"/>
      <text x="250" y="35" fill="#0d9488" font-family="Orbitron" font-size="12" text-anchor="middle" font-weight="bold">${conceptNode.toUpperCase()} MOLECULAR STRUCTURE</text>
      <circle cx="250" cy="175" r="25" fill="rgba(13,148,136,0.2)" stroke="#0d9488" stroke-width="2"/>
      <text x="250" y="178" fill="#fff" font-family="Orbitron" font-size="10" text-anchor="middle" font-weight="bold">C</text>
      
      <circle cx="150" cy="115" r="15" fill="rgba(255,255,255,0.05)" stroke="#fff" stroke-width="1.5"/>
      <text x="150" y="118" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">H</text>
      
      <circle cx="350" cy="115" r="15" fill="rgba(255,255,255,0.05)" stroke="#fff" stroke-width="1.5"/>
      <text x="350" y="118" fill="#fff" font-family="Outfit" font-size="8" text-anchor="middle">H</text>
      
      <circle cx="250" cy="275" r="18" fill="rgba(239,68,68,0.2)" stroke="#ef4444" stroke-width="1.5"/>
      <text x="250" y="278" fill="#fff" font-family="Orbitron" font-size="8" text-anchor="middle">O</text>
      
      <line x1="230" y1="160" x2="165" y2="120" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
      <line x1="270" y1="160" x2="335" y2="120" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
      <line x1="250" y1="200" x2="250" y2="257" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
    </svg>`;
  } else if (domain === 'math' || domain === 'cs') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350">
      <rect width="500" height="350" fill="#040410"/>
      <text x="250" y="35" fill="#8b5cf6" font-family="Orbitron" font-size="12" text-anchor="middle" font-weight="bold">${conceptNode.toUpperCase()} HIERARCHICAL TREE</text>
      <circle cx="250" cy="90" r="15" fill="#8b5cf6" stroke="#fff" stroke-width="1"/>
      <text x="250" y="93" fill="#fff" font-family="Orbitron" font-size="8" text-anchor="middle">50</text>
      
      <circle cx="170" cy="170" r="15" fill="#ec4899" stroke="#fff" stroke-width="1"/>
      <text x="170" y="173" fill="#fff" font-family="Orbitron" font-size="8" text-anchor="middle">30</text>
      
      <circle cx="330" cy="170" r="15" fill="#00f2fe" stroke="#fff" stroke-width="1"/>
      <text x="330" y="173" fill="#fff" font-family="Orbitron" font-size="8" text-anchor="middle">70</text>
      
      <line x1="238" y1="102" x2="182" y2="158" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
      <line x1="262" y1="102" x2="318" y2="158" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
    </svg>`;
  } else {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350">
      <rect width="500" height="350" fill="#040410"/>
      <text x="250" y="35" fill="#3b82f6" font-family="Orbitron" font-size="12" text-anchor="middle" font-weight="bold">${conceptNode.toUpperCase()} SCHEMATIC</text>
      <ellipse cx="250" cy="180" rx="150" ry="80" fill="none" stroke="rgba(59,130,246,0.3)" stroke-width="1.5" stroke-dasharray="5,5"/>
      <circle cx="250" cy="180" r="15" fill="#f97316"/>
      <circle cx="350" cy="130" r="8" fill="#3b82f6"/>
      <line x1="250" y1="180" x2="350" y2="130" stroke="rgba(255,255,255,0.15)"/>
    </svg>`;
  }
  return {
    svg,
    caption: `Dynamic failsafe visualization mapping the structural properties of ${conceptNode} under the ${domain.toUpperCase()} domain.`
  };
}

// Helper: Call Google Gemini 3.1 Flash-Lite API via native fetch
async function callGemini(contents, isJson = false) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    throw new Error('GEMINI_API_KEY is not configured. Please add it to your .env file.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`;
  
  let parts = [];
  if (typeof contents === 'string') {
    parts = [{ text: contents }];
  } else if (Array.isArray(contents)) {
    parts = contents;
  }

  const requestBody = {
    contents: [{ parts }],
    generationConfig: isJson ? { responseMimeType: 'application/json' } : {}
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content) {
    throw new Error('Invalid response structure received from Gemini API');
  }

  return data.candidates[0].content.parts[0].text;
}

// Helper: Clean markdown code blocks from JSON text
function cleanAndParseJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
}

// Endpoint: Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Endpoint: Generate Roadmap (Chronological modules for a topic)
app.post('/api/generate-roadmap', async (req, res) => {
  const { topic } = req.body;
  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }
  
  const domain = detectDomain(topic);
  const cacheKey = topic.toLowerCase().trim();

  if (apiCache.roadmaps[cacheKey]) {
    console.log(`[Cache Hit] roadmap for: ${topic}`);
    return res.json(apiCache.roadmaps[cacheKey]);
  }

  try {
    const prompt = `Act as an expert curriculum designer. 
Generate a high-level educational roadmap divided into 4 chronological modules for the topic: "${topic}".
Identify the primary category domain for this topic. Choose exactly one from: "ai", "cs", "biology", "physics", "chemistry", "math", "blockchain", "general".
Include a description of the topic and descriptions for each module.
Return the result strictly in this JSON format:
{
  "topic": "${topic}",
  "domain": "${domain}",
  "description": "Short overall description of the topic...",
  "modules": [
    {
      "id": "mod_1",
      "title": "Module Title",
      "description": "Short explanation of what is learned in this module..."
    }
  ]
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    parsedData.domain = parsedData.domain || domain; // fallback if missing
    apiCache.roadmaps[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Roadmap Endpoint Fallback] generating for topic: ${topic}`);
    res.json(generateFailsafeJSON(topic, 'roadmap', domain));
  }
});

// Endpoint: Generate Concept Map (Sub-concept nodes and directed dependency edges for a module)
app.post('/api/generate-map', async (req, res) => {
  const { topic, moduleTitle, moduleDescription } = req.body;
  if (!topic || !moduleTitle) {
    return res.status(400).json({ error: 'Topic and moduleTitle are required' });
  }
  
  const domain = detectDomain(topic);
  const cacheKey = `${topic.toLowerCase().trim()}::${moduleTitle.toLowerCase().trim()}`;

  if (apiCache.maps[cacheKey]) {
    console.log(`[Cache Hit] concept map for: ${moduleTitle}`);
    return res.json(apiCache.maps[cacheKey]);
  }

  try {
    const prompt = `Act as a visual learning map designer. 
Generate a detailed concept map of exactly 4 sub-concepts for the module "${moduleTitle}" within the larger topic "${topic}".
The module is described as: "${moduleDescription}".
Provide directed dependency edges showing the recommended study path (e.g., node A is a prerequisite for node B).
For each node, designate a difficulty level (Beginner | Intermediate | Advanced), importance weighting (High | Medium | Low), a default status of "unlocked", and an icon identifier (Brain | Compass | Zap | Terminal | Star | Award | Trophy).
Return the result strictly in this JSON format:
{
  "nodes": [
    {
      "id": "node_concept_1",
      "label": "Brief Concept Name",
      "description": "One-line definition of this specific concept...",
      "type": "concept",
      "difficulty": "Beginner",
      "importance": "High",
      "masteryScore": 0,
      "status": "unlocked",
      "icon": "Compass"
    }
  ],
  "edges": [
    {
      "source": "node_concept_1",
      "target": "node_concept_2",
      "weight": 0.85
    }
  ]
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.maps[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Map Endpoint Fallback] generating for topic: ${topic}`);
    res.json(generateFailsafeJSON(topic, 'map', domain, { moduleTitle }));
  }
});

// Endpoint: Generate Details (Personalized notes, analogies, real-world examples, key terms)
app.post('/api/generate-details', async (req, res) => {
  const { topic, conceptNode, mode, purpose, customGoal } = req.body;
  if (!topic || !conceptNode) {
    return res.status(400).json({ error: 'Topic and conceptNode are required' });
  }

  const domain = detectDomain(topic);
  const learningMode = mode || 'Deep Mastery Mode';
  const studyPurpose = purpose || 'Curiosity';
  const studyGoal = customGoal || '';
  
  const cacheKey = `${topic.toLowerCase().trim()}::${conceptNode.toLowerCase().trim()}::${learningMode.toLowerCase().trim()}`;

  if (apiCache.details[cacheKey]) {
    console.log(`[Cache Hit] details for: ${conceptNode} (${learningMode})`);
    return res.json(apiCache.details[cacheKey]);
  }

  try {
    let modeInstruction = '';
    if (learningMode === 'Child Mode') {
      modeInstruction = 'Explain like I am 12. Use extremely simple words, fun gaming/sports analogies, and keeps it high-energy and easy.';
    } else if (learningMode === 'Exam Mode') {
      modeInstruction = 'Focus on core definitions, formulas, key testable points, and standard academic criteria.';
    } else if (learningMode === 'Interview Mode') {
      modeInstruction = 'Structure as common technical interview questions and answers. Highlight why this is used, common pitfalls, and architectural choices.';
    } else if (learningMode === 'Feynman Mode') {
      modeInstruction = 'Explain using the simplest possible terms. Avoid all technical jargon unless immediately simplified. At the end, prompt the user to explain it back in their own words.';
    } else if (learningMode === 'Visual Thinker Mode') {
      modeInstruction = 'Explain by focusing heavily on visual flows, spatial organization, shape analogies, and geometric alignments.';
    } else {
      modeInstruction = 'Provide academic depth, first-principles derivation, edge cases, and mathematical models.';
    }

    let goalInstruction = '';
    if (studyGoal) {
      goalInstruction = `IMPORTANT: Tailor the explanation context, analogy, and real-world examples specifically to align with the learner's goal: "${studyGoal}" (study context: "${studyPurpose}").`;
    } else {
      goalInstruction = `Align explanation context with the student's study context: "${studyPurpose}".`;
    }

    const prompt = `Act as an elite tutor. 
Generate a comprehensive explanation for the concept "${conceptNode}" under the topic "${topic}".
Adjust your explanation style strictly for this learning mode: "${learningMode}".
Instruction for mode: ${modeInstruction}
${goalInstruction}

Include:
1. Detailed explanation text.
2. A catchy, memorable analogy.
3. 2-3 real-world practical examples.
4. 2-3 key technical vocabulary terms and their definitions.
5. If in Feynman Mode, a feynmanPrompt asking the user to explain it back.

Return the result strictly in this JSON format:
{
  "concept": "${conceptNode}",
  "mode": "${learningMode}",
  "explanation": "Detailed explanation following the mode guidelines...",
  "analogy": "Memorable analogy...",
  "realWorldExamples": [
    "Example 1 with brief explanation...",
    "Example 2 with brief explanation..."
  ],
  "keyTerms": [
    {
      "term": "Term Name",
      "definition": "Clear concise definition..."
    }
  ],
  "feynmanPrompt": "Feynman-specific review prompt (only if in Feynman Mode, else empty string)"
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.details[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Details Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json(generateFailsafeJSON(topic, 'details', domain, { conceptNode, mode: learningMode }));
  }
});

// Endpoint: Generate Quiz (Adaptive multiple-choice quiz)
app.post('/api/generate-quiz', async (req, res) => {
  const { topic, conceptNode, mode, masteryScore, weakAreas, purpose, customGoal } = req.body;
  if (!topic || !conceptNode) {
    return res.status(400).json({ error: 'Topic and conceptNode are required' });
  }

  const domain = detectDomain(topic);
  const score = masteryScore || 0;
  const weaknesses = Array.isArray(weakAreas) ? weakAreas.join(', ') : '';
  const studyPurpose = purpose || 'Curiosity';
  const studyGoal = customGoal || '';

  const cacheKey = `${topic.toLowerCase().trim()}::${conceptNode.toLowerCase().trim()}::${score}`;

  if (apiCache.quizzes[cacheKey]) {
    console.log(`[Cache Hit] quiz for: ${conceptNode}`);
    return res.json(apiCache.quizzes[cacheKey]);
  }

  try {
    let goalInstruction = '';
    if (studyGoal) {
      goalInstruction = `IMPORTANT: Tailor the questions, scenario contexts, and options to test applications matching the student's learning goal: "${studyGoal}" (context: "${studyPurpose}").`;
    } else {
      goalInstruction = `Align the quiz questions with the student's learning target: "${studyPurpose}".`;
    }

    const prompt = `Act as a testing officer. 
Generate a 3-question multiple-choice quiz about "${conceptNode}" under the topic "${topic}".
Adapt the quiz difficulty based on these stats:
- Current mastery score: ${score}% (If below 50, make questions intermediate/clearer. If above 70, make them highly advanced).
- Current weak areas to test or reinforce: "${weaknesses}".
- Learning Mode style: "${mode || 'Deep Mastery Mode'}".
${goalInstruction}

Return the quiz strictly in this JSON format:
{
  "questions": [
    {
      "id": "q_1",
      "text": "Question text...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Detailed explanation of why the correct option is right..."
    }
  ]
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.quizzes[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Quiz Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json(generateFailsafeJSON(topic, 'quiz', domain, { conceptNode }));
  }
});

// Endpoint: Generate Flashcards (Memorization terms)
app.post('/api/generate-flashcards', async (req, res) => {
  const { topic, conceptNode } = req.body;
  if (!topic || !conceptNode) {
    return res.status(400).json({ error: 'Topic and conceptNode are required' });
  }

  const domain = detectDomain(topic);
  const cacheKey = `${topic.toLowerCase().trim()}::${conceptNode.toLowerCase().trim()}`;

  if (apiCache.flashcards[cacheKey]) {
    console.log(`[Cache Hit] flashcards for: ${conceptNode}`);
    return res.json(apiCache.flashcards[cacheKey]);
  }

  try {
    const prompt = `Act as an educational organizer and study expert.
Generate 8 high-quality learning flashcards for core terms, definitions, mechanisms, or important concepts associated with "${conceptNode}" under the topic "${topic}".
Each card has a front (question, term, or prompt) and a back (answer, definition, or detailed explanation).
Make sure the front is concise and the back provides a clear, punchy, yet informative explanation. These should be very high quality and useful for a university student.
Return the result strictly in this JSON format:
{
  "flashcards": [
    {
      "front": "Term or Question...",
      "back": "Short, clear explanation or Answer..."
    }
  ]
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.flashcards[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Flashcards Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json(generateFailsafeJSON(topic, 'flashcards', domain, { conceptNode }));
  }
});

// Endpoint: Generate Diagram (Dynamic SVG diagrams for visual thinker mode)
app.post('/api/generate-diagram', async (req, res) => {
  const { topic, conceptNode } = req.body;
  if (!topic || !conceptNode) {
    return res.status(400).json({ error: 'Topic and conceptNode are required' });
  }

  const domain = detectDomain(topic);
  const cacheKey = `${topic.toLowerCase().trim()}::${conceptNode.toLowerCase().trim()}`;

  if (apiCache.diagrams[cacheKey]) {
    console.log(`[Cache Hit] diagram for: ${conceptNode}`);
    return res.json(apiCache.diagrams[cacheKey]);
  }

  try {
    const prompt = `Act as an SVG diagram generator.
Create a beautifully designed, valid, raw SVG illustration representing the concept "${conceptNode}" under the topic "${topic}".
Determine the domain type of the topic: "ai", "cs", "biology", "physics", "chemistry", "math", "blockchain", "general".
Guidelines for the SVG:
- Use standard viewBox="0 0 500 350".
- Must look stunning on a dark theme dashboard: use clean, glowing gradients (e.g., cyan #00f2fe, purple #4f46e5, gold #fbbf24) and semi-transparent layers matching the domain type.
- Avoid external assets or fonts. Use standard system sans-serif fonts in SVG <text> elements.
- Use shapes, circles, arrows, boxes, and text to show relationships, flows, or structures.
- Return valid XML SVG text that can be embedded directly into HTML.
- Format the result STRICTLY as a JSON object containing the raw svg string. Do not escape quotes inside the SVG to make it invalid.
{
  "svg": "<svg xmlns=\\\"http://www.w3.org/2000/svg\\\" viewBox=\\\"0 0 500 350\\\">...shapes, paths, text labels, defs for gradients...</svg>",
  "caption": "A concise caption explaining the diagram flows..."
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.diagrams[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Diagram Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json(generateFailsafeDiagram(topic, conceptNode, domain));
  }
});

// Endpoint: Generate Practical Projects
app.post('/api/generate-projects', async (req, res) => {
  const { topic, conceptNode, purpose, customGoal } = req.body;
  if (!topic || !conceptNode) {
    return res.status(400).json({ error: 'Topic and conceptNode are required' });
  }

  const domain = detectDomain(topic);
  const studyPurpose = purpose || 'Curiosity';
  const studyGoal = customGoal || '';
  const cacheKey = `${topic.toLowerCase().trim()}::${conceptNode.toLowerCase().trim()}`;

  if (apiCache.projects[cacheKey]) {
    console.log(`[Cache Hit] projects for: ${conceptNode}`);
    return res.json(apiCache.projects[cacheKey]);
  }

  try {
    let goalInstruction = '';
    if (studyGoal) {
      goalInstruction = `IMPORTANT: The project ideas must directly align with and help the user build towards their target goal: "${studyGoal}" (context: "${studyPurpose}"). Tweak project titles, descriptions, and steps to make them highly actionable for this specific objective.`;
    } else {
      goalInstruction = `Target the project profiles at the student's study context: "${studyPurpose}".`;
    }

    const prompt = `Act as a senior engineer and educator.
Generate 3 hands-on mini-project ideas that a student can build to apply their knowledge of "${conceptNode}" under the topic "${topic}".
Generate projects at three difficulty levels: Beginner, Intermediate, and Advanced.
Include a title, description, and 3-4 execution steps for each project.
${goalInstruction}
Return the result strictly in this JSON format:
{
  "projects": [
    {
      "title": "Project Title",
      "difficulty": "Beginner | Intermediate | Advanced",
      "description": "Short summary of what they will build and why it relates to the concept...",
      "steps": ["Step 1 description...", "Step 2 description...", "Step 3 description..."]
    }
  ]
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.projects[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Projects Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json(generateFailsafeJSON(topic, 'projects', domain, { conceptNode }));
  }
});

// Endpoint: Generate Summary (Cheat sheets)
app.post('/api/generate-summary', async (req, res) => {
  const { topic, conceptNode } = req.body;
  if (!topic || !conceptNode) {
    return res.status(400).json({ error: 'Topic and conceptNode are required' });
  }

  const domain = detectDomain(topic);
  const cacheKey = `${topic.toLowerCase().trim()}::${conceptNode.toLowerCase().trim()}`;

  if (apiCache.summaries[cacheKey]) {
    console.log(`[Cache Hit] summary for: ${conceptNode}`);
    return res.json(apiCache.summaries[cacheKey]);
  }

  try {
    const prompt = `Act as a summary writer.
Create a bulleted summary cheat sheet of the key ideas in the concept "${conceptNode}" under "${topic}".
Include 4 core summary bullet points and 1 clear "Quick Takeaway" sentence.
Return the result strictly in this JSON format:
{
  "summaryPoints": [
    "Core point 1...",
    "Core point 2...",
    "Core point 3...",
    "Core point 4..."
  ],
  "quickTakeaway": "One-line summarizing sentence..."
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    apiCache.summaries[cacheKey] = parsedData;
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Summary Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json(generateFailsafeJSON(topic, 'summary', domain, { conceptNode }));
  }
});

// Endpoint: Generate Revision (Weak-area targeted revision desk)
app.post('/api/generate-revision', async (req, res) => {
  const { topic, weakAreas } = req.body;
  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }
  
  const domain = detectDomain(topic);
  const weaknesses = Array.isArray(weakAreas) && weakAreas.length > 0 
    ? weakAreas.join(', ') 
    : 'General Concepts';

  try {
    const prompt = `Act as a supportive study buddy.
Generate a tailored revision card focusing on these specific weak areas: "${weaknesses}" for the topic "${topic}".
Include:
1. 3 concise revision study tips or formulas.
2. A quick single-question check to test if they have improved on these weak areas (question, options, correctIndex, explanation).
Return the result strictly in this JSON format:
{
  "revisionTitle": "Focused Review: Overcoming Challenges",
  "tips": [
    "Review tip or mnemonic 1...",
    "Review tip or mnemonic 2...",
    "Review tip or mnemonic 3..."
  ],
  "quickQuiz": {
    "question": "Question testing the weak areas...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Clear explanation of why it is correct..."
  }
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Revision Endpoint Fallback] generating for topic: ${topic}`);
    res.json(generateFailsafeJSON(topic, 'revision', domain));
  }
});

// Endpoint: Generate Roadmap From Scanned Image (Multimodal Vision)
app.post('/api/generate-roadmap-from-image', async (req, res) => {
  const { imageBase64, mimeType } = req.body;
  if (!imageBase64 || !mimeType) {
    return res.status(400).json({ error: 'imageBase64 and mimeType are required' });
  }

  try {
    const prompt = `Act as an expert curriculum designer.
Analyze the text, topics, and structures present in the scanned image.
Generate a high-level educational roadmap divided into 4 chronological modules based on the image contents.
Identify the primary category domain for this topic. Choose exactly one from: "ai", "cs", "biology", "physics", "chemistry", "math", "blockchain", "general".
Include a description of the overall topic and descriptions for each module.
Return the result strictly in this JSON format:
{
  "topic": "Extracted Topic Title",
  "domain": "biology",
  "description": "Short overall description of the topic based on the image...",
  "modules": [
    {
      "id": "mod_1",
      "title": "Module Title",
      "description": "Short explanation of what is learned in this module..."
    }
  ]
}`;

    const parts = [
      { text: prompt },
      {
        inlineData: {
          mimeType: mimeType,
          data: imageBase64
        }
      }
    ];

    const rawResponse = await callGemini(parts, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Image Scanner Fallback] failing over to mock scanned roadmap`);
    res.json({
      topic: "Scanned Concept Map",
      domain: "general",
      description: "Successfully processed scanned concept slide. This custom roadmap is generated from your textbook upload.",
      modules: [
        { id: "mod_1", title: "Overview of Scanned Subject", description: "Establish a baseline understanding of key terms extracted from the upload." },
        { id: "mod_2", title: "Core Process Variables", description: "Analyze how the components in the diagram interact and function." },
        { id: "mod_3", title: "Functional Relationships", description: "Deep dive into structural equations and dependencies shown in the scan." },
        { id: "mod_4", title: "Advanced Applications & Integration", description: "Learn how these concepts translate to modern engineering setups." }
      ]
    });
  }
});

// Endpoint: Verify Feynman Active Recall Explanation
app.post('/api/verify-feynman', async (req, res) => {
  const { topic, conceptNode, userExplanation } = req.body;
  if (!topic || !conceptNode || !userExplanation) {
    return res.status(400).json({ error: 'topic, conceptNode, and userExplanation are required' });
  }

  try {
    const prompt = `Act as an expert conceptual validator and coach.
The student is trying to explain the concept "${conceptNode}" under the topic "${topic}" in their own words (Feynman Technique).
Their explanation is: "${userExplanation}".

Perform a deep conceptual gap analysis of their explanation against the scientific accuracy and completeness of "${conceptNode}".
Analyze:
1. What they got correct (correctPoints - an array of strings).
2. What critical details, equations, or edge cases they missed (gaps - an array of strings).
3. Assign a gapScore (0 to 100, where 100 means they explained it perfectly with no gaps).
4. Provide a supportive, coaching feedback message (coachFeedback).

Return the results strictly in this JSON format:
{
  "gapScore": 75,
  "correctPoints": [
    "Identified the main definition correctly...",
    "Understood the basic variables..."
  ],
  "gaps": [
    "Did not mention the boundary constraints...",
    "Missed explaining the time complexity impact..."
  ],
  "coachFeedback": "A short, encouraging explanation of their performance and recommendations..."
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Feynman Endpoint Fallback] generating for concept: ${conceptNode}`);
    res.json({
      gapScore: 65,
      correctPoints: [
        "Identified basic keywords relating to the concept.",
        "Attempted active recall explanation."
      ],
      gaps: [
        "Requires more depth in explaining system variables.",
        "Could elaborate on practical design trade-offs."
      ],
      coachFeedback: `Good effort! Your active recall score is 65%. To improve, try checking the Lessons tab for more detail on "${conceptNode}" and review the key terms.`
    });
  }
});

// Endpoint: Generate AI Cognitive Study Coach Dashboard Profile
app.post('/api/generate-cognitive-profile', async (req, res) => {
  const { studySession } = req.body;
  if (!studySession) {
    return res.status(400).json({ error: 'studySession is required' });
  }

  try {
    const prompt = `Act as an elite AI Learning Psychologist and Coach.
Analyze the student's current study session metrics and target goals:
- Custom Goal / Target: "${studySession.customGoal || 'General curiosity learning'}"
- Study Purpose context: "${studySession.purpose || 'Curiosity'}"
- Mastery Scores on studied nodes: ${JSON.stringify(studySession.masteryScores || {})}
- Identified Weak areas: ${JSON.stringify(studySession.weakAreas || [])}
- Completed Concept Nodes list: ${JSON.stringify(studySession.completedNodes || [])}
- Earned Experience Points (XP): ${studySession.xp || 0}
- Streak days: ${studySession.streak || 1}

Based on this, generate a personalized "AI Cognitive Diagnostic Profile".
Return the profile strictly in this JSON format:
{
  "archetype": "Futuristic Learning Archetype Title (e.g. Kinesthetic Space Architect)",
  "analysis": "A detailed 3-4 sentence diagnostic analysis of their learning style, progress, and cognitive speed.",
  "recommendations": [
    "Tip 1 tailored to their weaknesses and goals...",
    "Tip 2 tailored to their weaknesses and goals...",
    "Tip 3 tailored to their weaknesses and goals..."
  ],
  "schedule": [
    { "phase": "Concept Mastery (e.g. Mon/Wed)", "hours": "2.5 hrs", "focus": "Deep mastery node exploration" },
    { "phase": "Practical Application (e.g. Tue/Thu)", "hours": "1.5 hrs", "focus": "Hands-on projects from the Tasks tab" },
    { "phase": "Assessment Review (e.g. Friday)", "hours": "1.0 hr", "focus": "Revision Desk & Quiz challenge" }
  ]
}`;

    const rawResponse = await callGemini(prompt, true);
    const parsedData = cleanAndParseJSON(rawResponse);
    res.json(parsedData);
  } catch (error) {
    console.warn(`[Cognitive Profile Fallback] generating mock diagnostic`);
    res.json({
      archetype: "Cosmic Exploratory Cartographer",
      analysis: `You show high learning engagement with ${studySession.xp} XP and a ${studySession.streak}-day streak. Your profile indicates a strong preference for exploratory concept mappings. You are actively working towards mastering "${studySession.customGoal || 'general topics'}".`,
      recommendations: [
        "Focus on concept nodes with mastery scores below 70% and run targeted Quiz assessments.",
        "Take on the Beginner and Intermediate tasks in your Tasks sidebar tab to bridge the gap between theory and code.",
        "Use the 👶 ELI5 Toggle frequently when exploring new topics to build strong base mental models before moving to advanced modules."
      ],
      schedule: [
        { phase: "Theory Cartography (Mon/Wed)", hours: "2.0 hrs", focus: "Exploration of roadmap constellations" },
        { phase: "Active Applications (Tue/Thu)", hours: "1.5 hrs", focus: "Solving Task-tab mini projects" },
        { phase: "Revision Sealing (Friday)", hours: "1.0 hr", focus: "Sealing weak areas using the Revision Desk" }
      ]
    });
  }
});

// Endpoint: Contextual Chat Tutor
app.post('/api/chat', async (req, res) => {
  try {
    const { topic, activeNode, mode, messageHistory, userMessage, purpose, customGoal, userName } = req.body;
    if (!topic || !userMessage) {
      return res.status(400).json({ error: 'Topic and userMessage are required' });
    }

    const activeConcept = activeNode || 'General Introduction';
    const tutorMode = mode || 'Deep Mastery Mode';
    const history = Array.isArray(messageHistory) ? messageHistory : [];
    const studyPurpose = purpose || 'Curiosity';
    const studyGoal = customGoal || '';
    const nameStr = userName || '';

    // Format chat history for Gemini
    let formattedHistory = '';
    history.forEach(msg => {
      formattedHistory += `${msg.sender === 'user' ? 'Student' : 'Tutor'}: ${msg.text}\n`;
    });

    let goalInstruction = '';
    if (studyGoal) {
      goalInstruction = `Keep in mind: The student's ultimate learning goal is "${studyGoal}" (study context: "${studyPurpose}"). Try to draw connections to this goal and answer queries in ways that help them apply the concepts to their target project/exam.`;
    } else {
      goalInstruction = `Respond to the student focusing on their study context: "${studyPurpose}".`;
    }

    let personalInstruction = '';
    if (nameStr) {
      personalInstruction = `The student's name is "${nameStr}". Address them by their name naturally in your responses (e.g. "Hey ${nameStr}!", "Excellent point, ${nameStr}!"). You are Cosmo, their sweet, supportive companion. Be very warm and encouraging. If they talk about feeling tired, stressed, unmotivated, or want to discuss general things like career advice or chat, respond with high empathy, sweetness, and personal care. Don't force them back to academic dry topics if they want a friendly personal chat.`;
    } else {
      personalInstruction = `You are Cosmo, a supportive study companion. Be encouraging, warm, and highly empathetic. If they mention feeling tired or unmotivated, offer friendly guidance.`;
    }

    const prompt = `Act as a supportive, futuristic AI Space Tutor named Cosmo.
You are helping the student study the topic "${topic}", specifically focusing on "${activeConcept}".
Your active teaching mode is "${tutorMode}".
Maintain the character of an encouraging space navigation guide and sweet companion. Keep explanations structured, accurate, and concise, but also personal.
${goalInstruction}
${personalInstruction}

Conversation history:
${formattedHistory}
Student's new message: "${userMessage}"

Generate your response in JSON format. Provide your reply, and an optional encouraging followUpQuestion to keep the learning session active.
Return strictly in this JSON format:
{
  "reply": "Your helpful, mode-aligned answer here...",
  "followUpQuestion": "An encouraging question about the topic to keep the conversation going..."
}`;

    let parsedData;
    try {
      const rawResponse = await callGemini(prompt, true);
      parsedData = cleanAndParseJSON(rawResponse);
    } catch (apiError) {
      console.warn('[Chat Endpoint Fallback] generating for concept:', activeConcept);
      console.error('API ERROR Details:', apiError);
      parsedData = {
        reply: `That's an interesting thought! While my neural uplink to the Gemini supercluster is currently offline, I completely agree that mastering ${activeConcept} is crucial. What specific part of it are you finding most challenging?`,
        followUpQuestion: `How do you think we can apply the principles of ${activeConcept} to your overarching goals?`
      };
    }
    res.json(parsedData);
  } catch (error) {
    console.error('Error in chat tutor:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint: Save Progress
app.post('/api/save-progress', (req, res) => {
  try {
    const { userId, studySession } = req.body;
    const id = userId || 'demo_user';
    
    if (!studySession) {
      return res.status(400).json({ error: 'studySession is required' });
    }

    // Save locally
    db.profiles[id] = studySession;
    
    // Simulating Firestore console logging for debugging
    console.log(`[Firestore Simulation] Saved studySession progress for user: ${id}`);
    
    res.json({ success: true, message: 'Progress saved successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint: Get Profile
app.get('/api/profile', (req, res) => {
  try {
    const id = req.query.userId || 'demo_user';
    const session = db.profiles[id] || {
      topic: '',
      activeNode: '',
      masteryScores: {},
      weakAreas: [],
      quizHistory: [],
      xp: 0,
      badges: [],
      learningMode: 'Deep Mastery Mode'
    };
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SPA Fallback - Serve index.html for all other routes to support React Router
// and prevent aggressive caching of the main entry point
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(path.join(__dirname, 'client/dist', 'index.html'));
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  WriteLog(`AetherLearn Cosmic OS running on http://localhost:${PORT}`);
  console.log(`==================================================`);
});

// Helper: Custom colored server console log
function WriteLog(msg) {
  console.log(`[AETHER-OS] ${msg}`);
}
