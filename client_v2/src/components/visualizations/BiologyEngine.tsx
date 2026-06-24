import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import CanvasZoomController from './CanvasZoomController';

const Node = ({ node, position, isSelected, onClick, isGalaxy }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.0008;
    }
  });

  const nodeColor = isGalaxy ? '#FFFDF9' : '#8F9E8B';
  const selectedNodeColor = isGalaxy ? '#F5D66F' : '#F5EFE4';
  
  let labelClass = isSelected
    ? 'bg-amber-400/20 text-[#4A3B32] border-amber-400/40 shadow-sm scale-105'
    : 'bg-white/95 text-[#7A6B5E] border-[#EBE5D9]';
    
  if (isGalaxy) {
    labelClass = isSelected
      ? 'bg-[#F5D66F]/20 text-[#3B316E] border-[#F5D66F]/50 shadow-sm scale-105 font-bold'
      : 'bg-white/95 text-[#6458A3] border-[#D1C9FF]';
  }

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onClick(node.id, node.label || node.title); }}>
      <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.1}>
        <Sphere ref={meshRef} args={[isSelected ? 0.48 : 0.35, 32, 32]}>
          <meshStandardMaterial 
            color={isSelected ? selectedNodeColor : nodeColor} 
            roughness={0.9}
            metalness={0.02}
          />
        </Sphere>
      </Float>
      
      <Html position={[0, -0.8, 0]} center className="pointer-events-none">
        <div className={`px-2 py-0.5 rounded text-[9px] font-space font-bold border transition-all select-none whitespace-nowrap ${labelClass}`}>
          {node.label || node.title}
        </div>
      </Html>
    </group>
  );
};

function DnaHelix({ nodes, points1, points2, rungs, activeNodeId, onNodeClick, isGalaxy }: any) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.003;
    }
  });

  const strand1Color = isGalaxy ? '#8A7FC9' : '#CBA07A';
  const strand2Color = isGalaxy ? '#D1C9FF' : '#CBA07A';
  const rungColor = isGalaxy ? '#D1C9FF' : '#DBC0A5';

  return (
    <group ref={groupRef}>
      <Line points={points1} color={strand1Color} lineWidth={1.8} opacity={isGalaxy ? 0.65 : 0.65} transparent />
      <Line points={points2} color={strand2Color} lineWidth={1.8} opacity={isGalaxy ? 0.65 : 0.65} transparent />
      
      {rungs.map((rung: any, i: number) => (
        <Line key={i} points={rung} color={rungColor} lineWidth={1.2} opacity={isGalaxy ? 0.45 : 0.55} transparent />
      ))}

      {nodes.map((n: any, i: number) => (
        <Node 
          key={i} 
          node={n} 
          position={n.position} 
          isSelected={activeNodeId === n.id}
          onClick={onNodeClick}
          isGalaxy={isGalaxy}
        />
      ))}
    </group>
  );
}

export default function BiologyEngine({ data }: { data: any }) {
  const store = useStore();
  const isGalaxy = store.activeTheme === 'galaxy';
  
  const { nodes, points1, points2, rungs } = useMemo(() => {
    const p1: THREE.Vector3[] = [];
    const p2: THREE.Vector3[] = [];
    const r: [THREE.Vector3, THREE.Vector3][] = [];
    const numPairs = 24;
    const height = 10;
    
    // Draw the full helical background strands
    for (let i = 0; i < numPairs; i++) {
      const y = (i / numPairs) * height - height / 2;
      const angle = i * 0.5;
      
      const v1 = new THREE.Vector3(Math.cos(angle) * 1.8, y, Math.sin(angle) * 1.8);
      const v2 = new THREE.Vector3(Math.cos(angle + Math.PI) * 1.8, y, Math.sin(angle + Math.PI) * 1.8);
      
      p1.push(v1);
      p2.push(v2);
      r.push([v1, v2]);
    }

    if (!data?.nodes || data.nodes.length === 0) {
      return { nodes: [], points1: p1, points2: p2, rungs: r };
    }

    // Place the concept nodes along the helix Y axis
    const ns = data.nodes.map((node: any, idx: number) => {
      // Scale positions to align with the double helix helix bounds
      const fraction = idx / (data.nodes.length || 1);
      const y = fraction * height - height / 2 + 1.0;
      const angle = (fraction * height * 0.5 * numPairs / height) * 0.5;
      
      // Place node alternating on left or right strand
      const useStrand2 = idx % 2 === 1;
      const phase = useStrand2 ? Math.PI : 0;
      const pos = [Math.cos(angle + phase) * 1.8, y, Math.sin(angle + phase) * 1.8];
      
      return { ...node, position: pos };
    });

    return { nodes: ns, points1: p1, points2: p2, rungs: r };
  }, [data]);

  return (
    <Canvas camera={{ position: [0, 0, 12] }}>
      <CanvasZoomController />
      <ambientLight intensity={isGalaxy ? 0.75 : 0.6} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color={isGalaxy ? '#F5D66F' : '#8F9E8B'} />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <DnaHelix 
        nodes={nodes} 
        points1={points1} 
        points2={points2} 
        rungs={rungs} 
        activeNodeId={store.activeNodeId}
        onNodeClick={(id: string, label: string) => store.loadNodeDetails(id, label)}
        isGalaxy={isGalaxy}
      />
    </Canvas>
  );
}
