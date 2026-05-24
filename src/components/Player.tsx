import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PlayerProps {
  position: { x: number, y: number, z: number };
  name: string;
  isLocal?: boolean;
  scene: THREE.Scene;
}

export const Player: React.FC<PlayerProps> = ({ position, name, isLocal, scene }) => {
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: isLocal ? 0x00ff00 : 0x0000ff });
    const mesh = new THREE.Mesh(geometry, material);
    meshRef.current = mesh;
    scene.add(mesh);

    return () => {
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
    };
  }, [scene, isLocal]);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(position.x, 0.5, position.z);
    }
  }, [position]);

  return null;
};
