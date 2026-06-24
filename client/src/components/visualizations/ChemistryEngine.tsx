import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line } from '@react-three/drei';
import * as THREE from 'three';

export default function ChemistryEngine({ data }: { data: any }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.x += 0.005;
      groupRef.current.rotation.y += 0.005;
    }
  });

  const { atoms, bonds } = useMemo(() => {
    const a = [
      new THREE.Vector3(0, 0, 0), // center
      new THREE.Vector3(2, 2, -2),
      new THREE.Vector3(-2, 2, 2),
      new THREE.Vector3(2, -2, 2),
      new THREE.Vector3(-2, -2, -2)
    ];
    const b: [THREE.Vector3, THREE.Vector3][] = [
      [a[0], a[1]], [a[0], a[2]], [a[0], a[3]], [a[0], a[4]]
    ];
    return { atoms: a, bonds: b };
  }, []);

  return (
    <Canvas camera={{ position: [0, 0, 10] }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={2} color="#14b8a6" />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <group ref={groupRef}>
        {bonds.map((bond, i) => (
          <Line key={i} points={bond} color="#5eead4" lineWidth={3} />
        ))}
        {atoms.map((pos, i) => (
          <Sphere key={i} position={pos} args={[i === 0 ? 0.8 : 0.5, 32, 32]}>
            <meshPhysicalMaterial 
              color={i === 0 ? "#14b8a6" : "#99f6e4"} 
              roughness={0.1} 
              transmission={0.9} 
              thickness={1} 
            />
          </Sphere>
        ))}
      </group>
    </Canvas>
  );
}
