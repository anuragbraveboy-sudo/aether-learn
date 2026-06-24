import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Sphere, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import CanvasZoomController from './CanvasZoomController';

const Node = ({ node, xIndex, isSelected, onClick, isGalaxy }: any) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.elapsedTime;
      // Calculate Y position based on sine wave coordinates
      const y = Math.sin(xIndex * 1.2 + time * 1.8) * 1.2;
      groupRef.current.position.y = y;
    }
  });

  const nodeColor = isGalaxy ? '#FFFDF9' : '#99B2B7';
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
    <group ref={groupRef} position={[xIndex, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(node.id, node.label || node.title); }}>
      <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.1}>
        <Sphere args={[isSelected ? 0.48 : 0.35, 32, 32]}>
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

function WaveSystem({ nodes, points, activeNodeId, onNodeClick, isGalaxy }: any) {
  const lineRef = useRef<any>(null);
  
  useFrame((state) => {
    if (lineRef.current) {
      const time = state.clock.elapsedTime;
      const positions = lineRef.current.geometry.attributes.position.array;
      for (let i = 0; i < points.length; i++) {
        // Mutate positions array to update wave path dynamically
        positions[i * 3 + 1] = Math.sin(points[i].x * 1.2 + time * 1.8) * 1.2;
      }
      lineRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      <Line ref={lineRef} points={points} color={isGalaxy ? '#8A7FC9' : '#CBA07A'} lineWidth={2.2} transparent opacity={isGalaxy ? 0.7 : 0.65} />
      
      {nodes.map((n: any, i: number) => (
        <Node 
          key={i} 
          node={n} 
          xIndex={n.xPos} 
          isSelected={activeNodeId === n.id}
          onClick={onNodeClick}
          isGalaxy={isGalaxy}
        />
      ))}
    </group>
  );
}

export default function PhysicsEngine({ data }: { data: any }) {
  const store = useStore();

  const points = useMemo(() => {
    const pts = [];
    for (let i = -5; i <= 5; i += 0.25) {
      pts.push(new THREE.Vector3(i, 0, 0));
    }
    return pts;
  }, []);

  const nodes = useMemo(() => {
    if (!data?.nodes || data.nodes.length === 0) return [];
    
    // Map concept nodes evenly along the X axis wave range [-3.5, 3.5]
    const minX = -3.5;
    const maxX = 3.5;
    const range = maxX - minX;

    return data.nodes.map((node: any, idx: number) => {
      const fraction = idx / (data.nodes.length - 1 || 1);
      const xPos = minX + fraction * range;
      return { ...node, xPos };
    });
  }, [data]);

  const isGalaxy = store.activeTheme === 'galaxy';

  return (
    <Canvas camera={{ position: [0, 2, 8] }}>
      <CanvasZoomController />
      <ambientLight intensity={isGalaxy ? 0.75 : 0.5} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color={isGalaxy ? '#F5D66F' : '#99B2B7'} />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <WaveSystem 
        nodes={nodes} 
        points={points} 
        activeNodeId={store.activeNodeId}
        onNodeClick={(id: string, label: string) => store.loadNodeDetails(id, label)}
        isGalaxy={isGalaxy}
      />
    </Canvas>
  );
}
