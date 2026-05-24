# Core Infrastructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the React project and set up a basic, responsive Three.js isometric world.

**Architecture:** Use React for state management and Three.js for the rendering engine. An `OrthographicCamera` will provide the isometric projection.

**Tech Stack:** React (Vite), TypeScript, Three.js, Tailwind CSS.

---

### Task 1: Project Scaffolding

**Files:**
- Modify: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`

- [ ] **Step 1: Install dependencies**
Run: `npm install three @types/three socket.io-client peerjs lucide-react clsx tailwind-merge`
Run: `npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom tailwindcss postcss autoprefixer`

- [ ] **Step 2: Configure Tailwind**
Run: `npx tailwindcss init -p`
Modify: `tailwind.config.js`
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

- [ ] **Step 3: Create Vite config**
Create: `vite.config.ts`
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  }
})
```

- [ ] **Step 4: Create index.html**
Create: `index.html`
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>OLMEET - Virtual Office</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "chore: initial project scaffolding"
```

---

### Task 2: Three.js World Setup

**Files:**
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/components/World.tsx`
- Create: `src/hooks/useThree.ts`

- [ ] **Step 1: Create useThree hook for scene management**
Create: `src/hooks/useThree.ts`
```typescript
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer';

export const useThree = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>(new THREE.Scene());
  const cssSceneRef = useRef<THREE.Scene>(new THREE.Scene());

  useEffect(() => {
    if (!containerRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / height;
    const d = 20;

    // Isometric Camera
    const camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 1, 1000);
    camera.position.set(20, 20, 20);
    camera.lookAt(0, 0, 0);

    // WebGL Renderer (for floor/walls)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // CSS3D Renderer (for video feeds)
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(width, height);
    cssRenderer.domElement.style.position = 'absolute';
    cssRenderer.domElement.style.top = '0';
    cssRenderer.domElement.style.pointerEvents = 'none';
    containerRef.current.appendChild(cssRenderer.domElement);

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(sceneRef.current, camera);
      cssRenderer.render(cssSceneRef.current, camera);
    };
    animate();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const a = w / h;
      camera.left = -d * a;
      camera.right = d * a;
      camera.top = d;
      camera.bottom = -d;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cssRenderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      containerRef.current?.removeChild(renderer.domElement);
      containerRef.current?.removeChild(cssRenderer.domElement);
    };
  }, []);

  return { containerRef, scene: sceneRef.current, cssScene: cssSceneRef.current };
};
```

- [ ] **Step 2: Create World component**
Create: `src/components/World.tsx`
```typescript
import React, { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '../hooks/useThree';

export const World: React.FC = () => {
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
```

- [ ] **Step 3: Setup App.tsx**
Create: `src/App.tsx`
```typescript
import React from 'react';
import { World } from './components/World';

function App() {
  return (
    <div className="App">
      <World />
      <div className="fixed top-4 left-4 text-white z-50">
        <h1 className="text-xl font-bold">OLMEET</h1>
        <p className="text-sm opacity-50">Isometric Virtual Office</p>
      </div>
    </div>
  );
}

export default App;
```

- [ ] **Step 4: Commit**
```bash
git add src/
git commit -m "feat: setup basic isometric three.js world"
```
