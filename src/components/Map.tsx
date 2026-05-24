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
    // Outside Grass (x: -30 to 30, z: 21 to 50)
    const grassGeo = new THREE.PlaneGeometry(80, 40);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x2d4c1e, roughness: 1 });
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, 0, 35);
    grass.receiveShadow = true;
    scene.add(grass);
    meshes.push(grass);

    // Road (z: 24 to 34)
    const roadGeo = new THREE.PlaneGeometry(80, 10);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, 29);
    road.receiveShadow = true;
    scene.add(road);
    meshes.push(road);

    // Road Line (Yellow dashed equivalent)
    const lineGeo = new THREE.PlaneGeometry(80, 0.2);
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xddaa00 });
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.02, 29);
    scene.add(line);
    meshes.push(line);

    // Sidewalk (z: 20 to 24)
    const walkGeo = new THREE.PlaneGeometry(80, 4);
    const walkMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.8 });
    const walk = new THREE.Mesh(walkGeo, walkMat);
    walk.rotation.x = -Math.PI / 2;
    walk.position.set(0, 0.03, 22);
    walk.receiveShadow = true;
    scene.add(walk);
    meshes.push(walk);

    // Lounge Carpet (x: -19 to -1, z: -9 to 20)
    const loungeFloorGeo = new THREE.PlaneGeometry(18, 29);
    const loungeFloorMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
    const loungeFloor = new THREE.Mesh(loungeFloorGeo, loungeFloorMat);
    loungeFloor.rotation.x = -Math.PI / 2;
    loungeFloor.position.set(-10, 0.02, 5.5);
    loungeFloor.receiveShadow = true;
    scene.add(loungeFloor);
    meshes.push(loungeFloor);

    // Hallway Concrete (x: -1 to 5, z: -9 to 20)
    const hallFloorGeo = new THREE.PlaneGeometry(6, 29);
    const hallFloorMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
    const hallFloor = new THREE.Mesh(hallFloorGeo, hallFloorMat);
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(2, 0.01, 5.5);
    hallFloor.receiveShadow = true;
    scene.add(hallFloor);
    meshes.push(hallFloor);

    // Glass Room Carpet (x: 5 to 29, z: 6 to 20)
    const confFloorGeo = new THREE.PlaneGeometry(24, 14);
    const confFloorMat = new THREE.MeshStandardMaterial({ color: 0x224466 });
    const confFloor = new THREE.Mesh(confFloorGeo, confFloorMat);
    confFloor.rotation.x = -Math.PI / 2;
    confFloor.position.set(17, 0.02, 13);
    confFloor.receiveShadow = true;
    scene.add(confFloor);
    meshes.push(confFloor);

    // Private Room Carpet (x: 5 to 29, z: -9 to 5)
    const privFloorGeo = new THREE.PlaneGeometry(24, 14);
    const privFloorMat = new THREE.MeshStandardMaterial({ color: 0x442222 });
    const privFloor = new THREE.Mesh(privFloorGeo, privFloorMat);
    privFloor.rotation.x = -Math.PI / 2;
    privFloor.position.set(17, 0.02, -2);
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
        roughness: isGlass ? 0.1 : 0.9,
        metalness: isGlass ? 0.5 : 0
      });
      const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
      wallMesh.position.set(wall.x + wall.w / 2, 2, wall.z + wall.h / 2);
      wallMesh.castShadow = !isGlass;
      wallMesh.receiveShadow = true;
      scene.add(wallMesh);
      meshes.push(wallMesh);

      // Add skirting board for solid walls
      if (!isGlass && !(wall as any).isDoor) {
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
      // Coordinate adjustment: placed by center
      const posX = prop.x;
      const posZ = prop.z;

      // Handle Custom Procedural Objects
      if (prop.type === 'pool-table') {
        const poolTable = buildPoolTable(prop.w, prop.h);
        poolTable.position.set(posX, 0, posZ);
        if (prop.rot) poolTable.rotation.y = prop.rot;
        scene.add(poolTable);
        meshes.push(poolTable);
        return;
      }
      if (prop.type === 'tv' || prop.type === 'premium-tv') {
        const tv = buildTV(prop.w, prop.h, prop.type === 'premium-tv');
        tv.position.set(posX, 0, posZ);
        if (prop.rot) tv.rotation.y = prop.rot;
        scene.add(tv);
        meshes.push(tv);
        return;
      }
      if (prop.type === 'ac-unit') {
        const ac = buildACUnit(prop.w, prop.h);
        ac.position.set(posX, 0, posZ);
        if (prop.rot) ac.rotation.y = prop.rot;
        scene.add(ac);
        meshes.push(ac);
        return;
      }
      if (prop.type === 'bean-bag') {
        const geometry = new THREE.SphereGeometry(prop.w / 2, 16, 16);
        const material = new THREE.MeshStandardMaterial({ color: prop.color || 0xff5555, roughness: 0.9 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(posX, prop.w / 2, posZ);
        mesh.scale.set(1, 0.6, 1); // Flatten it
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        meshes.push(mesh);
        return;
      }
      if (prop.type === 'bench') {
        const geometry = new THREE.BoxGeometry(prop.w, 0.5, prop.h);
        const material = new THREE.MeshStandardMaterial({ color: prop.color || 0x8b5a2b, roughness: 0.9 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(posX, 0.5, posZ);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        meshes.push(mesh);
        return;
      }
      if (prop.type === 'table') {
        const geometry = new THREE.BoxGeometry(prop.w, 0.1, prop.h);
        const material = new THREE.MeshStandardMaterial({ color: prop.color || 0xffffff, roughness: 0.9 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(posX, 1, posZ);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        meshes.push(mesh);
        
        // Leg
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1), material);
        leg.position.set(posX, 0.5, posZ);
        leg.castShadow = true;
        scene.add(leg);
        meshes.push(leg);
        return;
      }

      // Handle External GLTF Models
      if (MODEL_URLS[prop.type]) {
        loadModel(MODEL_URLS[prop.type]).then((model) => {
          model.position.set(posX, 0, posZ);
          
          if (prop.type === 'car') {
            model.scale.set(2.5, 2.5, 2.5);
          } else if (prop.type === 'tree') {
            model.scale.set(2, 2, 2);
          } else if (prop.type === 'desk') {
            model.scale.set(1.5, 1.5, 1.5);
          } else if (prop.type === 'sofa') {
             // Default sofa model rotation adjustment if needed
             model.scale.set(1.5, 1.5, 1.5);
          } else if (prop.type === 'chair') {
             model.scale.set(1.2, 1.2, 1.2);
          }
          
          if (prop.rot !== undefined) {
            model.rotation.y = prop.rot;
          }
          
          scene.add(model);
          meshes.push(model);
        }).catch(err => console.error(err));
        return;
      }
    });

    // --- 4. Lights ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(20, 50, -20);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.top = 40;
    directionalLight.shadow.camera.bottom = -40;
    directionalLight.shadow.camera.left = -40;
    directionalLight.shadow.camera.right = 40;
    directionalLight.shadow.bias = -0.0005;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    meshes.push(ambientLight, directionalLight);

    // Indoor Fill Lights
    const loungeLight = new THREE.PointLight(0xffddaa, 0.5, 30);
    loungeLight.position.set(-10, 4, 5);
    scene.add(loungeLight);
    meshes.push(loungeLight);

    const confLight = new THREE.PointLight(0xaaddff, 0.5, 30);
    confLight.position.set(17, 4, 13);
    scene.add(confLight);
    meshes.push(confLight);
    
    const privLight = new THREE.PointLight(0xffeedd, 0.5, 30);
    privLight.position.set(17, 4, -2);
    scene.add(privLight);
    meshes.push(privLight);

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
