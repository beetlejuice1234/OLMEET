import * as THREE from 'three';

// Procedural Builders for highly detailed custom objects

export const buildPoolTable = () => {
  const group = new THREE.Group();
  const woodMaterial = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.8 });
  const feltMaterial = new THREE.MeshStandardMaterial({ color: 0x008000, roughness: 0.9 });
  const pocketMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });

  // Base
  const base = new THREE.Mesh(new THREE.BoxGeometry(4, 0.5, 6), woodMaterial);
  base.position.y = 1.25;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Legs
  const legGeometry = new THREE.CylinderGeometry(0.2, 0.15, 1, 8);
  const legPositions = [
    [-1.8, 0.5, -2.8], [1.8, 0.5, -2.8],
    [-1.8, 0.5, 2.8], [1.8, 0.5, 2.8]
  ];
  legPositions.forEach(pos => {
    const leg = new THREE.Mesh(legGeometry, woodMaterial);
    leg.position.set(pos[0], pos[1], pos[2]);
    leg.castShadow = true;
    group.add(leg);
  });

  // Felt Top
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 5.6), feltMaterial);
  top.position.y = 1.55;
  top.receiveShadow = true;
  group.add(top);

  // Bumpers (Edges)
  const bumperGeometries = [
    { w: 4, d: 0.2, x: 0, z: 2.9 },
    { w: 4, d: 0.2, x: 0, z: -2.9 },
    { w: 0.2, d: 5.6, x: 1.9, z: 0 },
    { w: 0.2, d: 5.6, x: -1.9, z: 0 },
  ];
  bumperGeometries.forEach(b => {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.2, b.d), woodMaterial);
    bumper.position.set(b.x, 1.6, b.z);
    bumper.castShadow = true;
    group.add(bumper);
  });

  // Pockets
  const pocketGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.11, 16);
  const pocketPositions = [
    [-1.8, 1.6, -2.8], [1.8, 1.6, -2.8],
    [-1.9, 1.6, 0], [1.9, 1.6, 0],
    [-1.8, 1.6, 2.8], [1.8, 1.6, 2.8]
  ];
  pocketPositions.forEach(pos => {
    const pocket = new THREE.Mesh(pocketGeom, pocketMaterial);
    pocket.position.set(pos[0], pos[1], pos[2]);
    group.add(pocket);
  });

  return group;
};

export const buildTV = () => {
  const group = new THREE.Group();
  
  // Bezel
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 3, 5),
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.8 })
  );
  bezel.position.y = 2;
  bezel.castShadow = true;
  group.add(bezel);

  // Screen
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 2.8, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x1a365d, emissiveIntensity: 0.4 })
  );
  screen.position.set(0.01, 2, 0); // Slightly protrude
  group.add(screen);

  return group;
};

export const buildACUnit = () => {
  const group = new THREE.Group();
  const caseMaterial = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.2 });
  const ventMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });

  const mainBox = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 3), caseMaterial);
  mainBox.position.y = 3;
  mainBox.castShadow = true;
  group.add(mainBox);

  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 2.5), ventMaterial);
  vent.position.set(0.01, 2.7, 0);
  group.add(vent);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 1 })
  );
  led.position.set(0.26, 3, 1.2);
  group.add(led);

  return group;
};
