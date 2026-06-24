import React, { useRef, useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Pencil, Move, StickyNote, Type, Download, Trash } from 'lucide-react';

interface Sticky {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface TextItem {
  id: string;
  x: number;
  y: number;
  text: string;
}

export default function Whiteboard() {
  const addToast = useStore((state) => state.addToast);
  const awardXP = useStore((state) => state.awardXP);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [tool, setTool] = useState<'select' | 'draw' | 'note' | 'text'>('select');
  const [color, setColor] = useState('#e5e5e5');
  const [brushSize, setBrushSize] = useState(3);
  
  // Viewport transforms for infinite panning
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<any[]>([]); // cache drawn lines
  
  // Interactive nodes state
  const [stickies, setStickies] = useState<Sticky[]>([
    { id: '1', x: 100, y: 80, text: 'Brainstorm: Double-click to customize this sticky note.', color: 'rgba(100, 116, 139, 0.2)' },
    { id: '2', x: 300, y: 150, text: 'Drafting: Map key equations or system architectures here.', color: 'rgba(148, 163, 184, 0.2)' }
  ]);
  const [texts, setTexts] = useState<TextItem[]>([]);

  // Dragging elements state
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragType, setDragType] = useState<'note' | 'text' | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Canvas resize and initial rendering
  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  useEffect(() => {
    drawAllStrokes();
  }, [strokes, panX, panY]);

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      drawAllStrokes();
    }
  };

  const drawAllStrokes = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw all cached strokes with pan offsets applied
    strokes.forEach(stroke => {
      if (stroke.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      const p0 = stroke.points[0];
      ctx.moveTo(p0.x + panX, p0.y + panY);
      
      for (let i = 1; i < stroke.points.length; i++) {
        const p = stroke.points[i];
        ctx.lineTo(p.x + panX, p.y + panY);
      }
      ctx.stroke();
    });
  };

  // Mousedown logic
  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (tool === 'select') {
      setIsPanning(true);
      setStartPan({ x: e.clientX - panX, y: e.clientY - panY });
    } else if (tool === 'draw') {
      setIsDrawing(true);
      const newStroke = {
        color,
        size: brushSize,
        points: [{ x: mouseX - panX, y: mouseY - panY }]
      };
      setStrokes([...strokes, newStroke]);
    } else if (tool === 'note') {
      const newNote: Sticky = {
        id: Math.random().toString(36).substring(2, 9),
        x: mouseX - panX - 80,
        y: mouseY - panY - 80,
        text: 'New Sticky Note (double-click to edit)',
        color: ['rgba(59,130,246,0.15)', 'rgba(99,102,241,0.15)', 'rgba(245,158,11,0.15)', 'rgba(16,185,129,0.15)'][Math.floor(Math.random() * 4)]
      };
      setStickies([...stickies, newNote]);
      setTool('select');
      awardXP(5);
    } else if (tool === 'text') {
      const newTxt: TextItem = {
        id: Math.random().toString(36).substring(2, 9),
        x: mouseX - panX,
        y: mouseY - panY,
        text: 'Editable Text Area'
      };
      setTexts([...texts, newTxt]);
      setTool('select');
      awardXP(5);
    }
  };

  // Mousemove logic
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (isPanning && tool === 'select') {
      setPanX(e.clientX - startPan.x);
      setPanY(e.clientY - startPan.y);
    } else if (isDrawing && tool === 'draw') {
      const updatedStrokes = [...strokes];
      const activeStroke = updatedStrokes[updatedStrokes.length - 1];
      if (activeStroke) {
        activeStroke.points.push({ x: mouseX - panX, y: mouseY - panY });
        setStrokes(updatedStrokes);
      }
    } else if (activeDragId && dragType) {
      const targetX = mouseX - panX - dragOffset.x;
      const targetY = mouseY - panY - dragOffset.y;

      if (dragType === 'note') {
        setStickies(stickies.map(s => s.id === activeDragId ? { ...s, x: targetX, y: targetY } : s));
      } else {
        setTexts(texts.map(t => t.id === activeDragId ? { ...t, x: targetX, y: targetY } : t));
      }
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setIsDrawing(false);
    setActiveDragId(null);
    setDragType(null);
  };

  const startDragElement = (e: React.MouseEvent, id: string, type: 'note' | 'text') => {
    e.stopPropagation();
    setActiveDragId(id);
    setDragType(type);
    
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleTextChange = (id: string, text: string, type: 'note' | 'text') => {
    if (type === 'note') {
      setStickies(stickies.map(s => s.id === id ? { ...s, text } : s));
    } else {
      setTexts(texts.map(t => t.id === id ? { ...t, text } : t));
    }
  };

  const deleteElement = (id: string, type: 'note' | 'text') => {
    if (type === 'note') {
      setStickies(stickies.filter(s => s.id !== id));
    } else {
      setTexts(texts.filter(t => t.id !== id));
    }
  };

  const clearCanvas = () => {
    setStrokes([]);
    setStickies([]);
    setTexts([]);
    addToast('Whiteboard cleared!', 'info');
  };

  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0E1117';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = panX % 30; x < exportCanvas.width; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, exportCanvas.height); ctx.stroke();
    }
    for (let y = panY % 30; y < exportCanvas.height; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(exportCanvas.width, y); ctx.stroke();
    }

    strokes.forEach(stroke => {
      if (stroke.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.moveTo(stroke.points[0].x + panX, stroke.points[0].y + panY);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x + panX, stroke.points[i].y + panY);
      }
      ctx.stroke();
    });

    stickies.forEach(note => {
      const x = note.x + panX;
      const y = note.y + panY;
      
      ctx.fillStyle = note.color.replace('rgba', 'rgb').replace('0.15', '1.0');
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      
      ctx.beginPath();
      ctx.roundRect(x, y, 160, 110, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '11px Inter';
      
      const words = note.text.split(' ');
      let line = '';
      let lineY = y + 20;
      
      words.forEach(word => {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > 140) {
          ctx.fillText(line, x + 10, lineY);
          line = word + ' ';
          lineY += 15;
        } else {
          line = testLine;
        }
      });
      ctx.fillText(line, x + 10, lineY);
    });

    const dataUrl = exportCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'aetherlearn-whiteboard.png';
    link.href = dataUrl;
    link.click();
    addToast('Whiteboard exported as PNG!', 'success');
    awardXP(10);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0E1117]">
      {/* Top Floating Whiteboard controls */}
      <div className="flex items-center justify-between p-3 border-b border-white/5 bg-[#090B0E] z-10 shrink-0">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setTool('select')}
            className={`p-2 rounded-lg transition-all ${tool === 'select' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Pan / Select"
          >
            <Move size={14} />
          </button>
          
          <button 
            onClick={() => setTool('draw')}
            className={`p-2 rounded-lg transition-all ${tool === 'draw' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Draw Brush"
          >
            <Pencil size={14} />
          </button>

          <button 
            onClick={() => setTool('note')}
            className={`p-2 rounded-lg transition-all ${tool === 'note' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Place Sticky"
          >
            <StickyNote size={14} />
          </button>

          <button 
            onClick={() => setTool('text')}
            className={`p-2 rounded-lg transition-all ${tool === 'text' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Place Text"
          >
            <Type size={14} />
          </button>
        </div>

        {/* Color picker and sizes */}
        {tool === 'draw' && (
          <div className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
            <div className="flex items-center gap-1.5">
              {['#e5e5e5', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#6366f1'].map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className="w-4 h-4 rounded-full border border-white/20 transition-transform cursor-pointer"
                  style={{ backgroundColor: c, transform: color === c ? 'scale(1.25)' : 'none' }}
                />
              ))}
            </div>
            <input 
              type="range" 
              min="1" 
              max="15" 
              value={brushSize} 
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-16 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <button 
            onClick={exportImage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs font-semibold hover:bg-white/10 transition-all cursor-pointer"
            title="Export PNG"
          >
            <Download size={12} /> Export Board
          </button>

          <button 
            onClick={clearCanvas}
            className="p-2 rounded-lg text-slate-400 hover:text-[#ef4444] hover:bg-[#ef4444]/10 border border-transparent transition-all cursor-pointer"
            title="Clear Board"
          >
            <Trash size={14} />
          </button>
        </div>
      </div>

      {/* Infinite Canvas Container */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden select-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1.2px, transparent 1.2px)',
          backgroundSize: '30px 30px',
          backgroundPosition: `${panX}px ${panY}px`
        }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="absolute inset-0 z-0 block animate-fade-in"
          style={{ cursor: tool === 'select' ? (isPanning ? 'grabbing' : 'grab') : 'crosshair' }}
        />

        {stickies.map((note) => (
          <div
            key={note.id}
            onMouseDown={(e) => startDragElement(e, note.id, 'note')}
            style={{ 
              left: note.x + panX, 
              top: note.y + panY,
              backgroundColor: note.color,
            }}
            className="absolute w-40 h-28 p-2.5 rounded-lg border border-white/10 text-white shadow-lg cursor-move select-none flex flex-col justify-between backdrop-blur-md group"
          >
            <textarea
              value={note.text}
              onChange={(e) => handleTextChange(note.id, e.target.value, 'note')}
              className="w-full flex-1 bg-transparent border-none outline-none resize-none text-xs leading-relaxed text-white/90 placeholder-white/40 font-main"
              placeholder="Type note content..."
            />
            <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => deleteElement(note.id, 'note')}
                className="text-white/40 hover:text-white p-1 rounded transition-colors cursor-pointer"
              >
                <Trash size={10} />
              </button>
            </div>
          </div>
        ))}

        {texts.map((txt) => (
          <div
            key={txt.id}
            onMouseDown={(e) => startDragElement(e, txt.id, 'text')}
            style={{ 
              left: txt.x + panX, 
              top: txt.y + panY,
            }}
            className="absolute p-1 cursor-move select-none group border border-transparent hover:border-white/10 hover:bg-white/5 rounded-lg min-w-[80px]"
          >
            <input
              type="text"
              value={txt.text}
              onChange={(e) => handleTextChange(txt.id, e.target.value, 'text')}
              className="bg-transparent border-none outline-none text-sm font-semibold text-slate-200 w-full placeholder-white/30"
              placeholder="Type text..."
            />
            <button 
              onClick={() => deleteElement(txt.id, 'text')}
              className="absolute -right-6 top-1/2 -translate-y-1/2 text-white/40 hover:text-[#ef4444] p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Trash size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
