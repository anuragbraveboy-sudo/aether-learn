import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

export default function CanvasZoomController() {
  const { camera } = useThree();

  useEffect(() => {
    const handleZoom = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const factor = detail === 'in' ? 0.85 : 1.15;
      
      // Scale camera position vector to move it closer or further
      camera.position.multiplyScalar(factor);
      camera.updateProjectionMatrix();
    };

    window.addEventListener('canvas-zoom', handleZoom);
    return () => {
      window.removeEventListener('canvas-zoom', handleZoom);
    };
  }, [camera]);

  return null;
}
