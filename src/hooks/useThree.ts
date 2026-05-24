import { useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

export const useThree = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>(new THREE.Scene());
  const cssSceneRef = useRef<THREE.Scene>(new THREE.Scene());
  
  const camera = useMemo(() => {
    const aspect = window.innerWidth / window.innerHeight;
    const d = 15; // Zoomed in a bit more
    const cam = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 1, 1000);
    cam.position.set(20, 20, 20);
    cam.lookAt(0, 0, 0);
    return cam;
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const d = 15;

    // WebGL Renderer (for floor/walls)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    // CSS3D Renderer (for video feeds)
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(width, height);
    cssRenderer.domElement.style.position = 'absolute';
    cssRenderer.domElement.style.top = '0';
    cssRenderer.domElement.style.pointerEvents = 'none';
    containerRef.current.appendChild(cssRenderer.domElement);

    let requestRef: number;
    const animate = () => {
      requestRef = requestAnimationFrame(animate);
      renderer.render(sceneRef.current, camera);
      cssRenderer.render(cssSceneRef.current, camera);
    };
    requestRef = requestAnimationFrame(animate);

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
      cancelAnimationFrame(requestRef);
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
      containerRef.current?.removeChild(cssRenderer.domElement);
    };
  }, [camera]);

  return { containerRef, scene: sceneRef.current, cssScene: cssSceneRef.current, camera };
};

