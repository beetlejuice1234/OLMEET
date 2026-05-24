import React, { useEffect } from 'react';
import * as THREE from 'three';
import mapData from '../data/map.json';

interface MapProps {
  scene: THREE.Scene;
  unlockedDoors: string[];
}

export const Map: React.FC<MapProps> = ({ scene, unlockedDoors }) => {
  useEffect(() => {
    // Floor
    const floorGeometry = new THREE.PlaneGeometry(100, 100);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    scene.add(floor);

    // Grid Helper
    const grid = new THREE.GridHelper(100, 100, 0x888888, 0x444444);
    grid.position.set(0, 0.01, 0);
    scene.add(grid);

    const meshes: THREE.Mesh[] = [];

    // Walls
    mapData.walls.forEach((wall) => {
      // Skip if it's a door and it's unlocked
      if ((wall as any).isDoor && unlockedDoors.includes((wall as any).doorId)) {
        return;
      }

      const wallGeometry = new THREE.BoxGeometry(wall.w, 4, wall.h);
      const isGlass = wall.color === '#88ccff';
      const wallMaterial = new THREE.MeshStandardMaterial({ 
        color: wall.color || 0x888888,
        transparent: isGlass,
        opacity: isGlass ? 0.3 : 1
      });
      const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
      wallMesh.position.set(wall.x + wall.w / 2, 2, wall.z + wall.h / 2);
      wallMesh.castShadow = !isGlass;
      wallMesh.receiveShadow = true;
      scene.add(wallMesh);
      meshes.push(wallMesh);
    });

    // Props
    (mapData as any).props?.forEach((prop: any) => {
      let geometry: THREE.BufferGeometry = new THREE.BoxGeometry(prop.w, 1, prop.h);
      let yPos = 0.5;
      
      if (prop.type === 'pool-table') {
        geometry = new THREE.BoxGeometry(prop.w, 1.5, prop.h);
        yPos = 0.75;
      } else if (prop.type === 'bean-bag') {
        geometry = new THREE.SphereGeometry(prop.w / 2, 16, 16);
        yPos = prop.w / 2;
      } else if (prop.type === 'tree') {
        geometry = new THREE.ConeGeometry(prop.w, prop.h * 2, 8);
        yPos = prop.h;
      } else if (prop.type === 'tv' || prop.type === 'premium-tv') {
        yPos = 2;
      }

      const material = new THREE.MeshStandardMaterial({ color: prop.color });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(prop.x + prop.w / 2, yPos, prop.z + prop.h / 2);
      mesh.castShadow = true;
      scene.add(mesh);
      meshes.push(mesh);
    });

    // Ambient Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Directional Light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(20, 40, 20);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    return () => {
      scene.remove(floor);
      scene.remove(grid);
      meshes.forEach((m) => {
        scene.remove(m);
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      scene.remove(ambientLight);
      scene.remove(directionalLight);
      
      floorGeometry.dispose();
      floorMaterial.dispose();
    };
  }, [scene]);

  return null;
};
