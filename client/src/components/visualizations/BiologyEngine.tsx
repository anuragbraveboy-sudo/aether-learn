import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Float } from '@react-three/drei';
import * as THREE from 'three';

export default function BiologyEngine({ data }: { data: any }) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const { points1, points2, rungs } = useMemo(() => {
    const p1: THREE.Vector3[] = [];
    const p2: THREE.Vector3[] = [];
    const r: [THREE.Vector3, THREE.Vector3][] = [];
    const numPairs = 20;
    const height = 15;
    
    for (let i = 0; i < numPairs; i++) {
      const y = (i / numPairs) * height - height / 2;
      const angle = i * 0.5;
      
      const v1 = new THREE.Vector3(Math.cos(angle) * 2, y, Math.sin(angle) * 2);
      const v2 = new THREE.Vector3(Math.cos(angle + Math.PI) * 2, y, Math.sin(angle + Math.PI) * 2);
      
      p1.push(v1);
      p2.push(v2);
      r.push([v1, v2]);
    }
    return { points1: p1, points2: p2, rungs: r };
  }, []);

  return (
    <Canvas camera={{ position: [0, 0, 15] }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#10b981" />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <group ref={groupRef}>
        <Line points={points1} color="#10b981" lineWidth={3} />
        <Line points={points2} color="#34d399" lineWidth={3} />
        
        {rungs.map((rung, i) => (
          <React.Fragment key={i}>
            <Line points={rung} color="#059669" lineWidth={1} opacity={0.5} transparent />
            <Float speed={2} floatIntensity={0.2}>
              <Sphere position={rung[0]} args={[0.3, 16, 16]}>
                <meshStandardMaterial color="#10b981" roughness={0.2} metalness={0.8} />
              </Sphere>
            </Float>
            <Float speed={2} floatIntensity={0.2}>
              <Sphere position={rung[1]} args={[0.3, 16, 16]}>
                <meshStandardMaterial color="#34d399" roughness={0.2} metalness={0.8} />
              </Sphere>
            </Float>
          </React.Fragment>
        ))}
      </group>
    </Canvas>
  );
}
