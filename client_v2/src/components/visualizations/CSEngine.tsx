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

  const nodeColor = isGalaxy ? '#FFFDF9' : '#A39BB0';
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

function Tree({ nodes, edges, activeNodeId, onNodeClick, isGalaxy }: any) {
  return (
    <group>
      {edges.map((edge: any, i: number) => (
        <Line 
          key={i} 
          points={edge} 
          color={isGalaxy ? '#8A7FC9' : '#CBA07A'}
          lineWidth={1.8} 
          transparent
          opacity={isGalaxy ? 0.65 : 0.65}
        />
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

export default function CSEngine({ data }: { data: any }) {
  const store = useStore();
  const isGalaxy = store.activeTheme === 'galaxy';
  
  const { nodes, edges } = useMemo(() => {
    if (!data?.nodes || data.nodes.length === 0) return { nodes: [], edges: [] };
    
    // Map nodes to BST layout positions
    const layoutPositions = [
      [0, 2.2, 0],     // Node 0: Root
      [-2, 0.4, 0],    // Node 1: Left
      [2, 0.4, 0],     // Node 2: Right
      [-3, -1.4, 0],   // Node 3: Left-Left child
      [3, -1.4, 0],    // Node 4 (in case of more nodes)
      [-1, -1.4, 0],   // Node 5
      [1, -1.4, 0]     // Node 6
    ];

    const ns = data.nodes.map((node: any, idx: number) => {
      const pos = layoutPositions[idx] || [0, -idx * 1.5, 0];
      return { ...node, position: pos };
    });

    const es: [THREE.Vector3, THREE.Vector3][] = [];
    
    // Build tree connection lines
    if (ns.length > 1) es.push([new THREE.Vector3(...ns[0].position), new THREE.Vector3(...ns[1].position)]);
    if (ns.length > 2) es.push([new THREE.Vector3(...ns[0].position), new THREE.Vector3(...ns[2].position)]);
    if (ns.length > 3) es.push([new THREE.Vector3(...ns[1].position), new THREE.Vector3(...ns[3].position)]);
    if (ns.length > 4) es.push([new THREE.Vector3(...ns[2].position), new THREE.Vector3(...ns[4].position)]);
    if (ns.length > 5) es.push([new THREE.Vector3(...ns[1].position), new THREE.Vector3(...ns[5].position)]);
    if (ns.length > 6) es.push([new THREE.Vector3(...ns[2].position), new THREE.Vector3(...ns[6].position)]);

    return { nodes: ns, edges: es };
  }, [data]);

  return (
    <Canvas camera={{ position: [0, 0, 9] }}>
      <CanvasZoomController />
      <ambientLight intensity={isGalaxy ? 0.75 : 0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color={isGalaxy ? '#F5D66F' : '#A39BB0'} />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <Tree 
        nodes={nodes} 
        edges={edges} 
        activeNodeId={store.activeNodeId} 
        onNodeClick={(id: string, label: string) => store.loadNodeDetails(id, label)} 
        isGalaxy={isGalaxy}
      />
    </Canvas>
  );
}
