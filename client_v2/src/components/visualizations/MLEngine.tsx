import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Html, Float } from '@react-three/drei';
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

  const nodeColor = isGalaxy ? '#FFFDF9' : '#DFACA4';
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

function NeuralNet({ nodes, connections, activeNodeId, onNodeClick, isGalaxy }: any) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {connections.map((conn: any, i: number) => (
        <Line key={i} points={conn} color={isGalaxy ? '#8A7FC9' : '#CBA07A'} lineWidth={1.6} opacity={isGalaxy ? 0.65 : 0.65} transparent />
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

export default function MLEngine({ data }: { data: any }) {
  const store = useStore();

  const { nodes, connections } = useMemo(() => {
    if (!data?.nodes || data.nodes.length === 0) return { nodes: [], connections: [] };

    // Standard feedforward pipeline layout
    const layerPositions = [
      [-3.2, 0, 0],       // Node 0: Input layer
      [-1.0, 1.2, 0],     // Node 1: Hidden A
      [1.0, -1.2, 0],     // Node 2: Hidden B
      [3.2, 0, 0],        // Node 3: Output layer
      [-1.0, -1.2, 0],    // Extras
      [1.0, 1.2, 0]
    ];

    const ns = data.nodes.map((node: any, idx: number) => {
      const pos = layerPositions[idx] || [idx * 1.5, 0, 0];
      return { ...node, position: pos };
    });

    const cs: [THREE.Vector3, THREE.Vector3][] = [];
    
    // Wire layers together: input connects to hidden nodes, hidden to output
    if (ns.length > 1) {
      // Node 0 connects to Hidden 1 and 2 (and 4 if exists)
      cs.push([new THREE.Vector3(...ns[0].position), new THREE.Vector3(...ns[1].position)]);
      if (ns.length > 2) cs.push([new THREE.Vector3(...ns[0].position), new THREE.Vector3(...ns[2].position)]);
      if (ns.length > 4) cs.push([new THREE.Vector3(...ns[0].position), new THREE.Vector3(...ns[4].position)]);
    }

    if (ns.length > 3) {
      // Hidden nodes connect to Output node 3
      cs.push([new THREE.Vector3(...ns[1].position), new THREE.Vector3(...ns[3].position)]);
      if (ns.length > 2) cs.push([new THREE.Vector3(...ns[2].position), new THREE.Vector3(...ns[3].position)]);
      if (ns.length > 4) cs.push([new THREE.Vector3(...ns[4].position), new THREE.Vector3(...ns[3].position)]);
      if (ns.length > 5) cs.push([new THREE.Vector3(...ns[5].position), new THREE.Vector3(...ns[3].position)]);
    }

    return { nodes: ns, connections: cs };
  }, [data]);

  const isGalaxy = store.activeTheme === 'galaxy';

  return (
    <Canvas camera={{ position: [0, 0, 9] }}>
      <CanvasZoomController />
      <ambientLight intensity={isGalaxy ? 0.75 : 0.5} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color={isGalaxy ? '#F5D66F' : '#DFACA4'} />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <NeuralNet 
        nodes={nodes} 
        connections={connections} 
        activeNodeId={store.activeNodeId}
        onNodeClick={(id: string, label: string) => store.loadNodeDetails(id, label)}
        isGalaxy={isGalaxy}
      />
    </Canvas>
  );
}
