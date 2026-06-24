import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import CanvasZoomController from './CanvasZoomController';

const Node = ({ node, position, isSelected, onClick, isCenter, isGalaxy }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.0008;
    }
  });

  const colorChem = isGalaxy ? '#FFFDF9' : '#A9C3B6';
  const colorOuter = isGalaxy ? '#D1C9FF' : '#8F9E8B';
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
        <Sphere ref={meshRef} args={[isSelected ? 0.58 : (isCenter ? 0.46 : 0.35), 32, 32]}>
          <meshStandardMaterial 
            color={isSelected ? selectedNodeColor : (isCenter ? colorChem : colorOuter)} 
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

function Molecule({ nodes, bonds, activeNodeId, onNodeClick, isGalaxy }: any) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.x += 0.002;
      groupRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      {bonds.map((bond: any, i: number) => (
        <Line key={i} points={bond} color={isGalaxy ? '#8A7FC9' : '#CBA07A'} lineWidth={2.2} transparent opacity={isGalaxy ? 0.7 : 0.65} />
      ))}
      {nodes.map((n: any, i: number) => (
        <Node 
          key={i} 
          node={n} 
          position={n.position} 
          isSelected={activeNodeId === n.id}
          onClick={onNodeClick}
          isCenter={i === 0}
          isGalaxy={isGalaxy}
        />
      ))}
    </group>
  );
}

export default function ChemistryEngine({ data }: { data: any }) {
  const store = useStore();

  const { nodes, bonds } = useMemo(() => {
    if (!data?.nodes || data.nodes.length === 0) return { nodes: [], bonds: [] };

    // Standard tetrahedral molecule position alignment
    const atomPositions = [
      [0, 0, 0],          // Node 0: Center carbon
      [1.6, 1.6, -1.6],   // Node 1: Hydrogen A
      [-1.6, 1.6, 1.6],   // Node 2: Hydrogen B
      [1.6, -1.6, 1.6],   // Node 3: Hydrogen C
      [-1.6, -1.6, -1.6],  // Node 4: Hydrogen D
      [0, 2.2, 0],        // Extras in case of larger maps
      [0, -2.2, 0]
    ];

    const ns = data.nodes.map((node: any, idx: number) => {
      const pos = atomPositions[idx] || [0, idx * 1.5, 0];
      return { ...node, position: pos };
    });

    const bs: [THREE.Vector3, THREE.Vector3][] = [];
    
    // Connect center node 0 to all other peripheral nodes
    for (let i = 1; i < ns.length; i++) {
      bs.push([new THREE.Vector3(...ns[0].position), new THREE.Vector3(...ns[i].position)]);
    }

    return { nodes: ns, bonds: bs };
  }, [data]);

  const isGalaxy = store.activeTheme === 'galaxy';

  return (
    <Canvas camera={{ position: [0, 0, 8] }}>
      <CanvasZoomController />
      <ambientLight intensity={isGalaxy ? 0.75 : 0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.8} color={isGalaxy ? '#F5D66F' : '#A9C3B6'} />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <Molecule 
        nodes={nodes} 
        bonds={bonds} 
        activeNodeId={store.activeNodeId}
        onNodeClick={(id: string, label: string) => store.loadNodeDetails(id, label)}
        isGalaxy={isGalaxy}
      />
    </Canvas>
  );
}
