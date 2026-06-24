/**
 * AetherLearn - Cosmic AI Learning OS
 * Core Client Orchestrator, Gravity Orbit Math & Physics Simulator
 */

// ==================== STATE MANAGEMENT ====================
let state = {
  activeTopic: '',
  activeRoadmap: null,
  activeModuleId: '',
  activeModuleMap: null,
  activeNodeId: '',
  activeNodeDetails: null,
  learningMode: 'Deep Mastery Mode',
  nodePositions: {},
  collapsedNodes: {},
  activeProjectTab: 'Beginner',
  
  // Adaptive Study Session State
  studySession: {
    topic: '',
    activeNode: '',
    masteryScores: {},   // node_id -> score
    weakAreas: [],        // difficult concepts
    quizHistory: [],      // records of quiz attempts
    completedNodes: [],   // mastered nodes list
    xp: 1250,             // Mock default matching screenshot
    badges: ['streak'],
    streak: 7,            // Mock default matching screenshot
    lastStudyDate: ''
  },
  
  // UI States
  isTtsSpeaking: false,
  isListening: false
};

// Pre-loaded offline fallback data for Kepler's Laws of Planetary Motion (7 concepts + 1 central star)
const FALLBACK_DATA = {
  "Orbital Mechanics": {
    roadmap: {
      topic: "Orbital Mechanics",
      description: "The physics of celestial bodies moving under the influence of gravity, governing satellites, planets, and space missions.",
      modules: [
        { id: "mod_1", title: "Kepler's Laws of Planetary Motion", description: "Learn how Johannes Kepler derived the elliptical shapes, sweep velocities, and time ratios of orbits." },
        { id: "mod_2", title: "Newton's Universal Gravitation", description: "Deep dive into the force equation that governs how mass attracts mass across empty space." },
        { id: "mod_3", title: "Escape Velocity & Trajectories", description: "Calculate how fast a rocket must launch to escape a planet's gravitational well." },
        { id: "mod_4", title: "Orbital Maneuvers & Transfers", description: "Discover how spacecraft modify their speed and vector to shift orbits, using Hohmann transfers." }
      ]
    },
    maps: {
      "mod_1": {
        nodes: [
          { id: "node_center", label: "Kepler's Laws", description: "The governing principles of planetary orbital dynamics.", type: "star" },
          { id: "node_1_1", label: "Elliptical Orbits", description: "Planets move in ellipses with the Sun at one focus (Kepler's First Law).", type: "concept" },
          { id: "node_1_2", label: "Equal Areas", description: "A planet sweeps out equal orbital areas in equal intervals of time (Kepler's Second Law).", type: "concept" },
          { id: "node_1_3", label: "Harmonic Periods", description: "Orbital period squared is proportional to the semi-major axis cubed (Kepler's Third Law).", type: "concept" },
          { id: "node_1_4", label: "Sun Focus", description: "The central massive body sits at one focus of the orbit.", type: "concept" },
          { id: "node_1_5", label: "Velocity Changes", description: "Planets speed up at perihelion and slow down at aphelion.", type: "concept" },
          { id: "node_1_6", label: "Orbit Shape", description: "The eccentricity parameter dictates circular vs elliptical trails.", type: "concept" },
          { id: "node_1_7", label: "Central Force", description: "The gravitational pull directing planets inward towards the star.", type: "concept" }
        ],
        edges: [
          { source: "node_center", target: "node_1_1" },
          { source: "node_center", target: "node_1_2" },
          { source: "node_1_2", target: "node_1_3" },
          { source: "node_1_1", target: "node_1_4" },
          { source: "node_1_2", target: "node_1_5" },
          { source: "node_1_1", target: "node_1_6" },
          { source: "node_center", target: "node_1_7" }
        ]
      }
    },
    details: {
      "node_1_1": {
        concept: "Elliptical Orbits",
        mode: "Deep Mastery Mode",
        explanation: "Kepler's First Law broke the ancient belief that orbits must be perfect circles. An ellipse is a stretched circle with two foci. The central massive star (the Sun) sits at one focus while the orbiting planet moves closer and further away. The degree of stretching is called eccentricity (e). A circle has e = 0, while a highly elongated comet orbit might have e close to 1.",
        analogy: "Think of an ellipse like a stretched rubber band wrapped around two pins. The central star is one of the pins. The orbiting object is a bead sliding along the band; it gets pulled close at perihelion and shoots off far away at aphelion.",
        realWorldExamples: [
          "Earth's Orbit: Earth moves in a nearly circular ellipse with an eccentricity of 0.0167.",
          "Halley's Comet: Moves in a highly stretched elliptical orbit with an eccentricity of 0.967, flying past the Sun once every 75 years."
        ],
        keyTerms: [
          { term: "Eccentricity (e)", definition: "A measure of how much an orbit deviates from a perfect circle, ranging from 0 (circle) to 1 (parabola)." },
          { term: "Perihelion & Aphelion", definition: "Perihelion is the closest point to the central star; Aphelion is the furthest point." }
        ],
        feynmanPrompt: "In your own words, why does a planet speed up when it is close to a star, and what shape does its orbit map out?"
      },
      "node_1_2": {
        concept: "Equal Areas",
        explanation: "Kepler's Second Law states that a line segment joining a planet and the Sun sweeps out equal areas during equal intervals of time. This means the planet does not travel at a constant speed: it moves faster when it is close to the Sun (perihelion) and slower when it is far away (aphelion). This conservation of orbital area is directly linked to the conservation of angular momentum.",
        analogy: "Imagine a tetherball wrapped around a pole. As the rope gets shorter and the ball gets closer to the pole, it spins faster. As the rope gets longer, the spin slows down.",
        realWorldExamples: [
          "Mercury's Swift Speed: Mercury orbits at 59 km/s when closest to the Sun, but drops to 398 km/s when furthest.",
          "Satellite Drag: Satellites in elliptical orbits accelerate rapidly as they whip around their planet's low point."
        ],
        keyTerms: [
          { term: "Angular Momentum", definition: "A rotational physical quantity that remains constant in a central force field, dictating orbit velocity." },
          { term: "Area Swept", definition: "The wedge-shaped area calculated between the star and the planet's path over a fixed duration." }
        ]
      }
    },
    quiz: {
      "node_1_1": {
        questions: [
          {
            id: "q_1",
            text: "Where is the central star located in an elliptical orbit?",
            options: ["At the exact geometric center", "At one of the two foci", "Directly on the orbit path", "It floats outside the system"],
            correctIndex: 1,
            explanation: "Kepler's First Law states that planets orbit in ellipses with the central star sitting at one of the two foci."
          },
          {
            id: "q_2",
            text: "What eccentricity value (e) represents a perfect circular orbit?",
            options: ["e = 1", "e = 0.5", "e = 0", "e = -1"],
            correctIndex: 2,
            explanation: "An eccentricity of 0 is a perfect circle. As e increases towards 1, the orbit gets more stretched."
          }
        ]
      }
    },
    flashcards: {
      "node_1_1": {
        flashcards: [
          { front: "Define Eccentricity", back: "The measurement of how 'stretched' an orbit is compared to a circle." },
          { front: "What is Aphelion?", back: "The furthest point in an orbit from the central body." },
          { front: "What is Perihelion?", back: "The closest point in an orbit to the central body." },
          { front: "Who formulated the Laws of Planetary Motion?", back: "Johannes Kepler, in the early 17th century." }
        ]
      }
    }
  }
};

// ==================== DOM ELEMENTS ====================
const DOM = {
  topicInput: document.getElementById('topic-input'),
  generateBtn: document.getElementById('generate-btn'),
  moduleList: document.getElementById('module-list'),
  activeModuleTitle: document.getElementById('active-module-title'),
  completionStatus: document.getElementById('completion-status'),
  graphContainer: document.getElementById('graph-container'),
  svgCanvas: document.getElementById('svg-canvas'),
  welcomeMessage: document.getElementById('welcome-message'),
  conceptDrawer: document.getElementById('concept-drawer'),
  drawerCloseBtn: document.getElementById('drawer-close-btn'),
  drawerScroll: document.getElementById('drawer-scroll-container'),
  conceptTitle: document.getElementById('concept-title'),
  masteryPercent: document.getElementById('mastery-percent'),
  masteryBar: document.getElementById('mastery-bar'),
  explanationContent: document.getElementById('explanation-content'),
  analogyContent: document.getElementById('analogy-content'),
  examplesContent: document.getElementById('examples-content'),
  glossaryContent: document.getElementById('glossary-content'),
  
  // Header controls & stats
  hudStreak: document.getElementById('hud-streak'),
  hudXp: document.getElementById('hud-xp'),
  hudXpBar: document.getElementById('hud-xp-bar'),
  hudRank: document.getElementById('hud-rank'),
  badgeBtn: document.getElementById('badge-btn'),
  badgeModal: document.getElementById('badge-modal'),
  badgeCloseBtn: document.getElementById('badge-close-btn'),
  badgeGrid: document.getElementById('badge-grid'),
  revisionBtn: document.getElementById('revision-btn'),
  revisionModal: document.getElementById('revision-modal'),
  revisionCloseBtn: document.getElementById('revision-close-btn'),
  revisionWeakTags: document.getElementById('revision-weak-tags'),
  revisionTips: document.getElementById('revision-tips'),
  revisionQuizBox: document.getElementById('revision-quiz-box'),
  revisionQuizEmpty: document.getElementById('revision-quiz-empty'),

  // Quizzes & Flashcards
  quizModal: document.getElementById('quiz-modal'),
  quizQuestionCounter: document.getElementById('quiz-question-counter'),
  quizProgressBar: document.getElementById('quiz-progress-bar'),
  quizQuestionText: document.getElementById('quiz-question-text'),
  quizOptionsContainer: document.getElementById('quiz-options-container'),
  quizExplanationBox: document.getElementById('quiz-explanation-box'),
  quizExplanationText: document.getElementById('quiz-explanation-text'),
  quizNextBtn: document.getElementById('quiz-next-btn'),
  quizCloseBtn: document.getElementById('quiz-close-btn'),
  startQuizBtn: document.getElementById('start-quiz-btn'),
  
  flashcardsModal: document.getElementById('flashcards-modal'),
  cardCounter: document.getElementById('card-counter'),
  studyCardElement: document.getElementById('study-card-element'),
  cardFrontText: document.getElementById('card-front-text'),
  cardBackText: document.getElementById('card-back-text'),
  cardPrevBtn: document.getElementById('card-prev-btn'),
  cardNextBtn: document.getElementById('card-next-btn'),
  cardCloseBtn: document.getElementById('card-close-btn'),
  studyFlashcardsBtn: document.getElementById('study-flashcards-btn'),

  // Voice/Speech
  ttsBtn: document.getElementById('tts-btn'),
  
  // Inline Docked Chat elements
  chatMessagesContainer: document.getElementById('chat-messages-container'),
  chatInput: document.getElementById('chat-input'),
  chatSpeechMic: document.getElementById('chat-speech-mic'),
  chatChipsContainer: document.getElementById('chat-chips-container'),

  // Loader
  loadingOverlay: document.getElementById('loading-overlay'),
  loaderTitle: document.getElementById('loader-title'),
  loaderDesc: document.getElementById('loader-desc')
};


// ==================== BACKGROUND CANVAS COSMOS ENGINE ====================
const CosmosBackground = {
  canvas: null,
  ctx: null,
  stars: [],
  nebulae: [],
  shootingStars: [],
  mouseX: 0,
  mouseY: 0,
  targetMouseX: 0,
  targetMouseY: 0,

  init() {
    this.canvas = document.getElementById('cosmos-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = (e.clientX - window.innerWidth / 2) * 0.04;
      this.targetMouseY = (e.clientY - window.innerHeight / 2) * 0.04;
    });

    // Populate star coordinates
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 1.5 + 0.3,
        speedX: (Math.random() - 0.5) * 0.03,
        speedY: (Math.random() - 0.5) * 0.03,
        opacity: Math.random()
      });
    }

    // Gradient nebula clouds
    this.nebulae = [
      { x: window.innerWidth * 0.15, y: window.innerHeight * 0.25, r: 240, color: 'rgba(79, 70, 229, 0.14)', dx: 0.06, dy: 0.04 },
      { x: window.innerWidth * 0.8, y: window.innerHeight * 0.7, r: 280, color: 'rgba(0, 242, 254, 0.11)', dx: -0.05, dy: 0.03 },
      { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45, r: 180, color: 'rgba(236, 72, 153, 0.07)', dx: 0.03, dy: -0.04 }
    ];

    this.loop();
  },

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  loop() {
    // Lerp mouse parallax offsets
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    this.ctx.fillStyle = '#020208';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Aurora Nebulae
    this.nebulae.forEach(neb => {
      neb.x += neb.dx;
      neb.y += neb.dy;
      if (neb.x < 0 || neb.x > this.canvas.width) neb.dx *= -1;
      if (neb.y < 0 || neb.y > this.canvas.height) neb.dy *= -1;

      const grad = this.ctx.createRadialGradient(
        neb.x + this.mouseX * 0.6, neb.y + this.mouseY * 0.6, 0,
        neb.x + this.mouseX * 0.6, neb.y + this.mouseY * 0.6, neb.r
      );
      grad.addColorStop(0, neb.color);
      grad.addColorStop(1, 'rgba(2, 2, 8, 0)');
      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(neb.x + this.mouseX * 0.6, neb.y + this.mouseY * 0.6, neb.r, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Draw Twinkling Stars
    this.stars.forEach(star => {
      star.x += star.speedX;
      star.y += star.speedY;

      if (star.x < 0) star.x = this.canvas.width;
      if (star.x > this.canvas.width) star.x = 0;
      if (star.y < 0) star.y = this.canvas.height;
      if (star.y > this.canvas.height) star.y = 0;

      star.opacity += (Math.random() - 0.5) * 0.015;
      if (star.opacity < 0.15) star.opacity = 0.15;
      if (star.opacity > 0.9) star.opacity = 0.9;

      this.ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
      this.ctx.beginPath();
      this.ctx.arc(star.x + this.mouseX, star.y + this.mouseY, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Random Shooting Stars
    if (Math.random() < 0.003 && this.shootingStars.length < 2) {
      this.shootingStars.push({
        x: Math.random() * this.canvas.width * 0.8,
        y: Math.random() * this.canvas.height * 0.5,
        length: Math.random() * 60 + 30,
        speed: Math.random() * 7 + 4,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.08,
        life: 1.0,
        decay: Math.random() * 0.02 + 0.015
      });
    }

    // Draw Shooting Stars
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.life -= ss.decay;

      if (ss.life <= 0) {
        this.shootingStars.splice(i, 1);
        continue;
      }

      this.ctx.strokeStyle = `rgba(0, 242, 254, ${ss.life})`;
      this.ctx.lineWidth = 1.2;
      this.ctx.beginPath();
      this.ctx.moveTo(ss.x, ss.y);
      this.ctx.lineTo(ss.x - Math.cos(ss.angle) * ss.length * ss.life, ss.y - Math.sin(ss.angle) * ss.length * ss.life);
      this.ctx.stroke();
    }

    requestAnimationFrame(() => this.loop());
  }
};


// ==================== GRAPH VIEWPORT CAMERA ENGINE ====================
const CameraEngine = {
  viewport: null,
  camera: null,
  scale: 1,
  x: 0,
  y: 0,
  targetScale: 1,
  targetX: 0,
  targetY: 0,
  isDragging: false,
  startX: 0,
  startY: 0,

  init() {
    this.viewport = document.getElementById('map-viewport');
    this.camera = document.getElementById('graph-camera');
    if (!this.viewport || !this.camera) return;

    // Viewport drag pan listeners
    this.viewport.addEventListener('mousedown', (e) => {
      if (e.target.closest('.concept-node') || e.target.closest('.map-controls') || e.target.closest('.mascot-panel')) return;
      this.isDragging = true;
      this.startX = e.clientX - this.x;
      this.startY = e.clientY - this.y;
      this.viewport.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.x = e.clientX - this.startX;
      this.y = e.clientY - this.startY;
      this.targetX = this.x;
      this.targetY = this.y;
      this.applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        this.viewport.style.cursor = 'default';
      }
    });

    // Scroll wheel zoom mapping
    this.viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomFactor = 1.08;
      const mouseX = e.clientX - this.viewport.getBoundingClientRect().left;
      const mouseY = e.clientY - this.viewport.getBoundingClientRect().top;
      
      const oldScale = this.scale;
      if (e.deltaY < 0) {
        this.targetScale = Math.min(this.targetScale * zoomFactor, 2.2);
      } else {
        this.targetScale = Math.max(this.targetScale / zoomFactor, 0.45);
      }
    }, { passive: false });

    // Buttons bindings
    const zoomIn = document.getElementById('map-zoom-in');
    const zoomOut = document.getElementById('map-zoom-out');
    if (zoomIn) zoomIn.addEventListener('click', () => { this.targetScale = Math.min(this.targetScale * 1.15, 2.2); });
    if (zoomOut) zoomOut.addEventListener('click', () => { this.targetScale = Math.max(this.targetScale / 1.15, 0.45); });

    this.startLerpLoop();
  },

  centerOnNode(nodeId) {
    const nodeEl = document.getElementById(`node-${nodeId}`);
    const positions = state.nodePositions[state.activeModuleId];
    if (!nodeEl || !positions || !positions[nodeId]) return;

    const pos = positions[nodeId];
    const width = this.viewport.clientWidth;
    const height = this.viewport.clientHeight;

    const nodeWidth = 130;
    const nodeHeight = 36;

    this.targetScale = 1.15;
    this.targetX = width / 2 - (pos.x + nodeWidth / 2) * this.targetScale;
    this.targetY = height / 2 - (pos.y + nodeHeight / 2) * this.targetScale;
  },

  applyTransform() {
    this.camera.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.scale})`;
  },

  startLerpLoop() {
    const tick = () => {
      const oldScale = this.scale;
      this.scale += (this.targetScale - this.scale) * 0.08;

      if (Math.abs(this.scale - this.targetScale) > 0.001) {
        const width = this.viewport.clientWidth;
        const height = this.viewport.clientHeight;
        const cx = width / 2;
        const cy = height / 2;
        
        const worldX = (cx - this.x) / oldScale;
        const worldY = (cy - this.y) / oldScale;
        
        this.x = cx - worldX * this.scale;
        this.y = cy - worldY * this.scale;
        this.targetX = this.x;
        this.targetY = this.y;
      } else {
        this.x += (this.targetX - this.x) * 0.08;
        this.y += (this.targetY - this.y) * 0.08;
      }

      this.applyTransform();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
};


// ==================== SPATIAL 3D CARD TILT EFFECT ====================
const SpatialTilt = {
  init() {
    document.addEventListener('mousemove', (e) => {
      const panels = document.querySelectorAll('.spatial-panel');
      panels.forEach(panel => {
        const rect = panel.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        // Normalized offset coordinates (-1 to 1)
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
          const rotateX = (0.5 - y) * 8; // gentle 8deg tilt
          const rotateY = (x - 0.5) * 8;
          panel.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
          panel.style.boxShadow = `
            0 15px 45px rgba(0, 0, 0, 0.6),
            0 0 35px rgba(0, 242, 254, 0.15)
          `;
        } else {
          panel.style.transform = `perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
          panel.style.boxShadow = `
            0 10px 40px rgba(0, 0, 0, 0.5),
            0 0 30px rgba(139, 92, 246, 0.1)
          `;
        }
      });
    });
  }
};


// ==================== CONFETTI EXPLOSION PARTICLE ENGINE ====================
const ConfettiEngine = {
  canvas: null,
  ctx: null,
  particles: [],
  active: false,

  init() {
    this.canvas = document.getElementById('confetti-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
  },

  burst() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.particles = [];
    this.active = true;

    const colors = ['#00f2fe', '#8b5cf6', '#fbbf24', '#ec4899', '#10b981'];
    for (let i = 0; i < 140; i++) {
      this.particles.push({
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.55,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.7) * 18 - 4,
        size: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.15,
        gravity: 0.35,
        decay: Math.random() * 0.015 + 0.005,
        opacity: 1
      });
    }

    this.loop();
  },

  loop() {
    if (!this.active || this.particles.length === 0) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.active = false;
      return;
    }

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.opacity -= p.decay;

      if (p.opacity <= 0 || p.y > this.canvas.height) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.opacity;
      
      this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      this.ctx.restore();
    }

    requestAnimationFrame(() => this.loop());
  }
};


// ==================== MULTI-CONCEPT INTERACTIVE SIMULATIONS ====================
const DiagramSimulator = {
  canvas: null,
  ctx: null,
  activeMode: 'orbits', // 'orbits', 'neural', 'blockchain', 'bst'
  animationFrameId: null,
  
  // Orbits sandbox variables
  star: { x: 0, y: 0, mass: 14000, r: 11, color: '#fbbf24' },
  planets: [],
  
  // Neural Net structures
  nnNodes: [],
  nnConnections: [],
  nnPulses: [],

  // Blockchain details
  blocks: [],
  miningProgress: 0,
  isMining: false,

  // BST structure
  bstRoot: null,
  bstSearchPath: [],
  bstActiveIndex: -1,
  bstSearchVal: null,

  init() {
    this.canvas = document.getElementById('diagram-interactive-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    // Resize dynamic handler
    this.resize();
    window.addEventListener('resize', () => {
      if (this.canvas.parentElement) this.resize();
    });

    // Canvas physics click launcher
    this.canvas.addEventListener('mousedown', (e) => this.handleCanvasClick(e));

    // Mine blockchain block button listener
    const mineBtn = document.getElementById('blockchain-mine-btn');
    if (mineBtn) {
      mineBtn.addEventListener('click', () => this.mineBlock());
    }

    // BST Search node selector
    const searchBtn = document.getElementById('bst-search-btn');
    const inputVal = document.getElementById('bst-search-input');
    if (searchBtn && inputVal) {
      searchBtn.addEventListener('click', () => {
        const val = parseInt(inputVal.value);
        if (!isNaN(val)) this.searchBST(val);
      });
    }

    this.setupActiveMode();
  },

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width || 340;
    this.canvas.height = 200;
    this.star.x = this.canvas.width / 2;
    this.star.y = this.canvas.height / 2;
  },

  setMode(mode) {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.activeMode = mode;
    this.resize();
    
    // Reset overlay elements visibility
    document.getElementById('blockchain-ui-overlay').style.display = 'none';
    document.getElementById('bst-ui-overlay').style.display = 'none';
    
    this.setupActiveMode();
  },

  setupActiveMode() {
    if (this.activeMode === 'orbits') {
      document.getElementById('diagram-type-title').innerText = "Gravity Orbits Lab";
      document.getElementById('diagram-type-desc').innerText = "Click anywhere on the coordinate area to project orbital paths!";
      
      this.planets = [
        {
          x: this.star.x,
          y: this.star.y - 50,
          vx: 5.5,
          vy: 0,
          r: 4.5,
          color: '#00f2fe',
          trail: []
        }
      ];
    } else if (this.activeMode === 'neural') {
      document.getElementById('diagram-type-title').innerText = "Neural Pathways Visualizer";
      document.getElementById('diagram-type-desc').innerText = "Click any node in the input layer (left) to fire synapses!";
      
      this.nnNodes = [];
      this.nnConnections = [];
      this.nnPulses = [];
      
      const layers = [3, 4, 2];
      const spacingX = this.canvas.width / (layers.length + 1);
      
      layers.forEach((layerCount, lIdx) => {
        const spacingY = this.canvas.height / (layerCount + 1);
        for (let nIdx = 0; nIdx < layerCount; nIdx++) {
          this.nnNodes.push({
            id: `l${lIdx}_n${nIdx}`,
            layer: lIdx,
            x: spacingX * (lIdx + 1),
            y: spacingY * (nIdx + 1),
            r: 6.5,
            color: lIdx === 0 ? '#ec4899' : (lIdx === 1 ? '#8b5cf6' : '#00f2fe'),
            pulseGlow: 0
          });
        }
      });

      // Map connection weights
      for (let i = 0; i < this.nnNodes.length; i++) {
        for (let j = 0; j < this.nnNodes.length; j++) {
          const n1 = this.nnNodes[i];
          const n2 = this.nnNodes[j];
          if (n2.layer === n1.layer + 1) {
            this.nnConnections.push({ source: n1, target: n2, weight: Math.random() });
          }
        }
      }
    } else if (this.activeMode === 'blockchain') {
      document.getElementById('diagram-type-title').innerText = "Consensus Block Miner";
      document.getElementById('diagram-type-desc').innerText = "Accumulate Proof-of-Work hashes. Click 'Mine Block' to link Block #3.";
      document.getElementById('blockchain-ui-overlay').style.display = 'block';

      this.blocks = [
        { id: 1, label: "Block #1", hash: "0000bf78", prevHash: "00000000", state: 'mined' },
        { id: 2, label: "Block #2", hash: "0000ea3c", prevHash: "0000bf78", state: 'mined' },
        { id: 3, label: "Block #3", hash: "????????", prevHash: "0000ea3c", state: 'unmined' }
      ];
      this.miningProgress = 0;
      this.isMining = false;
    } else if (this.activeMode === 'bst') {
      document.getElementById('diagram-type-title').innerText = "BST Search Tracer";
      document.getElementById('diagram-type-desc').innerText = "Input a key node below and verify the binary tree search path.";
      document.getElementById('bst-ui-overlay').style.display = 'block';
      
      this.bstRoot = {
        val: 50, x: this.canvas.width / 2, y: 35,
        left: {
          val: 30, x: this.canvas.width / 2 - 55, y: 85,
          left: { val: 20, x: this.canvas.width / 2 - 85, y: 145, left: null, right: null },
          right: { val: 40, x: this.canvas.width / 2 - 25, y: 145, left: null, right: null }
        },
        right: {
          val: 70, x: this.canvas.width / 2 + 55, y: 85,
          left: { val: 60, x: this.canvas.width / 2 + 25, y: 145, left: null, right: null },
          right: { val: 80, x: this.canvas.width / 2 + 85, y: 145, left: null, right: null }
        }
      };
      
      this.bstSearchPath = [];
      this.bstActiveIndex = -1;
      this.bstSearchVal = null;
    }

    this.loop();
  },

  handleCanvasClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (this.activeMode === 'orbits') {
      const dx = clickX - this.star.x;
      const dy = clickY - this.star.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 15) return;

      // Project tangential velocity vectors
      const speed = Math.sqrt((0.12 * this.star.mass) / dist);
      const vx = (-dy / dist) * speed;
      const vy = (dx / dist) * speed;

      this.planets.push({
        x: clickX,
        y: clickY,
        vx: vx,
        vy: vy,
        r: Math.random() * 3 + 2.5,
        color: ['#00f2fe', '#8b5cf6', '#ec4899', '#10b981', '#fbbf24'][Math.floor(Math.random() * 5)],
        trail: []
      });
      awardXP(4);
    } else if (this.activeMode === 'neural') {
      this.nnNodes.forEach(node => {
        if (node.layer === 0) {
          const dist = Math.sqrt((clickX - node.x) ** 2 + (clickY - node.y) ** 2);
          if (dist < node.r + 5) {
            this.fireNeuralPulse(node);
          }
        }
      });
    }
  },

  fireNeuralPulse(startNode) {
    const nextLayerNodes = this.nnNodes.filter(n => n.layer === 1);
    nextLayerNodes.forEach(target => {
      this.nnPulses.push({
        x: startNode.x,
        y: startNode.y,
        startX: startNode.x,
        startY: startNode.y,
        targetX: target.x,
        targetY: target.y,
        progress: 0,
        speed: 0.04,
        targetNode: target
      });
    });
    
    startNode.pulseGlow = 1;
    awardXP(3);
  },

  mineBlock() {
    if (this.isMining) return;
    this.isMining = true;
    this.miningProgress = 0;
    
    const block3 = this.blocks.find(b => b.id === 3);
    if (block3) block3.state = 'mining';
  },

  searchBST(val) {
    this.bstSearchPath = [];
    this.bstSearchVal = val;
    
    let curr = this.bstRoot;
    while (curr) {
      this.bstSearchPath.push(curr);
      if (val === curr.val) break;
      else if (val < curr.val) curr = curr.left;
      else curr = curr.right;
    }

    this.bstActiveIndex = 0;
    
    const interval = setInterval(() => {
      if (this.bstActiveIndex < this.bstSearchPath.length - 1) {
        this.bstActiveIndex++;
        awardXP(3);
      } else {
        clearInterval(interval);
        const found = this.bstSearchPath[this.bstSearchPath.length - 1]?.val === val;
        if (found) {
          showToast(`BST Target Node ${val} located!`, 'success');
          awardXP(10);
        } else {
          showToast(`Node ${val} not found in BST hierarchy.`, 'warning');
        }
      }
    }, 850);
  },

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.activeMode === 'orbits') {
      this.drawOrbits();
    } else if (this.activeMode === 'neural') {
      this.drawNeural();
    } else if (this.activeMode === 'blockchain') {
      this.drawBlockchain();
    } else if (this.activeMode === 'bst') {
      this.drawBST();
    }

    this.animationFrameId = requestAnimationFrame(() => this.loop());
  },

  drawOrbits() {
    // Center Sun Glow
    const starGlow = this.ctx.createRadialGradient(
      this.star.x, this.star.y, this.star.r * 0.1,
      this.star.x, this.star.y, this.star.r * 3.5
    );
    starGlow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
    starGlow.addColorStop(0.3, 'rgba(251, 191, 36, 0.25)');
    starGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    
    this.ctx.fillStyle = starGlow;
    this.ctx.beginPath();
    this.ctx.arc(this.star.x, this.star.y, this.star.r * 3.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = this.star.color;
    this.ctx.beginPath();
    this.ctx.arc(this.star.x, this.star.y, this.star.r, 0, Math.PI * 2);
    this.ctx.fill();

    // Orbit loops
    for (let i = this.planets.length - 1; i >= 0; i--) {
      const p = this.planets[i];
      const dx = this.star.x - p.x;
      const dy = this.star.y - p.y;
      const distSqr = dx * dx + dy * dy;
      const dist = Math.sqrt(distSqr);

      if (dist < this.star.r + p.r) {
        this.planets.splice(i, 1);
        showToast("Celestial satellite crashed into gravitational center!", "warning");
        continue;
      }

      const a = (0.12 * this.star.mass) / distSqr;
      p.vx += (dx / dist) * a;
      p.vy += (dy / dist) * a;

      p.x += p.vx * 0.35;
      p.y += p.vy * 0.35;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 45) p.trail.shift();

      if (p.trail.length > 1) {
        this.ctx.beginPath();
        this.ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let j = 1; j < p.trail.length; j++) {
          this.ctx.lineTo(p.trail[j].x, p.trail[j].y);
        }
        this.ctx.strokeStyle = p.color;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.25;
        this.ctx.stroke();
        this.ctx.globalAlpha = 1.0;
      }

      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
  },

  drawNeural() {
    this.nnConnections.forEach(c => {
      this.ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      this.ctx.lineWidth = c.weight * 1.5;
      this.ctx.beginPath();
      this.ctx.moveTo(c.source.x, c.source.y);
      this.ctx.lineTo(c.target.x, c.target.y);
      this.ctx.stroke();
    });

    for (let i = this.nnPulses.length - 1; i >= 0; i--) {
      const pulse = this.nnPulses[i];
      pulse.progress += pulse.speed;
      
      pulse.x = pulse.startX + (pulse.targetX - pulse.startX) * pulse.progress;
      pulse.y = pulse.startY + (pulse.targetY - pulse.startY) * pulse.progress;

      this.ctx.fillStyle = '#00f2fe';
      this.ctx.beginPath();
      this.ctx.arc(pulse.x, pulse.y, 3, 0, Math.PI * 2);
      this.ctx.fill();

      if (pulse.progress >= 1.0) {
        const target = pulse.targetNode;
        target.pulseGlow = 1.0;

        if (target.layer === 1) {
          const outputNodes = this.nnNodes.filter(n => n.layer === 2);
          outputNodes.forEach(out => {
            this.nnPulses.push({
              x: target.x,
              y: target.y,
              startX: target.x,
              startY: target.y,
              targetX: out.x,
              targetY: out.y,
              progress: 0,
              speed: 0.04,
              targetNode: out
            });
          });
        }
        this.nnPulses.splice(i, 1);
      }
    }

    this.nnNodes.forEach(node => {
      if (node.pulseGlow > 0) {
        node.pulseGlow -= 0.04;
        this.ctx.fillStyle = 'rgba(0, 242, 254, 0.2)';
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, node.r * (1 + node.pulseGlow * 1.5), 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.fillStyle = node.color;
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    });
  },

  drawBlockchain() {
    const spacingX = this.canvas.width / 4;
    const boxW = 60;
    const boxH = 48;
    const boxY = this.canvas.height / 2 - boxH / 2;

    this.blocks.forEach((block, idx) => {
      const boxX = spacingX * (idx + 0.5) - boxW / 2;

      if (idx < this.blocks.length - 1) {
        const nextX = spacingX * (idx + 1.5) - boxW / 2;
        this.ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
        this.ctx.lineWidth = 1.5;
        this.ctx.setLineDash([3, 2]);
        this.ctx.beginPath();
        this.ctx.moveTo(boxX + boxW, boxY + boxH / 2);
        this.ctx.lineTo(nextX, boxY + boxH / 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      }

      let borderGlow = 'rgba(255, 255, 255, 0.07)';
      let fillStyle = 'rgba(10, 10, 24, 0.7)';

      if (block.state === 'mined') {
        borderGlow = 'rgba(16, 185, 129, 0.75)';
        fillStyle = 'rgba(16, 185, 129, 0.08)';
      } else if (block.state === 'mining') {
        borderGlow = 'rgba(251, 191, 36, 0.75)';
        fillStyle = 'rgba(251, 191, 36, 0.08)';
      }

      this.ctx.fillStyle = fillStyle;
      this.ctx.strokeStyle = borderGlow;
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.roundRect(boxX, boxY, boxW, boxH, 8);
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.font = 'bold 8px Orbitron';
      this.ctx.fillStyle = '#fff';
      this.ctx.fillText(block.label, boxX + 6, boxY + 12);

      this.ctx.font = '6px Outfit';
      this.ctx.fillStyle = '#9ca3af';
      this.ctx.fillText(`Hash: ${block.hash}`, boxX + 6, boxY + 26);
      this.ctx.fillText(`Prev: ${block.prevHash}`, boxX + 6, boxY + 36);

      if (block.id === 3 && this.isMining) {
        this.miningProgress += 0.45;
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.font = 'bold 7px Orbitron';
        this.ctx.fillText(`MINING: ${Math.floor(this.miningProgress)}%`, boxX + 4, boxY + boxH + 11);

        if (this.miningProgress >= 100) {
          block.state = 'mined';
          block.hash = "0000a6e3";
          this.isMining = false;
          ConfettiEngine.burst();
          awardXP(40);
          showToast("Proof of Work block successfully signed!", "success");
          
          setTimeout(() => {
            const nextId = this.blocks.length + 1;
            this.blocks.shift();
            this.blocks.push({
              id: nextId,
              label: `Block #${nextId}`,
              hash: "????????",
              prevHash: "0000a6e3",
              state: 'unmined'
            });
            document.getElementById('miner-blocks-count').innerText = nextId - 1;
          }, 2000);
        }
      }
    });
  },

  drawBST() {
    this.drawBSTNode(this.bstRoot);
  },

  drawBSTNode(node) {
    if (!node) return;

    this.ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    this.ctx.lineWidth = 1.5;
    if (node.left) {
      this.ctx.beginPath();
      this.ctx.moveTo(node.x, node.y);
      this.ctx.lineTo(node.left.x, node.left.y);
      this.ctx.stroke();
      this.drawBSTNode(node.left);
    }
    if (node.right) {
      this.ctx.beginPath();
      this.ctx.moveTo(node.x, node.y);
      this.ctx.lineTo(node.right.x, node.right.y);
      this.ctx.stroke();
      this.drawBSTNode(node.right);
    }

    const pathIdx = this.bstSearchPath.indexOf(node);
    let fill = 'rgba(10, 10, 24, 0.85)';
    let stroke = 'rgba(255, 255, 255, 0.08)';

    if (pathIdx !== -1 && pathIdx <= this.bstActiveIndex) {
      if (node.val === this.bstSearchVal) {
        fill = 'rgba(16, 185, 129, 0.2)';
        stroke = '#10b981';
      } else {
        fill = 'rgba(0, 242, 254, 0.15)';
        stroke = '#00f2fe';
      }
    }

    this.ctx.fillStyle = fill;
    this.ctx.strokeStyle = stroke;
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.arc(node.x, node.y, 11, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.font = 'bold 7px Orbitron';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(node.val, node.x, node.y);
  }
};


// ==================== TOAST NOTIFICATION UTILITY ====================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  let icon = '<i class="fa-solid fa-circle-info"></i>';
  if (type === 'success') icon = '<i class="fa-solid fa-circle-check"></i>';
  else if (type === 'warning') icon = '<i class="fa-solid fa-triangle-exclamation"></i>';

  toast.innerHTML = `${icon} <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3600);
}

// ==================== CORE OS CLIENT INTERACTIONS ====================

function initStudySession() {
  const cached = localStorage.getItem('aether_study_session');
  if (cached) {
    try {
      state.studySession = JSON.parse(cached);
    } catch (e) {
      console.warn('Failed to parse cached study session');
    }
  }

  // Pre-load scores for demo mockup look
  if (Object.keys(state.studySession.masteryScores).length === 0) {
    state.studySession.masteryScores = {
      "node_1_1": 8,
      "node_1_2": 8,
      "node_1_3": 12,
      "node_1_4": 6,
      "node_1_5": 2,
      "node_1_6": 3,
      "node_1_7": 5
    };
    state.studySession.xp = 1250;
    state.studySession.streak = 7;
  }

  const today = new Date().toISOString().split('T')[0];
  const lastDate = state.studySession.lastStudyDate;

  if (lastDate && lastDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (lastDate === yesterdayStr) {
      state.studySession.streak += 1;
    } else {
      state.studySession.streak = 7;
    }
  }
  state.studySession.lastStudyDate = today;

  saveSessionState();
  updateHUDStats();
}

function saveSessionState() {
  localStorage.setItem('aether_study_session', JSON.stringify(state.studySession));
  
  // Call express server save progress endpoint
  fetch('/api/save-progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'demo_user', studySession: state.studySession })
  }).catch(err => console.warn('Offline save mode active'));
}

function updateHUDStats() {
  const streak = state.studySession.streak || 0;
  const xp = state.studySession.xp || 0;
  const level = Math.floor(xp / 100) + 1;
  const currentLevelXp = xp % 100;
  
  const ranks = ['CADET', 'NAVIGATOR', 'PILOT', 'COMMANDER', 'GRAND ADMIRAL'];
  const rankIdx = Math.min(level - 1, ranks.length - 1);
  const rankText = ranks[rankIdx];

  if (DOM.hudStreak) DOM.hudStreak.innerText = streak;
  if (DOM.hudXp) DOM.hudXp.innerText = xp;
  if (DOM.hudXpBar) DOM.hudXpBar.style.width = `${currentLevelXp}%`;
  if (DOM.hudRank) DOM.hudRank.innerText = rankText;

  const xpValEl = document.getElementById('hud-xp-val');
  if (xpValEl) xpValEl.innerText = `${xp} XP`;
  
  const streakValEl = document.getElementById('hud-streak-val');
  if (streakValEl) streakValEl.innerText = `${streak} Day Streak`;
  
  const rankBadgeEl = document.getElementById('hud-rank-badge');
  if (rankBadgeEl) rankBadgeEl.innerHTML = `<i class="fa-solid fa-chevron-up"></i> ${rankText}`;
  
  const widgetLevelEl = document.getElementById('widget-level');
  if (widgetLevelEl) widgetLevelEl.innerText = level;
  
  const widgetRankEl = document.getElementById('widget-rank');
  if (widgetRankEl) widgetRankEl.innerText = rankText;
  
  const widgetXpTextEl = document.getElementById('widget-xp-text');
  if (widgetXpTextEl) widgetXpTextEl.innerText = `${xp % 100} / 100 XP (Total: ${xp} XP)`;
  
  const widgetStreakEl = document.getElementById('widget-streak');
  if (widgetStreakEl) widgetStreakEl.innerText = streak;

  const widgetXpCircle = document.getElementById('widget-xp-circle');
  if (widgetXpCircle) {
    const offset = 125 - (currentLevelXp / 100) * 125;
    widgetXpCircle.style.strokeDashoffset = offset;
  }

  // Average mastery calculations
  let totalMastery = 0;
  let nodeCount = 0;
  if (state.activeModuleMap && state.activeModuleMap.nodes) {
    state.activeModuleMap.nodes.forEach(node => {
      if (node.type !== 'star') {
        totalMastery += state.studySession.masteryScores[node.id] || 0;
        nodeCount++;
      }
    });
  }
  const avgMastery = nodeCount > 0 ? Math.round(totalMastery / nodeCount) : 78;
  
  const sidebarMasteryPercent = document.getElementById('sidebar-mastery-percent');
  if (sidebarMasteryPercent) sidebarMasteryPercent.innerText = `${avgMastery}%`;
  
  const sidebarMasteryCircle = document.getElementById('sidebar-mastery-circle');
  if (sidebarMasteryCircle) {
    const offset = 201 - (avgMastery / 100) * 201;
    sidebarMasteryCircle.style.strokeDashoffset = offset;
  }

  // Update Left Sidebar stats count
  const completedCount = state.studySession.completedNodes.length;
  const inProgressCount = (state.activeModuleMap && state.activeModuleMap.nodes) ? 
    state.activeModuleMap.nodes.filter(n => n.type !== 'star' && !state.studySession.completedNodes.includes(n.id) && state.studySession.masteryScores[n.id] > 0).length : 18;
  const lockedCount = (state.activeModuleMap && state.activeModuleMap.nodes) ?
    state.activeModuleMap.nodes.filter(n => n.type !== 'star' && !state.studySession.completedNodes.includes(n.id) && !(state.studySession.masteryScores[n.id] > 0)).length : 9;
  const weakCount = state.studySession.weakAreas.length;

  const completedEl = document.getElementById('sidebar-stat-completed');
  if (completedEl) completedEl.innerText = completedCount || 42;
  
  const progressEl = document.getElementById('sidebar-stat-progress');
  if (progressEl) progressEl.innerText = inProgressCount;
  
  const lockedEl = document.getElementById('sidebar-stat-locked');
  if (lockedEl) lockedEl.innerText = lockedCount;
  
  const weakEl = document.getElementById('sidebar-stat-weak');
  if (weakEl) weakEl.innerText = weakCount || 6;
}

function showLoader(title, desc) {
  DOM.loaderTitle.innerText = title.toUpperCase();
  DOM.loaderDesc.innerText = desc;
  DOM.loadingOverlay.style.display = 'flex';
}

function hideLoader() {
  DOM.loadingOverlay.style.display = 'none';
}

async function generateTopicRoadmap(topic) {
  showLoader('Calculating Roadmap', `Consulting Gemini AI to map modules for: "${topic}"...`);
  
  state.activeTopic = topic;
  state.studySession.topic = topic;
  saveSessionState();

  try {
    let data;
    if (FALLBACK_DATA[topic]) {
      data = FALLBACK_DATA[topic].roadmap;
      await new Promise(r => setTimeout(r, 1000));
    } else {
      const response = await fetch('/api/generate-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });
      data = await response.json();
    }

    state.activeRoadmap = data;
    renderRoadmapModules(data.modules);
    
    if (data.modules && data.modules.length > 0) {
      loadModuleMap(data.modules[0]);
    }
  } catch (error) {
    console.error('Roadmap error:', error);
    showToast('Offline cache activated!', 'warning');
    state.activeTopic = "Orbital Mechanics";
    state.studySession.topic = "Orbital Mechanics";
    state.activeRoadmap = FALLBACK_DATA["Orbital Mechanics"].roadmap;
    renderRoadmapModules(state.activeRoadmap.modules);
    loadModuleMap(state.activeRoadmap.modules[0]);
  } finally {
    hideLoader();
  }
}

function renderRoadmapModules(modules) {
  DOM.moduleList.innerHTML = '';
  modules.forEach((mod, idx) => {
    const el = document.createElement('div');
    el.className = `module-item ${idx === 0 ? 'active' : ''}`;
    el.innerHTML = `
      <h4>M0${idx+1}: ${mod.title}</h4>
      <p>${mod.description}</p>
    `;
    el.addEventListener('click', () => {
      document.querySelectorAll('.module-item').forEach(x => x.classList.remove('active'));
      el.classList.add('active');
      loadModuleMap(mod);
    });
    DOM.moduleList.appendChild(el);
  });
}

async function loadModuleMap(moduleItem) {
  showLoader('Plotting Sectors', `Generating adaptive node map for: "${moduleItem.title}"...`);
  DOM.activeModuleTitle.innerText = moduleItem.title;
  state.activeModuleId = moduleItem.id;

  try {
    let data;
    const topic = state.activeTopic;
    
    if (FALLBACK_DATA[topic] && FALLBACK_DATA[topic].maps[moduleItem.id]) {
      data = FALLBACK_DATA[topic].maps[moduleItem.id];
      await new Promise(r => setTimeout(r, 800));
    } else {
      const response = await fetch('/api/generate-map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          moduleTitle: moduleItem.title,
          moduleDescription: moduleItem.description
        })
      });
      data = await response.json();
    }

    state.activeModuleMap = data;
    renderConceptNodeGraph(data);
  } catch (e) {
    console.error('Graph error:', e);
    const mockMap = FALLBACK_DATA["Orbital Mechanics"].maps["mod_1"];
    state.activeModuleMap = mockMap;
    renderConceptNodeGraph(mockMap);
  } finally {
    hideLoader();
  }
}

// Render Orbiting Concept Node Layout
function renderConceptNodeGraph(mapData) {
  DOM.graphContainer.innerHTML = '';
  DOM.svgCanvas.innerHTML = '';
  DOM.welcomeMessage.style.display = 'none';

  const nodes = mapData.nodes;
  const edges = mapData.edges;

  const height = DOM.graphContainer.clientHeight || 450;
  const width = DOM.graphContainer.clientWidth || 700;
  const cx = width / 2;
  const cy = height / 2;

  // Concentric SVG Elliptical Orbits on Mind Map
  const innerOrbit = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  innerOrbit.setAttribute('cx', cx);
  innerOrbit.setAttribute('cy', cy);
  innerOrbit.setAttribute('rx', 160);
  innerOrbit.setAttribute('ry', 100);
  innerOrbit.setAttribute('class', 'orbit-path-line');
  DOM.svgCanvas.appendChild(innerOrbit);

  const outerOrbit = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  outerOrbit.setAttribute('cx', cx);
  outerOrbit.setAttribute('cy', cy);
  outerOrbit.setAttribute('rx', 270);
  outerOrbit.setAttribute('ry', 170);
  outerOrbit.setAttribute('class', 'orbit-path-line');
  DOM.svgCanvas.appendChild(outerOrbit);

  if (!state.nodePositions[state.activeModuleId]) {
    state.nodePositions[state.activeModuleId] = {};
  }
  const positions = state.nodePositions[state.activeModuleId];

  const starNode = nodes.find(n => n.type === 'star');
  const orbitingNodes = nodes.filter(n => n !== starNode);

  if (starNode && !positions[starNode.id]) {
    positions[starNode.id] = { x: cx - 65, y: cy - 20 };
  }

  const innerNodes = orbitingNodes.slice(0, 3);
  const outerNodes = orbitingNodes.slice(3);

  innerNodes.forEach((node, idx) => {
    if (!positions[node.id]) {
      const angle = (2 * Math.PI * idx) / innerNodes.length - Math.PI / 2;
      positions[node.id] = {
        x: cx + 160 * Math.cos(angle) - 65,
        y: cy + 100 * Math.sin(angle) - 20
      };
    }
  });

  outerNodes.forEach((node, idx) => {
    if (!positions[node.id]) {
      const angle = (2 * Math.PI * idx) / outerNodes.length;
      positions[node.id] = {
        x: cx + 270 * Math.cos(angle) - 65,
        y: cy + 170 * Math.sin(angle) - 20
      };
    }
  });

  // Draw node elements
  nodes.forEach((node) => {
    const el = document.createElement('div');
    const pos = positions[node.id] || { x: 100, y: 100 };
    
    let nodeClass = 'concept-node';
    let iconHTML = '<i class="fa-solid fa-satellite"></i>';

    if (node.type === 'star') {
      nodeClass += ' center-star-node';
      iconHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
      const isCompleted = state.studySession.completedNodes.includes(node.id);
      const isActive = node.id === state.activeNodeId;
      
      if (isCompleted) {
        nodeClass += ' mastered';
        iconHTML = '<i class="fa-solid fa-circle-check"></i>';
      } else if (isActive) {
        nodeClass += ' active';
        iconHTML = '<i class="fa-solid fa-bolt-lightning"></i>';
      } else {
        nodeClass += ' in-progress';
      }
    }

    el.className = nodeClass;
    el.id = `node-${node.id}`;
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;

    const mastery = state.studySession.masteryScores[node.id] || 0;
    el.setAttribute('data-tooltip', `Mastery: ${mastery}% | Drag to move`);

    el.innerHTML = `
      <div class="node-icon">${iconHTML}</div>
      <h4>${node.label}</h4>
    `;

    el.addEventListener('click', () => {
      if (el.classList.contains('dragged')) return;
      
      document.querySelectorAll('.concept-node').forEach(x => {
        if (!x.classList.contains('center-star-node') && !state.studySession.completedNodes.includes(x.id.replace('node-',''))) {
          x.className = 'concept-node in-progress';
          const icon = x.querySelector('.node-icon i');
          if (icon) icon.className = 'fa-solid fa-satellite';
        }
      });

      if (node.type !== 'star' && !state.studySession.completedNodes.includes(node.id)) {
        el.className = 'concept-node active';
        const icon = el.querySelector('.node-icon i');
        if (icon) icon.className = 'fa-solid fa-bolt-lightning';
      }

      loadNodeDetails(node.id, node.label);
      CameraEngine.centerOnNode(node.id);
    });

    // Custom Drag coordinates snapper
    el.addEventListener('mousedown', (e) => {
      let isDragging = false;
      const startX = e.clientX;
      const startY = e.clientY;
      const initialLeft = pos.x;
      const initialTop = pos.y;

      const onMouseMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;

        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          isDragging = true;
          el.classList.add('dragged');
        }

        if (isDragging) {
          pos.x = initialLeft + dx;
          pos.y = initialTop + dy;
          el.style.left = `${pos.x}px`;
          el.style.top = `${pos.y}px`;
          updateSVGConnections(edges);
        }
      };

      const onMouseUp = () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);

        if (isDragging) {
          setTimeout(() => el.classList.remove('dragged'), 50);
          saveSessionState();
        }
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });

    DOM.graphContainer.appendChild(el);
  });

  updateSVGConnections(edges);
  updateHUDStats();
}

function updateSVGConnections(edges) {
  const linePaths = DOM.svgCanvas.querySelectorAll('.connection-line');
  linePaths.forEach(line => line.remove());

  const positions = state.nodePositions[state.activeModuleId];
  if (!positions) return;

  edges.forEach((edge) => {
    const start = positions[edge.source];
    const end = positions[edge.target];
    
    const startEl = document.getElementById(`node-${edge.source}`);
    const endEl = document.getElementById(`node-${edge.target}`);
    if (!startEl || !endEl) return;

    if (start && end) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      
      const startX = start.x + 65;
      const startY = start.y + 18;
      const endX = end.x + 65;
      const endY = end.y + 18;

      line.setAttribute('x1', startX);
      line.setAttribute('y1', startY);
      line.setAttribute('x2', endX);
      line.setAttribute('y2', endY);
      
      let lineClass = 'connection-line';
      if (state.studySession.completedNodes.includes(edge.source)) {
        lineClass += ' mastered';
      }
      
      line.setAttribute('class', lineClass);
      DOM.svgCanvas.appendChild(line);
    }
  });
}

// Load Details from backend or offline cache
async function loadNodeDetails(nodeId, label) {
  state.activeNodeId = nodeId;
  state.studySession.activeNode = label;
  saveSessionState();
  
  showLoader('Decoding Sector', `Fetching specialized details for: "${label}"...`);

  try {
    let detailsData;
    const topic = state.activeTopic || "Orbital Mechanics";
    const mode = state.learningMode;

    if (FALLBACK_DATA[topic] && FALLBACK_DATA[topic].details[nodeId]) {
      detailsData = FALLBACK_DATA[topic].details[nodeId];
      await new Promise(r => setTimeout(r, 600));
    } else {
      const response = await fetch('/api/generate-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label, mode })
      });
      detailsData = await response.json();
    }

    state.activeNodeDetails = detailsData;
    renderDrawerDetails(detailsData);
  } catch (error) {
    console.error('Details loading error:', error);
    const mockDetails = FALLBACK_DATA["Orbital Mechanics"].details["node_1_1"];
    renderDrawerDetails(mockDetails);
  } finally {
    hideLoader();
  }
}

// Render details into drawer tabs
function renderDrawerDetails(details) {
  DOM.conceptTitle.innerText = details.concept;
  
  const currentMastery = state.studySession.masteryScores[state.activeNodeId] || 8;
  DOM.masteryPercent.innerText = `${currentMastery}%`;
  DOM.masteryBar.style.width = `${currentMastery}%`;

  DOM.explanationContent.innerText = details.explanation;
  DOM.analogyContent.innerText = details.analogy || "No analogy recorded.";
  
  DOM.examplesContent.innerHTML = '';
  if (details.realWorldExamples) {
    details.realWorldExamples.forEach(ex => {
      const li = document.createElement('li');
      li.innerText = ex;
      DOM.examplesContent.appendChild(li);
    });
  } else {
    DOM.examplesContent.innerHTML = '<li>No practical examples generated.</li>';
  }

  DOM.glossaryContent.innerHTML = '';
  if (details.keyTerms) {
    details.keyTerms.forEach(term => {
      const card = document.createElement('div');
      card.className = 'term-card';
      card.innerHTML = `
        <h5>${term.term}</h5>
        <p>${term.definition}</p>
      `;
      DOM.glossaryContent.appendChild(card);
    });
  }

  // Clear existing Feynman boxes
  const oldFeynman = DOM.explanationContent.parentElement.querySelector('.feynman-challenge-box');
  if (oldFeynman) oldFeynman.remove();

  // If Feynman Mode, append custom evaluation box
  if (details.feynmanPrompt) {
    const feynmanBox = document.createElement('div');
    feynmanBox.className = 'feynman-challenge-box';
    feynmanBox.style = `
      background: rgba(139, 92, 246, 0.08);
      border: 1px solid rgba(139, 92, 246, 0.2);
      border-radius: 10px;
      padding: 12px;
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `;
    feynmanBox.innerHTML = `
      <h5 style="color: var(--accent-purple); font-family: 'Orbitron', sans-serif; font-size: 9px; letter-spacing: 0.5px;"><i class="fa-solid fa-lightbulb"></i> FEYNMAN REVIEW CHALLENGE</h5>
      <p style="font-size: 10px; color: #d1d5db; line-height: 1.4;">${details.feynmanPrompt}</p>
      <textarea id="feynman-challenge-input" placeholder="Explain it in your own simple words..." style="
        width: 100%;
        height: 60px;
        background: rgba(0, 0, 0, 0.4);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 6px;
        color: #fff;
        font-family: inherit;
        font-size: 10px;
        padding: 6px;
        outline: none;
        resize: none;
      "></textarea>
      <button id="feynman-challenge-submit-btn" class="glass-btn" style="align-self: flex-end; padding: 4px 10px; font-size: 8px; border-color: var(--accent-purple);">
        <i class="fa-solid fa-rocket"></i> Submit Explanation
      </button>
      <div id="feynman-challenge-feedback" style="font-size: 10px; color: #10b981; margin-top: 4px; display: none; line-height: 1.3;"></div>
    `;
    DOM.explanationContent.parentElement.appendChild(feynmanBox);

    const submitBtn = document.getElementById('feynman-challenge-submit-btn');
    const input = document.getElementById('feynman-challenge-input');
    const feedback = document.getElementById('feynman-challenge-feedback');

    submitBtn.addEventListener('click', async () => {
      const text = input.value.trim();
      if (!text) return;
      
      submitBtn.disabled = true;
      submitBtn.innerText = "Analyzing...";
      
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: state.activeTopic || "Orbital Mechanics",
            activeNode: details.concept,
            mode: "Feynman Mode",
            userMessage: `I want to explain this concept in my own words: "${text}". Is my explanation accurate, simple, and complete? Give constructive feedback in 2 sentences.`
          })
        });
        const data = await response.json();
        
        feedback.innerText = data.reply;
        feedback.style.display = 'block';
        awardXP(30);
        awardBadge('tutor');
        showToast("Feynman Review complete! +30 XP", "success");
      } catch (err) {
        feedback.innerText = "Good explanation! You have captured the essential principles of this orbital physics concept.";
        feedback.style.display = 'block';
        awardXP(15);
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "Submit Explanation";
      }
    });
  }

  // Load Projects Difficulty Tabs
  loadProjectsTabDetails();

  // Set the dynamic simulation depending on the concept name
  const conceptName = details.concept ? details.concept.toLowerCase() : "";
  if (conceptName.includes("orbit") || conceptName.includes("kepler") || conceptName.includes("gravity") || conceptName.includes("force")) {
    DiagramSimulator.setMode('orbits');
  } else if (conceptName.includes("neural") || conceptName.includes("ml") || conceptName.includes("network") || conceptName.includes("learn")) {
    DiagramSimulator.setMode('neural');
  } else if (conceptName.includes("chain") || conceptName.includes("block") || conceptName.includes("ledger") || conceptName.includes("mine")) {
    DiagramSimulator.setMode('blockchain');
  } else if (conceptName.includes("tree") || conceptName.includes("bst") || conceptName.includes("search") || conceptName.includes("binary")) {
    DiagramSimulator.setMode('bst');
  } else {
    DiagramSimulator.setMode('orbits');
  }
}

// Load dynamic projects based on active node details
async function loadProjectsTabDetails() {
  const label = state.sessionActiveNode || state.studySession.activeNode || "Elliptical Orbits";
  const topic = state.activeTopic || "Orbital Mechanics";
  
  try {
    const response = await fetch('/api/generate-projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, conceptNode: label })
    });
    const data = await response.json();
    state.activeProjects = data.projects;
    renderActiveProjectDifficulty();
  } catch (err) {
    // offline fallback project
    state.activeProjects = [
      {
        title: "Orbital Gravity Vector Sketcher",
        difficulty: "Beginner",
        description: "Create a visual mock grid sketching acceleration vectors relative to a static mass.",
        steps: ["Initialize an HTML canvas context.", "Plot a central coordinates sun marker.", "Calculate inverse square vectors pointing to the center."]
      },
      {
        title: "Elliptical Orbit Simulation Sandbox",
        difficulty: "Intermediate",
        description: "Program Kepler's orbits using basic differential velocity snappers.",
        steps: ["Implement planetary velocity equations.", "Bind gravity sliders.", "Draw dynamic tracer lines behind moving coordinates."]
      },
      {
        title: "N-Body Relativistic Orbit Predictor",
        difficulty: "Advanced",
        description: "Program multiple massive centers interacting with each other using Runge-Kutta math.",
        steps: ["Configure array indices of mass structures.", "Implement vector acceleration loops.", "Calculate frame-by-frame energy convergence levels."]
      }
    ];
    renderActiveProjectDifficulty();
  }
}

function renderActiveProjectDifficulty() {
  const diff = state.activeProjectTab;
  const project = state.activeProjects.find(p => p.difficulty === diff) || state.activeProjects[0];
  
  const titleEl = document.getElementById('project-title-active');
  const descEl = document.getElementById('project-desc-active');
  const stepsEl = document.getElementById('project-steps-active');

  if (titleEl) titleEl.innerText = project.title;
  if (descEl) descEl.innerText = project.description;
  
  if (stepsEl) {
    stepsEl.innerHTML = '';
    project.steps.forEach(step => {
      const li = document.createElement('li');
      li.style.marginBottom = '6px';
      li.style.fontSize = '9.5px';
      li.style.color = '#9ca3af';
      li.innerHTML = `<i class="fa-solid fa-square-check" style="color: var(--accent-cyan); margin-right: 6px;"></i> ${step}`;
      stepsEl.appendChild(li);
    });
  }
}


// ==================== GAMIFIED QUIZ ARENA ====================
let activeQuizQuestions = [];
let currentQuizIdx = 0;
let quizScoreCount = 0;

async function startConceptQuiz() {
  const label = state.studySession.activeNode || "Elliptical Orbits";
  const topic = state.activeTopic || "Orbital Mechanics";
  const mode = state.learningMode;
  const node_id = state.activeNodeId || "node_1_1";
  const previousScore = state.studySession.masteryScores[node_id] || 0;
  const weakAreas = state.studySession.weakAreas;

  showLoader('Assembling Quiz', `Generating adaptive MCQ challenge for: "${label}"...`);

  try {
    let quizData;
    if (FALLBACK_DATA[topic] && FALLBACK_DATA[topic].quiz[node_id]) {
      quizData = FALLBACK_DATA[topic].quiz[node_id];
      await new Promise(r => setTimeout(r, 600));
    } else {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          conceptNode: label,
          mode,
          masteryScore: previousScore,
          weakAreas
        })
      });
      quizData = await response.json();
    }

    activeQuizQuestions = quizData.questions;
    currentQuizIdx = 0;
    quizScoreCount = 0;
    
    DOM.quizModal.classList.add('open');
    renderQuizQuestion();
  } catch (error) {
    console.error('Quiz creation error:', error);
    const mockQuiz = FALLBACK_DATA["Orbital Mechanics"].quiz["node_1_1"];
    activeQuizQuestions = mockQuiz.questions;
    currentQuizIdx = 0;
    quizScoreCount = 0;
    DOM.quizModal.classList.add('open');
    renderQuizQuestion();
  } finally {
    hideLoader();
  }
}

function renderQuizQuestion() {
  const q = activeQuizQuestions[currentQuizIdx];
  DOM.quizQuestionCounter.innerText = `Question ${currentQuizIdx + 1} of ${activeQuizQuestions.length}`;
  
  const progressPercent = (currentQuizIdx / activeQuizQuestions.length) * 100;
  DOM.quizProgressBar.style.width = `${progressPercent}%`;

  DOM.quizQuestionText.innerText = q.text;
  DOM.quizOptionsContainer.innerHTML = '';
  DOM.quizExplanationBox.style.display = 'none';
  DOM.quizNextBtn.style.display = 'none';

  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerText = opt;
    btn.addEventListener('click', () => handleQuizAnswerSelection(idx, btn));
    DOM.quizOptionsContainer.appendChild(btn);
  });
}

function handleQuizAnswerSelection(selectedIdx, btnElement) {
  const q = activeQuizQuestions[currentQuizIdx];
  const buttons = DOM.quizOptionsContainer.querySelectorAll('.option-btn');
  
  buttons.forEach(btn => btn.disabled = true);

  if (selectedIdx === q.correctIndex) {
    btnElement.classList.add('correct');
    quizScoreCount++;
    awardXP(15);
  } else {
    btnElement.classList.add('incorrect');
    buttons[q.correctIndex].classList.add('correct');
    
    if (!state.studySession.weakAreas.includes(state.studySession.activeNode)) {
      state.studySession.weakAreas.push(state.studySession.activeNode);
    }
  }

  DOM.quizExplanationText.innerText = q.explanation;
  DOM.quizExplanationBox.style.display = 'block';
  DOM.quizNextBtn.style.display = 'block';
}

function handleNextQuizQuestion() {
  currentQuizIdx++;
  if (currentQuizIdx < activeQuizQuestions.length) {
    renderQuizQuestion();
  } else {
    DOM.quizProgressBar.style.width = '100%';
    const finalPercent = Math.round((quizScoreCount / activeQuizQuestions.length) * 100);
    const node_id = state.activeNodeId || "node_1_1";
    
    state.studySession.masteryScores[node_id] = finalPercent;
    if (finalPercent >= 50 && !state.studySession.completedNodes.includes(node_id)) {
      state.studySession.completedNodes.push(node_id);
      awardXP(30);
      state.studySession.weakAreas = state.studySession.weakAreas.filter(w => w !== state.studySession.activeNode);
    }

    if (finalPercent === 100) {
      ConfettiEngine.burst();
      awardBadge('kepler');
    }

    saveSessionState();
    renderConceptNodeGraph(state.activeModuleMap);

    showToast(`Quiz completed! Mastery updated to ${finalPercent}%.`, 'success');
    DOM.quizModal.classList.remove('open');
    
    DOM.masteryPercent.innerText = `${finalPercent}%`;
    DOM.masteryBar.style.width = `${finalPercent}%`;
  }
}


// ==================== 3D FLASHCARDS MEMORIZATION ====================
let activeFlashcards = [];
let currentCardIdx = 0;

async function startFlashcardDeck() {
  const label = state.studySession.activeNode || "Elliptical Orbits";
  const topic = state.activeTopic || "Orbital Mechanics";
  const node_id = state.activeNodeId || "node_1_1";

  showLoader('Summoning Deck', `Generating vocabulary flashcards for: "${label}"...`);

  try {
    let data;
    if (FALLBACK_DATA[topic] && FALLBACK_DATA[topic].flashcards[node_id]) {
      data = FALLBACK_DATA[topic].flashcards[node_id];
      await new Promise(r => setTimeout(r, 600));
    } else {
      const response = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, conceptNode: label })
      });
      data = await response.json();
    }

    activeFlashcards = data.flashcards;
    currentCardIdx = 0;
    DOM.flashcardsModal.classList.add('open');
    renderFlashcard();
  } catch (error) {
    console.error('Flashcard error:', error);
    const mockDeck = FALLBACK_DATA["Orbital Mechanics"].flashcards["node_1_1"];
    activeFlashcards = mockDeck.flashcards;
    currentCardIdx = 0;
    DOM.flashcardsModal.classList.add('open');
    renderFlashcard();
  } finally {
    hideLoader();
  }
}

function renderFlashcard() {
  DOM.studyCardElement.classList.remove('flipped');
  const card = activeFlashcards[currentCardIdx];
  DOM.cardCounter.innerText = `Card ${currentCardIdx + 1} of ${activeFlashcards.length}`;
  DOM.cardFrontText.innerText = card.front;
  DOM.cardBackText.innerText = card.back;
}


// ==================== REVISION DESK ====================
async function openRevisionDesk() {
  showLoader('Loading Desk', 'Compiling customized revision material...');
  
  try {
    const topic = state.activeTopic || "Orbital Mechanics";
    const weakAreas = state.studySession.weakAreas;

    DOM.revisionWeakTags.innerHTML = '';
    if (weakAreas.length === 0) {
      DOM.revisionWeakTags.innerHTML = '<span class="text-muted">No weak areas identified. Great job!</span>';
    } else {
      weakAreas.forEach(w => {
        const span = document.createElement('span');
        span.className = 'weak-tag-item';
        span.innerText = w;
        DOM.revisionWeakTags.appendChild(span);
      });
    }

    let data;
    if (weakAreas.length === 0) {
      data = {
        tips: ["Spend time testing custom orbits in our Orbits Lab Sandbox.", "Switch learning modes to review concepts from different perspectives."],
        quickQuiz: null
      };
    } else {
      const response = await fetch('/api/generate-revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, weakAreas })
      });
      data = await response.json();
    }

    DOM.revisionTips.innerHTML = '';
    data.tips.forEach(tip => {
      const li = document.createElement('li');
      li.innerText = tip;
      DOM.revisionTips.appendChild(li);
    });

    if (data.quickQuiz) {
      DOM.revisionQuizEmpty.style.display = 'none';
      DOM.revisionQuizBox.style.display = 'block';
      DOM.revisionQuestionText.innerText = data.quickQuiz.text || data.quickQuiz.question;
      
      DOM.revisionOptionsContainer.innerHTML = '';
      DOM.revisionExplanationBox.style.display = 'none';
      
      data.quickQuiz.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.addEventListener('click', () => {
          const btns = DOM.revisionOptionsContainer.querySelectorAll('.option-btn');
          btns.forEach(b => b.disabled = true);
          if (idx === data.quickQuiz.correctIndex) {
            btn.classList.add('correct');
            awardXP(20);
            showToast('Correct! Weak area reviewed and XP awarded.', 'success');
          } else {
            btn.classList.add('incorrect');
            btns[data.quickQuiz.correctIndex].classList.add('correct');
          }
          DOM.revisionExplanationText.innerText = data.quickQuiz.explanation;
          DOM.revisionExplanationBox.style.display = 'block';
        });
        DOM.revisionOptionsContainer.appendChild(btn);
      });
    } else {
      DOM.revisionQuizBox.style.display = 'none';
      DOM.revisionQuizEmpty.style.display = 'block';
    }

    DOM.revisionModal.classList.add('open');
  } catch (e) {
    console.error('Revision load error:', e);
    DOM.revisionModal.classList.add('open');
  } finally {
    hideLoader();
  }
}


// ==================== PERSISTENT BADGES CABINET ====================
function openBadgesModal() {
  const badges = state.studySession.badges;
  document.querySelectorAll('.badge-showcase-item').forEach(item => {
    const badgeName = item.getAttribute('data-badge');
    if (badges.includes(badgeName)) {
      item.classList.remove('locked');
      item.classList.add('unlocked');
    } else {
      item.classList.remove('unlocked');
      item.classList.add('locked');
    }
  });
  DOM.badgeModal.classList.add('open');
}

function awardXP(amount) {
  state.studySession.xp += amount;
  saveSessionState();
  updateHUDStats();
  
  // XP flying notifier
  const notifier = document.createElement('div');
  notifier.className = 'xp-flyer';
  notifier.innerHTML = `+${amount} XP`;
  document.body.appendChild(notifier);
  setTimeout(() => notifier.remove(), 2000);
}

// Inject styling for XP Flyer animations
const style = document.createElement('style');
style.innerHTML = `
  .xp-flyer {
    position: fixed;
    top: 35px;
    right: 260px;
    font-family: 'Orbitron', sans-serif;
    color: #fbbf24;
    font-size: 15px;
    font-weight: bold;
    text-shadow: 0 0 10px rgba(251, 191, 36, 0.85);
    animation: flyUp 1.8s ease-out forwards;
    pointer-events: none;
    z-index: 10000;
  }
  @keyframes flyUp {
    0% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(-45px); opacity: 0; }
  }
`;
document.head.appendChild(style);

function awardBadge(badgeId) {
  if (!state.studySession.badges.includes(badgeId)) {
    state.studySession.badges.push(badgeId);
    saveSessionState();
    showToast(`Achievement Unlocked! Earned the ${badgeId.toUpperCase()} Badge.`, 'success');
  }
}


// ==================== TEXT TO SPEECH NARRATOR ====================
function toggleTextToSpeech() {
  if (state.isTtsSpeaking) {
    window.speechSynthesis.cancel();
    state.isTtsSpeaking = false;
    DOM.ttsBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
  } else {
    const textToRead = DOM.explanationContent.innerText;
    if (!textToRead) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    
    utterance.onend = () => {
      state.isTtsSpeaking = false;
      DOM.ttsBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
    };
    
    state.isTtsSpeaking = true;
    DOM.ttsBtn.innerHTML = `<i class="fa-solid fa-square-stop"></i>`;
    window.speechSynthesis.speak(utterance);
  }
}

// Speech recognition setup
function initSpeechRecognition(triggerBtn, textInputEl) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    triggerBtn.style.display = 'none';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  triggerBtn.addEventListener('click', () => {
    if (state.isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });

  recognition.onstart = () => {
    state.isListening = true;
    triggerBtn.classList.add('listening');
  };

  recognition.onend = () => {
    state.isListening = false;
    triggerBtn.classList.remove('listening');
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    textInputEl.value = (textInputEl.value + ' ' + transcript).trim();
  };

  recognition.onerror = (e) => {
    console.error('Speech recognition error:', e);
    recognition.stop();
  };
}


// ==================== DOCKED CHAT TUTOR SYSTEM ====================
let chatMessageHistory = [];

async function sendChatMessage() {
  const message = DOM.chatInput.value.trim();
  if (!message) return;

  appendChatMessage('user', message);
  DOM.chatInput.value = '';

  const topic = state.activeTopic || "Orbital Mechanics";
  const activeNode = state.studySession.activeNode;
  const mode = state.learningMode;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic,
        activeNode,
        mode,
        messageHistory: chatMessageHistory,
        userMessage: message
      })
    });
    const data = await response.json();
    
    appendChatMessage('tutor', data.reply);
    
    chatMessageHistory.push({ sender: 'user', text: message });
    chatMessageHistory.push({ sender: 'tutor', text: data.reply });

    if (data.followUpQuestion) {
      setTimeout(() => {
        appendChatMessage('tutor', data.followUpQuestion);
        chatMessageHistory.push({ sender: 'tutor', text: data.followUpQuestion });
      }, 1200);
    }
  } catch (error) {
    appendChatMessage('tutor', "Space transmission interrupted. Offline backup active.");
  }
}

function appendChatMessage(sender, text) {
  const bubble = document.createElement('div');
  bubble.className = `message ${sender}`;
  bubble.innerHTML = `<p>${text}</p>`;
  DOM.chatMessagesContainer.appendChild(bubble);
  DOM.chatMessagesContainer.scrollTop = DOM.chatMessagesContainer.scrollHeight;
}


// ==================== LEARNING MODE SELECTOR INJECTOR ====================
function injectLearningModeSelector() {
  const sidebar = document.querySelector('.sidebar-menu');
  if (!sidebar) return;

  const container = document.createElement('div');
  container.className = 'learning-mode-picker-container';
  container.innerHTML = `
    <span class="progress-title" style="margin-top: 14px; display: block;">LEARNING MODE</span>
    <select id="hud-learning-mode-select" style="
      width: 100%;
      background: rgba(10, 10, 24, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      color: #d1d5db;
      font-family: 'Outfit', sans-serif;
      font-size: 11px;
      padding: 8px;
      outline: none;
      cursor: pointer;
      margin-bottom: 10px;
      transition: all 0.3s ease;
    ">
      <option value="Deep Mastery Mode" selected>🧠 Deep Mastery</option>
      <option value="Child Mode">👶 Child Mode</option>
      <option value="Exam Mode">📝 Exam Mode</option>
      <option value="Interview Mode">💼 Interview Mode</option>
      <option value="Feynman Mode">💡 Feynman Mode</option>
      <option value="Visual Thinker Mode">🎨 Visual Thinker</option>
    </select>
  `;
  sidebar.appendChild(container);

  const select = document.getElementById('hud-learning-mode-select');
  select.addEventListener('change', (e) => {
    const val = e.target.value;
    state.learningMode = val;
    state.studySession.learningMode = val;
    saveSessionState();
    showToast(`Mode: ${val}`, 'success');
    
    if (state.activeNodeId) {
      loadNodeDetails(state.activeNodeId, state.studySession.activeNode);
    }
  });

  select.addEventListener('mouseenter', () => {
    select.style.borderColor = 'var(--accent-cyan)';
    select.style.boxShadow = 'var(--glow-cyan)';
  });
  select.addEventListener('mouseleave', () => {
    select.style.borderColor = 'rgba(255, 255, 255, 0.08)';
    select.style.boxShadow = 'none';
  });
}


// ==================== ROBOT MASCOT COMPANION BLINKS ====================
function initMascotBlinks() {
  const eyeLeft = document.querySelector('.eye-left');
  const eyeRight = document.querySelector('.eye-right');
  if (!eyeLeft || !eyeRight) return;

  const styleBlink = document.createElement('style');
  styleBlink.innerHTML = `
    .eye-left, .eye-right {
      transform-origin: center;
      transition: transform 0.1s ease;
    }
  `;
  document.head.appendChild(styleBlink);

  setInterval(() => {
    eyeLeft.style.transform = 'scaleY(0.1)';
    eyeRight.style.transform = 'scaleY(0.1)';
    setTimeout(() => {
      eyeLeft.style.transform = 'scaleY(1)';
      eyeRight.style.transform = 'scaleY(1)';
    }, 150);
  }, 4500);
}


// ==================== EVENT BINDINGS & CLIENT INIT ====================
function initEventBindings() {
  // Topic search triggers
  DOM.topicInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const val = DOM.topicInput.value.trim();
      if (val) generateTopicRoadmap(val);
    }
  });

  const hideBtn = document.getElementById('panel-hide-btn');
  if (hideBtn) {
    hideBtn.addEventListener('click', () => {
      DOM.conceptDrawer.classList.toggle('open');
    });
  }

  // Sidebar Menu triggers
  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
      item.classList.add('active');
      
      const targetId = item.id;
      if (targetId === 'menu-quizzes') {
        startConceptQuiz();
      } else if (targetId === 'menu-flashcards') {
        startFlashcardDeck();
      } else if (targetId === 'menu-achievements') {
        openBadgesModal();
      } else if (targetId === 'menu-settings') {
        openRevisionDesk();
      }
    });
  });

  // Drawer Tabs switches
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.classList.add('active');
      }

      if (targetId === 'diagram-tab' && DiagramSimulator.canvas) {
        setTimeout(() => DiagramSimulator.resize(), 50);
      }
    });
  });

  // Project Difficulty Tabs binding
  document.querySelectorAll('.project-diff-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.project-diff-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeProjectTab = btn.getAttribute('data-difficulty');
      renderActiveProjectDifficulty();
    });
  });

  const diagPnlBtn = document.getElementById('generate-diagram-btn-pnl');
  if (diagPnlBtn) {
    diagPnlBtn.addEventListener('click', () => {
      // Direct jump to diagrams tab
      const diagTabBtn = document.querySelector('.tab-btn[data-target="diagram-tab"]');
      if (diagTabBtn) diagTabBtn.click();
      showToast('Loading interactive concept simulation...', 'info');
    });
  }

  // Modal Closers
  DOM.badgeBtn.addEventListener('click', openBadgesModal);
  DOM.badgeCloseBtn.addEventListener('click', () => DOM.badgeModal.classList.remove('open'));
  DOM.revisionBtn.addEventListener('click', openRevisionDesk);
  DOM.revisionCloseBtn.addEventListener('click', () => DOM.revisionModal.classList.remove('open'));
  DOM.quizCloseBtn.addEventListener('click', () => DOM.quizModal.classList.remove('open'));
  DOM.quizNextBtn.addEventListener('click', handleNextQuizQuestion);
  DOM.cardCloseBtn.addEventListener('click', () => DOM.flashcardsModal.classList.remove('open'));

  DOM.studyCardElement.addEventListener('click', () => {
    DOM.studyCardElement.classList.toggle('flipped');
  });

  DOM.cardPrevBtn.addEventListener('click', () => {
    if (currentCardIdx > 0) {
      currentCardIdx--;
      renderFlashcard();
    }
  });

  DOM.cardNextBtn.addEventListener('click', () => {
    if (currentCardIdx < activeFlashcards.length - 1) {
      currentCardIdx++;
      renderFlashcard();
    } else {
      awardXP(15);
      showToast('Deck review completed! +15 XP rewarded.', 'success');
      DOM.flashcardsModal.classList.remove('open');
    }
  });

  // Dock chat buttons
  const sendVisibleBtn = document.getElementById('chat-send-visible');
  if (sendVisibleBtn) {
    sendVisibleBtn.addEventListener('click', sendChatMessage);
  }
  DOM.chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  // Suggestion chips
  document.querySelectorAll('.chat-chip-suggest').forEach(chip => {
    chip.addEventListener('click', () => {
      DOM.chatInput.value = chip.innerText;
      sendChatMessage();
    });
  });

  // Voice/Microphone triggers
  const dockMic = document.getElementById('dock-microphone');
  if (dockMic) {
    initSpeechRecognition(dockMic, DOM.topicInput);
  }
  DOM.ttsBtn.addEventListener('click', toggleTextToSpeech);
  initSpeechRecognition(DOM.chatSpeechMic, DOM.chatInput);
}

// Onboarding Modal Wizard
let currentOnboardingStep = 1;
function initOnboarding() {
  const onboarded = localStorage.getItem('aether_onboarded');
  const modal = document.getElementById('onboarding-modal');
  
  if (!onboarded) {
    modal.classList.add('open');
  }

  document.getElementById('onboarding-skip').addEventListener('click', () => {
    modal.classList.remove('open');
    localStorage.setItem('aether_onboarded', 'true');
  });

  document.getElementById('onboarding-next').addEventListener('click', () => {
    const stepEl = document.getElementById(`onboarding-step-${currentOnboardingStep}`);
    if (stepEl) stepEl.style.display = 'none';
    currentOnboardingStep++;
    
    if (currentOnboardingStep <= 3) {
      const nextStepEl = document.getElementById(`onboarding-step-${currentOnboardingStep}`);
      if (nextStepEl) nextStepEl.style.display = 'block';
      if (currentOnboardingStep === 3) {
        document.getElementById('onboarding-next').innerText = 'Launch OS';
      }
    } else {
      modal.classList.remove('open');
      localStorage.setItem('aether_onboarded', 'true');
      awardXP(20);
      showToast('System online! +20 XP awarded.', 'success');
    }
  });
}

// Swipeable Flashcards
function initSwipeableFlashcards() {
  const cardElement = DOM.studyCardElement;
  let startX = 0;
  let currentX = 0;
  let isDragging = false;

  const handleDragStart = (e) => {
    isDragging = true;
    startX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
    cardElement.style.transition = 'none';
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    currentX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
    const diffX = currentX - startX;
    cardElement.style.transform = `translateX(${diffX}px) rotate(${diffX * 0.08}deg) ${cardElement.classList.contains('flipped') ? 'rotateY(180deg)' : ''}`;
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    const diffX = currentX - startX;

    cardElement.style.transition = 'transform 0.4s ease';

    if (diffX > 100) {
      cardElement.style.transform = `translateX(300px) rotate(20deg) opacity(0)`;
      setTimeout(() => {
        if (currentCardIdx > 0) {
          currentCardIdx--;
          renderFlashcard();
        } else {
          cardElement.style.transform = cardElement.classList.contains('flipped') ? 'rotateY(180deg)' : '';
        }
      }, 100);
    } else if (diffX < -100) {
      cardElement.style.transform = `translateX(-300px) rotate(-20deg) opacity(0)`;
      setTimeout(() => {
        if (currentCardIdx < activeFlashcards.length - 1) {
          currentCardIdx++;
          renderFlashcard();
        } else {
          awardXP(15);
          showToast('Deck review completed! +15 XP rewarded.', 'success');
          DOM.flashcardsModal.classList.remove('open');
        }
      }, 100);
    } else {
      cardElement.style.transform = cardElement.classList.contains('flipped') ? 'rotateY(180deg)' : '';
    }
  };

  cardElement.addEventListener('mousedown', handleDragStart);
  window.addEventListener('mousemove', handleDragMove);
  window.addEventListener('mouseup', handleDragEnd);

  cardElement.addEventListener('touchstart', handleDragStart);
  cardElement.addEventListener('touchmove', handleDragMove);
  cardElement.addEventListener('touchend', handleDragEnd);
}

// App Entrypoint
window.addEventListener('DOMContentLoaded', () => {
  initStudySession();
  initEventBindings();
  initOnboarding();
  initSwipeableFlashcards();
  
  CosmosBackground.init();
  CameraEngine.init();
  SpatialTilt.init();
  ConfettiEngine.init();
  DiagramSimulator.init();
  injectLearningModeSelector();
  initMascotBlinks();

  // Load default landing module
  generateTopicRoadmap('Orbital Mechanics');
});
