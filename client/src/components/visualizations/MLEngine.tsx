import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line } from '@react-three/drei';
import * as THREE from 'three';

export default function MLEngine({ data }: { data: any }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  const { layers, connections } = useMemo(() => {
    const l = [[-4, 3], [-4, 1], [-4, -1], [-4, -3], [0, 4], [0, 2], [0, 0], [0, -2], [0, -4], [4, 2], [4, -2]];
    const c: [THREE.Vector3, THREE.Vector3][] = [];
    
    const layer1 = l.slice(0, 4);
    const layer2 = l.slice(4, 9);
    const layer3 = l.slice(9, 11);
    
    layer1.forEach(p1 => {
      layer2.forEach(p2 => {
        c.push([new THREE.Vector3(p1[0], p1[1], 0), new THREE.Vector3(p2[0], p2[1], 0)]);
      });
    });
    
    layer2.forEach(p1 => {
      layer3.forEach(p2 => {
        c.push([new THREE.Vector3(p1[0], p1[1], 0), new THREE.Vector3(p2[0], p2[1], 0)]);
      });
    });

    return { layers: l.map(p => new THREE.Vector3(p[0], p[1], 0)), connections: c };
  }, []);

  return (
    <Canvas camera={{ position: [0, 0, 12] }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#8b5cf6" />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <group ref={groupRef}>
        {connections.map((conn, i) => (
          <Line key={i} points={conn} color="#8b5cf6" lineWidth={1} opacity={0.15} transparent />
        ))}
        {layers.map((pos, i) => (
          <Sphere key={i} position={pos} args={[0.3, 16, 16]}>
            <meshPhysicalMaterial color="#c4b5fd" roughness={0.1} transmission={0.9} thickness={0.5} />
          </Sphere>
        ))}
      </group>
    </Canvas>
  );
}
