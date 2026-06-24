import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Sphere, Text } from '@react-three/drei';
import * as THREE from 'three';

export default function PhysicsEngine({ data }: { data: any }) {
  const points = useMemo(() => {
    const pts = [];
    for (let i = -10; i <= 10; i += 0.2) {
      pts.push(new THREE.Vector3(i, 0, 0));
    }
    return pts;
  }, []);

  const WaveLine = () => {
    const lineRef = useRef<any>();
    
    useFrame((state) => {
      if (lineRef.current) {
        const time = state.clock.elapsedTime;
        const positions = lineRef.current.geometry.attributes.position.array;
        for (let i = 0; i < points.length; i++) {
          positions[i * 3 + 1] = Math.sin(points[i].x * 1.5 + time * 2) * 1.5;
        }
        lineRef.current.geometry.attributes.position.needsUpdate = true;
      }
    });

    return (
      <Line ref={lineRef} points={points} color="#f97316" lineWidth={3} />
    );
  };

  return (
    <Canvas camera={{ position: [0, 5, 10] }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#f97316" />
      <OrbitControls enableZoom enablePan enableRotate />
      
      <WaveLine />
      <Sphere position={[0, 0, 0]} args={[0.5, 32, 32]}>
        <meshStandardMaterial color="#fdba74" roughness={0.2} metalness={0.8} />
      </Sphere>
    </Canvas>
  );
}
