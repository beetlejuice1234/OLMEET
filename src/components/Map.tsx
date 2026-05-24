import React, { useEffect } from 'react';
import * as THREE from 'three';
import mapData from '../data/map.json';
import { loadModel } from '../utils/AssetLoader';
import { buildPoolTable, buildTV, buildACUnit } from '../utils/Builders';

interface MapProps {
  scene: THREE.Scene;
  unlockedDoors: string[];
}

const MODEL_URLS: Record<string, string> = {
  sofa: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/sofa/model.gltf',
  desk: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/desk/model.gltf',
  chair: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/chair-wood/model.gltf',
  tree: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/tree-beech/model.gltf',
  car: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/car-suv/model.gltf',
  plant: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/plant/model.gltf',
};

export const Map: React.FC<MapProps> = ({ scene, unlockedDoors }) => {
  useEffect(() => {
    const meshes: THREE.Object3D[] = [];

    // --- 1. Floors ---
    // Outside Grass (-30 to 30, z: -30 to 0)
    const grassGeo = new THREE.PlaneGeometry(60, 30);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x2d4c1e, roughness: 1 });
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, 0, -15);
    grass.receiveShadow = true;
    scene.add(grass);
    meshes.push(grass);

    // Road (z: -18 to -10)
    const roadGeo = new THREE.PlaneGeometry(60, 8);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, -14);
    road.receiveShadow = true;
    scene.add(road);
    meshes.push(road);

    // Road Line
    const lineGeo = new THREE.PlaneGeometry(60, 0.2);
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xddaa00 });
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.02, -14);
    scene.add(line);
    meshes.push(line);

    // Sidewalk (z: -10 to -8)
    const walkGeo = new THREE.PlaneGeometry(60, 2);
    const walkMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.8 });
    const walk = new THREE.Mesh(walkGeo, walkMat);
    walk.rotation.x = -Math.PI / 2;
    walk.position.set(0, 0.03, -9);
    walk.receiveShadow = true;
    scene.add(walk);
    meshes.push(walk);

    // Office Main Floor (0 to 20)
    const officeFloorGeo = new THREE.PlaneGeometry(40, 20);
    const officeFloorMat = new THREE.MeshStandardMaterial({ color: 0x999999 }); // Base concrete
    const officeFloor = new THREE.Mesh(officeFloorGeo, officeFloorMat);
    officeFloor.rotation.x = -Math.PI / 2;
    officeFloor.position.set(5, 0.01, 10);
    officeFloor.receiveShadow = true;
    scene.add(officeFloor);
    meshes.push(officeFloor);

    // Lounge Carpet
    const loungeFloorGeo = new THREE.PlaneGeometry(12, 19);
    const loungeFloorMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b }); // Warm brown carpet
    const loungeFloor = new THREE.Mesh(loungeFloorGeo, loungeFloorMat);
    loungeFloor.rotation.x = -Math.PI / 2;
    loungeFloor.position.set(-8, 0.02, 10.5);
    loungeFloor.receiveShadow = true;
    scene.add(loungeFloor);
    meshes.push(loungeFloor);

    // Conference Room Carpet
    const confFloorGeo = new THREE.PlaneGeometry(14, 9);
    const confFloorMat = new THREE.MeshStandardMaterial({ color: 0x224466 }); // Corporate blue
    const confFloor = new THREE.Mesh(confFloorGeo, confFloorMat);
    confFloor.rotation.x = -Math.PI / 2;
    confFloor.position.set(18, 0.02, 5.5);
    confFloor.receiveShadow = true;
    scene.add(confFloor);
    meshes.push(confFloor);

    // Private Room Carpet
    const privFloorGeo = new THREE.PlaneGeometry(14, 9);
    const privFloorMat = new THREE.MeshStandardMaterial({ color: 0x442222 }); // Deep red
    const privFloor = new THREE.Mesh(privFloorGeo, privFloorMat);
    privFloor.rotation.x = -Math.PI / 2;
    privFloor.position.set(18, 0.02, 15.5);
    privFloor.receiveShadow = true;
    scene.add(privFloor);
    meshes.push(privFloor);

    // --- 2. Walls ---
    mapData.walls.forEach((wall) => {
      if ((wall as any).isDoor && unlockedDoors.includes((wall as any).doorId)) {
        return; // Skip rendering unlocked doors
      }

      const wallGeometry = new THREE.BoxGeometry(wall.w, 4, wall.h);
      const isGlass = wall.color === '#88ccff';
      const wallMaterial = new THREE.MeshStandardMaterial({ 
        color: wall.color || 0xdcdcdc,
        transparent: isGlass,
        opacity: isGlass ? 0.3 : 1,
        roughness: 0.9,
      });
      const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
      wallMesh.position.set(wall.x + wall.w / 2, 2, wall.z + wall.h / 2);
      wallMesh.castShadow = !isGlass;
      wallMesh.receiveShadow = true;
      scene.add(wallMesh);
      meshes.push(wallMesh);

      // Add skirting board for solid walls
      if (!isGlass) {
        const skirtGeo = new THREE.BoxGeometry(wall.w + 0.02, 0.2, wall.h + 0.02);
        const skirtMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const skirt = new THREE.Mesh(skirtGeo, skirtMat);
        skirt.position.set(wall.x + wall.w / 2, 0.1, wall.z + wall.h / 2);
        scene.add(skirt);
        meshes.push(skirt);
      }
    });

    // --- 3. Props ---
    (mapData as any).props?.forEach((prop: any) => {
      // Handle Custom Procedural Objects
      if (prop.type === 'pool-table') {
        const poolTable = buildPoolTable();
        poolTable.position.set(prop.x + prop.w / 2, 0, prop.z + prop.h / 2);
        if (prop.rot) poolTable.rotation.y = prop.rot;
        scene.add(poolTable);
        meshes.push(poolTable);
        return;
      }
      if (prop.type === 'tv' || prop.type === 'premium-tv') {
        const tv = buildTV();
        tv.position.set(prop.x + prop.w / 2, 0, prop.z + prop.h / 2);
        if (prop.rot) tv.rotation.y = prop.rot;
        scene.add(tv);
        meshes.push(tv);
        return;
      }
      if (prop.type === 'ac-unit') {
        const ac = buildACUnit();
        ac.position.set(prop.x + prop.w / 2, 0, prop.z + prop.h / 2);
        if (prop.rot) ac.rotation.y = prop.rot;
        scene.add(ac);
        meshes.push(ac);
        return;
      }
      if (prop.type === 'bean-bag') {
        const geometry = new THREE.SphereGeometry(prop.w / 2, 16, 16);
        const material = new THREE.MeshStandardMaterial({ color: prop.color, roughness: 0.9 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(prop.x + prop.w / 2, prop.w / 2, prop.z + prop.h / 2);
        mesh.scale.set(1, 0.6, 1); // Flatten it
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        meshes.push(mesh);
        return;
      }

      // Handle External GLTF Models
      if (MODEL_URLS[prop.type]) {
        loadModel(MODEL_URLS[prop.type]).then((model) => {
          model.position.set(prop.x + prop.w / 2, 0, prop.z + prop.h / 2);
          
          if (prop.type === 'car') {
            model.scale.set(2.5, 2.5, 2.5); // Cars usually need scaling up slightly
          } else if (prop.type === 'tree') {
            model.scale.set(2, 2, 2);
          } else if (prop.type === 'desk') {
            model.scale.set(1.5, 1.5, 1.5);
          }
          
          if (prop.rot) {
            model.rotation.y = prop.rot;
          }
          
          scene.add(model);
          meshes.push(model);
        }).catch(err => console.error(err));
        return;
      }

      // Fallback for missing/unknown props
      const geometry = new THREE.BoxGeometry(prop.w, 1, prop.h);
      const material = new THREE.MeshStandardMaterial({ color: prop.color || 0xff00ff });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(prop.x + prop.w / 2, 0.5, prop.z + prop.h / 2);
      mesh.castShadow = true;
      scene.add(mesh);
      meshes.push(mesh);
    });

    // --- 4. Lights ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight.position.set(20, 40, -10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.top = 30;
    directionalLight.shadow.camera.bottom = -30;
    directionalLight.shadow.camera.left = -30;
    directionalLight.shadow.camera.right = 30;
    directionalLight.shadow.bias = -0.0005;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    meshes.push(ambientLight, directionalLight);

    // Indoor Fill Lights
    const loungeLight = new THREE.PointLight(0xffddaa, 0.5, 20);
    loungeLight.position.set(-8, 3, 10);
    scene.add(loungeLight);
    meshes.push(loungeLight);

    const confLight = new THREE.PointLight(0xaaddff, 0.5, 20);
    confLight.position.set(18, 3, 5);
    scene.add(confLight);
    meshes.push(confLight);

    return () => {
      meshes.forEach((m) => {
        scene.remove(m);
        if ((m as THREE.Mesh).geometry) {
          (m as THREE.Mesh).geometry.dispose();
        }
        if ((m as THREE.Mesh).material) {
          ((m as THREE.Mesh).material as THREE.Material).dispose();
        }
      });
    };
  }, [scene, unlockedDoors]);

  return null;
};
