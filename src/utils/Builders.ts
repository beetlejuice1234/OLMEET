import * as THREE from 'three';

export const buildPoolTable = (w: number, d: number) => {
  const group = new THREE.Group();
  const woodMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3018, roughness: 0.8 });
  const feltMaterial = new THREE.MeshStandardMaterial({ color: 0x1a8c27, roughness: 0.9 });
  const pocketMaterial = new THREE.MeshStandardMaterial({ color: 0x050505 });
  const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.2 });

  // Base
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), woodMaterial);
  base.position.y = 1.3;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Legs (4 corners)
  const legR = 0.2;
  const legH = 1.1;
  const legGeometry = new THREE.CylinderGeometry(legR, legR*0.8, legH, 16);
  const legPositions = [
    [-w/2 + 0.4, legH/2, -d/2 + 0.4],
    [w/2 - 0.4, legH/2, -d/2 + 0.4],
    [-w/2 + 0.4, legH/2, d/2 - 0.4],
    [w/2 - 0.4, legH/2, d/2 - 0.4]
  ];
  legPositions.forEach(pos => {
    const leg = new THREE.Mesh(legGeometry, metalMaterial);
    leg.position.set(pos[0], pos[1], pos[2]);
    leg.castShadow = true;
    group.add(leg);
  });

  // Felt Top
  const top = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.1, d - 0.4), feltMaterial);
  top.position.y = 1.55;
  top.receiveShadow = true;
  group.add(top);

  // Bumpers (Edges)
  const bumperThickness = 0.3;
  const bumperH = 0.2;
  const bumpers = [
    { bw: w, bd: bumperThickness, x: 0, z: d/2 - bumperThickness/2 },
    { bw: w, bd: bumperThickness, x: 0, z: -d/2 + bumperThickness/2 },
    { bw: bumperThickness, bd: d - bumperThickness*2, x: w/2 - bumperThickness/2, z: 0 },
    { bw: bumperThickness, bd: d - bumperThickness*2, x: -w/2 + bumperThickness/2, z: 0 },
  ];
  bumpers.forEach(b => {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(b.bw, bumperH, b.bd), woodMaterial);
    bumper.position.set(b.x, 1.6, b.z);
    bumper.castShadow = true;
    group.add(bumper);
  });

  // Pockets
  const pRad = 0.18;
  const pocketGeom = new THREE.CylinderGeometry(pRad, pRad, 0.11, 16);
  const pocketPositions = [
    [-w/2 + 0.3, 1.6, -d/2 + 0.3], [w/2 - 0.3, 1.6, -d/2 + 0.3],
    [-w/2 + 0.3, 1.6, 0], [w/2 - 0.3, 1.6, 0],
    [-w/2 + 0.3, 1.6, d/2 - 0.3], [w/2 - 0.3, 1.6, d/2 - 0.3]
  ];
  pocketPositions.forEach(pos => {
    const pocket = new THREE.Mesh(pocketGeom, pocketMaterial);
    pocket.position.set(pos[0], pos[1], pos[2]);
    group.add(pocket);
  });

  // Pool Balls
  const ballGeo = new THREE.SphereGeometry(0.08, 16, 16);
  const colors = [0xff0000, 0x0000ff, 0xffff00, 0xff8800, 0xffffff, 0x000000];
  for (let i=0; i<8; i++) {
    const ball = new THREE.Mesh(ballGeo, new THREE.MeshStandardMaterial({ color: colors[i%colors.length], roughness: 0.2 }));
    ball.position.set((Math.random() - 0.5) * (w-1), 1.65, (Math.random() - 0.5) * (d-1));
    ball.castShadow = true;
    group.add(ball);
  }

  return group;
};

export const buildTV = (w: number, d: number, isPremium: boolean = false) => {
  const group = new THREE.Group();
  const isWide = w > d;
  
  const bezelThick = 0.15;
  const tvW = isWide ? w : bezelThick;
  const tvD = isWide ? bezelThick : d;
  const tvH = isWide ? w * 0.56 : d * 0.56; // 16:9 aspect ratio roughly

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(tvW, tvH, tvD),
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.9 })
  );
  bezel.position.y = 2.5;
  bezel.castShadow = true;
  group.add(bezel);

  const screenW = isWide ? tvW - 0.1 : 0.16;
  const screenD = isWide ? 0.16 : tvD - 0.1;
  const screenColor = isPremium ? 0x0a192f : 0x1a365d; // Premium gets a sleeker dark blue
  
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(screenW, tvH - 0.1, screenD),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: screenColor, emissiveIntensity: isPremium ? 0.8 : 0.5 })
  );
  screen.position.set(0, 2.5, 0);
  group.add(screen);

  return group;
};

export const buildACUnit = (w: number, d: number) => {
  const group = new THREE.Group();
  const isWide = w > d;
  const acW = isWide ? w : 0.6;
  const acD = isWide ? 0.6 : d;

  const caseMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const ventMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });

  const mainBox = new THREE.Mesh(new THREE.BoxGeometry(acW, 0.8, acD), caseMaterial);
  mainBox.position.y = 3.5;
  mainBox.castShadow = true;
  group.add(mainBox);

  // Vents
  const ventW = isWide ? acW * 0.8 : 0.65;
  const ventD = isWide ? 0.65 : acD * 0.8;
  const vent = new THREE.Mesh(new THREE.BoxGeometry(ventW, 0.2, ventD), ventMaterial);
  vent.position.set(0, 3.2, 0);
  group.add(vent);

  // LED Indicator
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x00ffaa, emissive: 0x00ffaa, emissiveIntensity: 1 })
  );
  if (isWide) {
    led.position.set(acW/2 - 0.2, 3.5, acD/2);
  } else {
    led.position.set(acW/2, 3.5, acD/2 - 0.2);
  }
  group.add(led);

  return group;
};

