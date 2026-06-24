import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Line, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import CanvasZoomController from './CanvasZoomController';

const DOMAIN_COLORS: Record<string, string> = {
  ai: '#DFACA4', // Pastel Blush Peach
  physics: '#99B2B7', // Soft Slate Blue
  biology: '#8F9E8B', // Forest Sage Green
  cs: '#A39BB0', // Pastel Lavender
  chemistry: '#A9C3B6', // Light Sage
  math: '#CBA07A', // Cozy Warm Caramel
  generic: '#BDB7AB' // Linen Stone
};

const Node = ({ node, position, isSelected, onClick, color, selectedColor, labelClass }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.0008;
    }
  });

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onClick(node.id); }}>
      <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.1}>
        <Sphere ref={meshRef} args={[isSelected ? 0.52 : 0.36, 32, 32]}>
          <meshStandardMaterial 
            color={isSelected ? selectedColor : color} 
            roughness={0.9}
            metalness={0.02}
          />
        </Sphere>
      </Float>
      
      <Html position={[0, -0.9, 0]} center className="pointer-events-none">
        <div className={`px-2 py-0.5 rounded text-[9px] font-space font-bold border transition-all select-none whitespace-nowrap ${labelClass}`}>
          {node.label || node.title}
        </div>
      </Html>
    </group>
  );
};

export default function Network3D({ domain, data }: { domain: string, data: any }) {
  const store = useStore();
  const isGalaxy = store.activeTheme === 'galaxy';

  const themeColor = isGalaxy ? '#8A7FC9' : (DOMAIN_COLORS[domain] || DOMAIN_COLORS.generic);
  const nodeColor = isGalaxy ? '#FFFDF9' : themeColor;
  const selectedNodeColor = isGalaxy ? '#F5D66F' : '#F5EFE4';

  const { nodes, edges } = useMemo(() => {
    if (!data?.nodes || data.nodes.length === 0) return { nodes: [], edges: [] };
    
    const ns: any[] = [];
    const es: any[] = [];
    
    const radius = 5;
    data.nodes.forEach((node: any, i: number) => {
      const angle = (i / data.nodes.length) * Math.PI * 2;
      const pos = [Math.cos(angle) * radius, (Math.random() - 0.5) * 1.5, Math.sin(angle) * radius];
      ns.push({ ...node, position: pos });
    });
    
    data.edges?.forEach((edge: any) => {
      const srcNode = ns.find(n => n.id === edge.source);
      const tgtNode = ns.find(n => n.id === edge.target);
      if (srcNode && tgtNode) {
        es.push([srcNode.position, tgtNode.position]);
      }
    });
    
    return { nodes: ns, edges: es };
  }, [data]);

  return (
    <Canvas camera={{ position: [0, 4, 11], fov: 45 }}>
      <CanvasZoomController />
      <color attach="background" args={['transparent']} />
      <ambientLight intensity={isGalaxy ? 0.75 : 0.6} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color={isGalaxy ? '#FFFDE0' : themeColor} />
      
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        autoRotate={!store.activeNodeId}
        autoRotateSpeed={0.25}
        maxDistance={25}
        minDistance={4}
      />
      
      {edges.map((edge, i) => (
        <Line 
          key={i}
          points={edge}
          color={isGalaxy ? '#8A7FC9' : '#CBA07A'}
          lineWidth={1.6}
          transparent
          opacity={isGalaxy ? 0.65 : 0.5}
        />
      ))}
      
      {nodes.map((n, i) => {
        const isSelected = store.activeNodeId === n.id;
        let labelClass = isSelected
          ? 'bg-amber-400/20 text-[#4A3B32] border-amber-400/40 shadow-sm scale-105'
          : 'bg-white/95 text-[#7A6B5E] border-[#EBE5D9]';
          
        if (isGalaxy) {
          labelClass = isSelected
            ? 'bg-[#F5D66F]/20 text-[#3B316E] border-[#F5D66F]/50 shadow-sm scale-105 font-bold'
            : 'bg-white/95 text-[#6458A3] border-[#D1C9FF]';
        }

        return (
          <Node 
            key={i} 
            node={n} 
            position={n.position} 
            isSelected={isSelected}
            onClick={(id: string) => store.loadNodeDetails(id, n.label || n.title)}
            color={nodeColor}
            selectedColor={selectedNodeColor}
            labelClass={labelClass}
          />
        );
      })}
    </Canvas>
  );
}
