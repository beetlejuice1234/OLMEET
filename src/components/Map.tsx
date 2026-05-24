import React, { useEffect } from 'react';
import * as THREE from 'three';
import mapData from '../data/map.json';

interface MapProps {
  scene: THREE.Scene;
}

export const Map: React.FC<MapProps> = ({ scene }) => {
  useEffect(() => {
    // Floor
    const floorGeometry = new THREE.PlaneGeometry(mapData.width, mapData.height);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(mapData.width / 2, 0, mapData.height / 2);
    floor.receiveShadow = true;
    scene.add(floor);

    // Grid Helper
    const grid = new THREE.GridHelper(mapData.width, mapData.width, 0x888888, 0x444444);
    grid.position.set(mapData.width / 2, 0.01, mapData.height / 2);
    scene.add(grid);

    // Walls
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x888888 });
    const wallMeshes: THREE.Mesh[] = [];

    mapData.walls.forEach((wall) => {
      const wallGeometry = new THREE.BoxGeometry(wall.w, 2, wall.h);
      const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
      // Position is center of the wall
      wallMesh.position.set(wall.x + wall.w / 2, 1, wall.z + wall.h / 2);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      scene.add(wallMesh);
      wallMeshes.push(wallMesh);
    });

    // Ambient Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Directional Light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    return () => {
      scene.remove(floor);
      scene.remove(grid);
      wallMeshes.forEach((w) => scene.remove(w));
      scene.remove(ambientLight);
      scene.remove(directionalLight);
      
      floorGeometry.dispose();
      floorMaterial.dispose();
      wallMaterial.dispose();
    };
  }, [scene]);

  return null;
};
