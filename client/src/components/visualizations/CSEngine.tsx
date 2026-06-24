import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Html } from '@react-three/drei';
import * as THREE from 'three';

export default function CSEngine({ data }: { data: any }) {
  const groupRef = useRef<THREE.Group>(null);

  const { nodes, edges } = useMemo(() => {
    const n = [
      { id: 0, pos: new THREE.Vector3(0, 4, 0), val: 50 },
      { id: 1, pos: new THREE.Vector3(-3, 1, 0), val: 30 },
      { id: 2, pos: new THREE.Vector3(3, 1, 0), val: 70 },
      { id: 3, pos: new THREE.Vector3(-4.5, -2, 0), val: 20 },
      { id: 4, pos: new THREE.Vector3(-1.5, -2, 0), val: 40 },
      { id: 5, pos: new THREE.Vector3(1.5, -2, 0), val: 60 },
      { id: 6, pos: new THREE.Vector3(4.5, -2, 0), val: 80 },
    ];
    const e: [THREE.Vector3, THREE.Vector3][] = [
      [n[0].pos, n[1].pos], [n[0].pos, n[2].pos],
      [n[1].pos, n[3].pos], [n[1].pos, n[4].pos],
      [n[2].pos, n[5].pos], [n[2].pos, n[6].pos],
    ];
    return { nodes: n, edges: e };
  }, []);

  return (
    <Canvas camera={{ position: [0, 0, 12] }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color="#6366f1" />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <group ref={groupRef}>
        {edges.map((edge, i) => (
          <Line key={i} points={edge} color="#818cf8" lineWidth={2} />
        ))}
        {nodes.map((n, i) => (
          <group key={i} position={n.pos}>
            <Sphere args={[0.5, 32, 32]}>
              <meshPhysicalMaterial color="#6366f1" roughness={0.1} transmission={0.9} thickness={1} />
            </Sphere>
            <Html center position={[0, -1, 0]}>
              <div className="px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] backdrop-blur-sm border border-white/10 font-mono">
                node_{n.val}
              </div>
            </Html>
          </group>
        ))}
      </group>
    </Canvas>
  );
}
