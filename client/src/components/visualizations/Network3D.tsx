import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Line, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

const DOMAIN_COLORS: Record<string, string> = {
  ai: '#3b82f6',
  physics: '#14b8a6',
  biology: '#10b981',
  cs: '#6366f1',
  chemistry: '#0d9488',
  math: '#0ea5e9',
  generic: '#64748b'
};

const Node = ({ node, position, isSelected, onClick, color }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.001;
    }
  });

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onClick(node.id); }}>
      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
        <Sphere ref={meshRef} args={[isSelected ? 0.8 : 0.5, 32, 32]}>
          <meshPhysicalMaterial 
            color={isSelected ? '#f8fafc' : color} 
            transparent 
            opacity={0.8}
            roughness={0.4}
            metalness={0.1}
            transmission={0.8}
            thickness={0.5}
            envMapIntensity={1}
          />
        </Sphere>
      </Float>
      
      <Html position={[0, -1.2, 0]} center className="pointer-events-none">
        <div className={`px-2.5 py-1 rounded-md text-[10px] font-medium backdrop-blur-md transition-all ${
          isSelected 
            ? 'bg-white/10 text-white border border-white/20 shadow-sm scale-105' 
            : 'bg-black/20 text-white/60 border border-white/5'
        }`}>
          {node.title}
        </div>
      </Html>
    </group>
  );
};

export default function Network3D({ domain, data }: { domain: string, data: any }) {
  const store = useStore();
  const themeColor = DOMAIN_COLORS[domain] || DOMAIN_COLORS.generic;

  const { nodes, edges } = useMemo(() => {
    if (!data?.roadmap?.modules) return { nodes: [], edges: [] };
    
    const ns: any[] = [];
    const es: any[] = [];
    
    const modules = data.roadmap.modules;
    const radius = Math.max(5, modules.length * 1.5);
    
    modules.forEach((mod: any, i: number) => {
      const angle = (i / modules.length) * Math.PI * 2;
      const modPos = [Math.cos(angle) * radius, (Math.random() - 0.5) * 4, Math.sin(angle) * radius];
      
      ns.push({ ...mod, position: modPos, type: 'module' });
      
      if (mod.concepts) {
        mod.concepts.forEach((concept: any, j: number) => {
          const subAngle = angle + (j - mod.concepts.length / 2) * 0.4;
          const subRadius = radius + 3 + Math.random() * 2;
          const conPos = [Math.cos(subAngle) * subRadius, modPos[1] + (Math.random() - 0.5) * 2, Math.sin(subAngle) * subRadius];
          
          ns.push({ ...concept, position: conPos, type: 'concept' });
          es.push([modPos, conPos]);
        });
      }
    });
    
    return { nodes: ns, edges: es };
  }, [data]);

  return (
    <Canvas camera={{ position: [0, 5, 15], fov: 45 }} gl={{ antialias: true }}>
      <color attach="background" args={['transparent']} />
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1.2} color={themeColor} />
      <pointLight position={[-10, -10, -10]} intensity={0.6} color="#ffffff" />
      
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        autoRotate={!store.activeNodeId}
        autoRotateSpeed={0.3}
        maxDistance={30}
        minDistance={5}
      />
      
      {edges.map((edge, i) => (
        <Line 
          key={i}
          points={edge}
          color={themeColor}
          lineWidth={1}
          transparent
          opacity={0.3}
        />
      ))}
      
      {nodes.map((n, i) => (
        <Node 
          key={i} 
          node={n} 
          position={n.position} 
          isSelected={store.activeNodeId === n.id}
          onClick={(id: string) => store.loadNodeDetails(id, n.title)}
          color={themeColor}
        />
      ))}
    </Canvas>
  );
}
