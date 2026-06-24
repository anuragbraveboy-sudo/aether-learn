import React, { useRef, useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Play, Pause, Hammer, Search, Trash } from 'lucide-react';
import ConfettiEngine from './ConfettiHelper';

interface Planet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Node {
  id: string;
  layer: number;
  x: number;
  y: number;
  r: number;
  color: string;
  pulseGlow: number;
}

interface Connection {
  source: Node;
  target: Node;
  weight: number;
}

interface Pulse {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  targetNode: Node;
}

interface Block {
  id: number;
  label: string;
  hash: string;
  prevHash: string;
  state: 'mined' | 'unmined' | 'mining';
}

interface BSTNode {
  val: number;
  x: number;
  y: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

export default function InteractiveDiagrams({ mode }: { mode: 'orbits' | 'neural' | 'blockchain' | 'bst' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const awardXP = useStore((state) => state.awardXP);
  const addToast = useStore((state) => state.addToast);

  // Orbits state
  const [orbitIsPaused, setOrbitIsPaused] = useState(false);
  
  // Blockchain state
  const [blocks, setBlocks] = useState<Block[]>([
    { id: 1, label: 'Block #1', hash: '0000bf78', prevHash: '00000000', state: 'mined' },
    { id: 2, label: 'Block #2', hash: '0000ea3c', prevHash: '0000bf78', state: 'mined' },
    { id: 3, label: 'Block #3', hash: '????????', prevHash: '0000ea3c', state: 'unmined' }
  ]);
  const [isMining, setIsMining] = useState(false);
  const [miningProgress, setMiningProgress] = useState(0);

  // BST state
  const [bstSearchVal, setBstSearchVal] = useState('');
  const [bstSearchPath, setBstSearchPath] = useState<number[]>([]);
  const [bstActiveIndex, setBstActiveIndex] = useState(-1);

  // Core drawing references
  const simRef = useRef<{
    animationFrameId: number | null;
    planets: Planet[];
    nnNodes: Node[];
    nnConnections: Connection[];
    nnPulses: Pulse[];
    bstRoot: BSTNode | null;
  }>({
    animationFrameId: null,
    planets: [],
    nnNodes: [],
    nnConnections: [],
    nnPulses: [],
    bstRoot: null
  });

  const star = { x: 170, y: 100, mass: 14000, r: 8, color: '#f59e0b' };

  // Setup loop depending on active mode
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas
    const rect = canvas.parentElement?.getBoundingClientRect();
    canvas.width = rect?.width || 340;
    canvas.height = 200;
    star.x = canvas.width / 2;
    star.y = canvas.height / 2;

    // Setup initial data based on mode
    setupInitialData(canvas.width, canvas.height);

    // Run animation loop
    let frameId: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (mode === 'orbits') {
        updateAndDrawOrbits(ctx);
      } else if (mode === 'neural') {
        updateAndDrawNeural(ctx);
      } else if (mode === 'blockchain') {
        drawBlockchain(ctx, canvas.width, canvas.height);
      } else if (mode === 'bst') {
        drawBST(ctx, canvas.width, canvas.height);
      }
      frameId = requestAnimationFrame(render);
    };
    frameId = requestAnimationFrame(render);
    simRef.current.animationFrameId = frameId;

    return () => {
      if (simRef.current.animationFrameId) {
        cancelAnimationFrame(simRef.current.animationFrameId);
      }
    };
  }, [mode, orbitIsPaused, blocks, isMining, miningProgress, bstSearchPath, bstActiveIndex]);

  const setupInitialData = (width: number, height: number) => {
    // 1. Orbits data
    simRef.current.planets = [
      {
        x: width / 2,
        y: height / 2 - 50,
        vx: 5.8,
        vy: 0,
        r: 4,
        color: '#3b82f6',
        trail: []
      }
    ];

    // 2. Neural data
    const nnNodes: Node[] = [];
    const nnConnections: Connection[] = [];
    const layers = [3, 4, 2];
    const spacingX = width / (layers.length + 1);

    layers.forEach((layerCount, lIdx) => {
      const spacingY = height / (layerCount + 1);
      for (let nIdx = 0; nIdx < layerCount; nIdx++) {
        nnNodes.push({
          id: `l${lIdx}_n${nIdx}`,
          layer: lIdx,
          x: spacingX * (lIdx + 1),
          y: spacingY * (nIdx + 1),
          r: 5,
          color: lIdx === 0 ? '#3b82f6' : (lIdx === 1 ? '#6366f1' : '#10b981'),
          pulseGlow: 0
        });
      }
    });

    for (let i = 0; i < nnNodes.length; i++) {
      for (let j = 0; j < nnNodes.length; j++) {
        const n1 = nnNodes[i];
        const n2 = nnNodes[j];
        if (n2.layer === n1.layer + 1) {
          nnConnections.push({ source: n1, target: n2, weight: Math.random() });
        }
      }
    }
    simRef.current.nnNodes = nnNodes;
    simRef.current.nnConnections = nnConnections;
    simRef.current.nnPulses = [];

    // 3. BST data
    simRef.current.bstRoot = {
      val: 50, x: width / 2, y: 35,
      left: {
        val: 30, x: width / 2 - 55, y: 85,
        left: { val: 20, x: width / 2 - 85, y: 145, left: null, right: null },
        right: { val: 40, x: width / 2 - 25, y: 145, left: null, right: null }
      },
      right: {
        val: 70, x: width / 2 + 55, y: 85,
        left: { val: 60, x: width / 2 + 25, y: 145, left: null, right: null },
        right: { val: 80, x: width / 2 + 85, y: 145, left: null, right: null }
      }
    };
  };

  // 1. ORBITS SIMULATION DRAWINGS
  const updateAndDrawOrbits = (ctx: CanvasRenderingContext2D) => {
    // Draw star (sun) core in a matte flat color (no neon glow gradients)
    ctx.fillStyle = star.color;
    ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill();

    // Draw orbital guidelines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(star.x, star.y, 50, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(star.x, star.y, 80, 0, Math.PI * 2); ctx.stroke();

    // Update planets
    const G = 0.12;
    simRef.current.planets.forEach((p, idx) => {
      if (!orbitIsPaused) {
        const dx = star.x - p.x;
        const dy = star.y - p.y;
        const distSqr = dx * dx + dy * dy;
        const dist = Math.sqrt(distSqr);

        if (dist < star.r + p.r) {
          // crashed
          simRef.current.planets.splice(idx, 1);
          addToast('Satellite absorbed by gravity field!', 'warning');
          return;
        }

        const force = (G * star.mass) / distSqr;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
        p.x += p.vx * 0.35;
        p.y += p.vy * 0.35;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 45) p.trail.shift();
      }

      // Draw trail
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let i = 1; i < p.trail.length; i++) {
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
        }
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.0;
        ctx.globalAlpha = 0.2;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      // Draw planet
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (mode === 'orbits') {
      const dx = clickX - star.x;
      const dy = clickY - star.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 15) return;

      const speed = Math.sqrt((0.12 * star.mass) / dist);
      const vx = (-dy / dist) * speed;
      const vy = (dx / dist) * speed;

      simRef.current.planets.push({
        x: clickX,
        y: clickY,
        vx,
        vy,
        r: Math.random() * 2 + 2.5,
        color: ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#94a3b8'][Math.floor(Math.random() * 5)],
        trail: []
      });
      awardXP(4);
    } else if (mode === 'neural') {
      // Check if clicked input nodes
      simRef.current.nnNodes.forEach(node => {
        if (node.layer === 0) {
          const dist = Math.sqrt((clickX - node.x) ** 2 + (clickY - node.y) ** 2);
          if (dist < node.r + 5) {
            fireNeuralPulse(node);
          }
        }
      });
    }
  };

  // 2. MACHINE LEARNING SYNAPSE PULSES
  const fireNeuralPulse = (startNode: Node) => {
    const nextLayer = simRef.current.nnNodes.filter(n => n.layer === 1);
    nextLayer.forEach(target => {
      simRef.current.nnPulses.push({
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
    startNode.pulseGlow = 1.0;
    awardXP(3);
  };

  const updateAndDrawNeural = (ctx: CanvasRenderingContext2D) => {
    // Draw weights
    simRef.current.nnConnections.forEach(c => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = c.weight * 1.5;
      ctx.beginPath(); ctx.moveTo(c.source.x, c.source.y); ctx.lineTo(c.target.x, c.target.y); ctx.stroke();
    });

    // Update pulses
    for (let i = simRef.current.nnPulses.length - 1; i >= 0; i--) {
      const p = simRef.current.nnPulses[i];
      p.progress += p.speed;
      p.x = p.startX + (p.targetX - p.startX) * p.progress;
      p.y = p.startY + (p.targetY - p.startY) * p.progress;

      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();

      if (p.progress >= 1.0) {
        const target = p.targetNode;
        target.pulseGlow = 1.0;

        if (target.layer === 1) {
          const outputNodes = simRef.current.nnNodes.filter(n => n.layer === 2);
          outputNodes.forEach(out => {
            simRef.current.nnPulses.push({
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
        simRef.current.nnPulses.splice(i, 1);
      }
    }

    // Draw nodes
    simRef.current.nnNodes.forEach(node => {
      if (node.pulseGlow > 0) {
        node.pulseGlow -= 0.04;
        ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        ctx.beginPath(); ctx.arc(node.x, node.y, node.r * (1 + node.pulseGlow * 1.2), 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = node.color;
      ctx.beginPath(); ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  };

  // 3. BLOCKCHAIN MINER POW SIMULATION
  const mineBlock = () => {
    if (isMining) return;
    setIsMining(true);
    setMiningProgress(0);
    
    setBlocks(blocks.map(b => b.id === 3 ? { ...b, state: 'mining' } : b));

    const interval = setInterval(() => {
      setMiningProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setBlocks(blocks.map(b => b.id === 3 ? { ...b, state: 'mined', hash: '0000a6e3' } : b));
          setIsMining(false);
          ConfettiEngine.burst();
          awardXP(50);
          addToast('Block sealed! Blockchain consensus verified.', 'success');
          return 100;
        }
        return p + 2;
      });
    }, 50);
  };

  const drawBlockchain = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const spacingX = width / 4;
    const boxW = 60;
    const boxH = 48;
    const boxY = height / 2 - boxH / 2;

    blocks.forEach((block, idx) => {
      const boxX = spacingX * (idx + 0.5) - boxW / 2;

      // Draw linking lines
      if (idx < blocks.length - 1) {
        const nextX = spacingX * (idx + 1.5) - boxW / 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 2]);
        ctx.beginPath(); ctx.moveTo(boxX + boxW, boxY + boxH / 2); ctx.lineTo(nextX, boxY + boxH / 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      let strokeColor = 'rgba(255, 255, 255, 0.1)';
      let fillStyle = 'rgba(255, 255, 255, 0.02)';

      if (block.state === 'mined') {
        strokeColor = 'rgba(16, 185, 129, 0.5)';
        fillStyle = 'rgba(16, 185, 129, 0.05)';
      } else if (block.state === 'mining') {
        strokeColor = 'rgba(245, 158, 11, 0.5)';
        fillStyle = 'rgba(245, 158, 11, 0.05)';
      }

      ctx.fillStyle = fillStyle;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, boxH, 8); ctx.fill(); ctx.stroke();

      ctx.font = 'bold 8px Inter';
      ctx.fillStyle = '#fff';
      ctx.fillText(block.label, boxX + 6, boxY + 12);

      ctx.font = '6px Inter';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`Hash: ${block.hash}`, boxX + 6, boxY + 26);
      ctx.fillText(`Prev: ${block.prevHash}`, boxX + 6, boxY + 36);

      if (block.id === 3 && block.state === 'mining') {
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 7px Inter';
        ctx.fillText(`MINING: ${Math.floor(miningProgress)}%`, boxX + 4, boxY + boxH + 11);
      }
    });
  };

  // 4. BST SEARCH TRACER
  const searchBST = (val: number) => {
    const path: number[] = [];
    let curr = simRef.current.bstRoot;
    while (curr) {
      path.push(curr.val);
      if (val === curr.val) break;
      else if (val < curr.val) curr = curr.left;
      else curr = curr.right;
    }

    setBstSearchPath(path);
    setBstActiveIndex(0);

    const interval = setInterval(() => {
      setBstActiveIndex(idx => {
        if (idx < path.length - 1) {
          awardXP(3);
          return idx + 1;
        } else {
          clearInterval(interval);
          const found = path[path.length - 1] === val;
          if (found) {
            addToast(`BST target Node ${val} located!`, 'success');
            awardXP(10);
          } else {
            addToast(`Node ${val} not found in BST hierarchy.`, 'warning');
          }
          return idx;
        }
      });
    }, 800);
  };

  const drawBST = (ctx: CanvasRenderingContext2D, _width: number, _height: number) => {
    drawBSTNode(ctx, simRef.current.bstRoot);
  };

  const drawBSTNode = (ctx: CanvasRenderingContext2D, node: BSTNode | null) => {
    if (!node) return;

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    if (node.left) {
      ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.lineTo(node.left.x, node.left.y); ctx.stroke();
      drawBSTNode(ctx, node.left);
    }
    if (node.right) {
      ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.lineTo(node.right.x, node.right.y); ctx.stroke();
      drawBSTNode(ctx, node.right);
    }

    const pathIdx = bstSearchPath.indexOf(node.val);
    let fill = 'rgba(255, 255, 255, 0.02)';
    let stroke = 'rgba(255, 255, 255, 0.08)';

    if (pathIdx !== -1 && pathIdx <= bstActiveIndex) {
      if (node.val === parseInt(bstSearchVal)) {
        fill = 'rgba(16, 185, 129, 0.15)';
        stroke = '#10b981';
      } else {
        fill = 'rgba(59, 130, 246, 0.15)';
        stroke = '#3b82f6';
      }
    }

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(node.x, node.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.font = 'bold 7px Inter';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.val.toString(), node.x, node.y);
    ctx.textAlign = 'left'; // reset text align
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="relative rounded-lg border border-white/5 bg-[#090B0E]/60 h-[200px] overflow-hidden">
        <canvas 
          ref={canvasRef} 
          onMouseDown={handleCanvasClick}
          className="absolute inset-0 block cursor-pointer"
        />

        {/* Blockchain Mining Button overlay */}
        {mode === 'blockchain' && (
          <div className="absolute top-2 right-2 z-10 flex gap-2">
            <button 
              onClick={mineBlock}
              disabled={isMining}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[9px] font-bold tracking-wider transition-all cursor-pointer ${
                isMining 
                  ? 'border-amber-500/20 bg-amber-500/10 text-amber-500 cursor-not-allowed'
                  : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-slate-900'
              }`}
            >
              <Hammer size={10} /> Mine Block
            </button>
          </div>
        )}

        {/* BST Search Node input overlay */}
        {mode === 'bst' && (
          <div className="absolute bottom-2 left-2 right-2 z-10 flex gap-2">
            <input 
              type="number" 
              placeholder="Search key (e.g. 60)..."
              value={bstSearchVal}
              onChange={(e) => setBstSearchVal(e.target.value)}
              className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1 text-[10px] text-white outline-none"
            />
            <button 
              onClick={() => {
                const val = parseInt(bstSearchVal);
                if (!isNaN(val)) searchBST(val);
              }}
              className="flex items-center gap-1 px-3 py-1 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 font-bold text-[9px] hover:bg-blue-500 hover:text-white transition-all cursor-pointer"
            >
              <Search size={10} /> Search
            </button>
          </div>
        )}

        {/* Orbits sandbox controls overlay */}
        {mode === 'orbits' && (
          <div className="absolute top-2 right-2 z-10 flex gap-1.5">
            <button 
              onClick={() => setOrbitIsPaused(!orbitIsPaused)}
              className="p-1.5 rounded-lg border border-white/10 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              {orbitIsPaused ? <Play size={10} /> : <Pause size={10} />}
            </button>
            
            <button 
              onClick={() => {
                simRef.current.planets = [];
                addToast('Planets reset!', 'info');
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-500/20 bg-slate-900 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-[8.5px] font-bold cursor-pointer"
            >
              <Trash size={9} /> Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
