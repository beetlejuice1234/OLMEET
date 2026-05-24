import { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '../hooks/useThree';

export const World = () => {
  const { containerRef, scene } = useThree();

  useEffect(() => {
    // Add a simple grid helper
    const grid = new THREE.GridHelper(40, 40, 0x888888, 0x444444);
    grid.rotation.x = 0; // Keep it on the XZ plane
    scene.add(grid);

    // Add a base floor
    const geometry = new THREE.PlaneGeometry(40, 40);
    const material = new THREE.MeshBasicMaterial({ color: 0x222222, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(geometry, material);
    plane.rotation.x = Math.PI / 2;
    plane.position.y = -0.01;
    scene.add(plane);
  }, [scene]);

  return <div ref={containerRef} className="w-full h-screen bg-black" />;
};
