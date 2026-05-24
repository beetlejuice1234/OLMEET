import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

interface VideoBoxProps {
  stream: MediaStream | null;
  cssScene: THREE.Scene;
  position: { x: number, y: number, z: number };
}

export const VideoBox: React.FC<VideoBoxProps> = ({ stream, cssScene, position }) => {
  const cssObjectRef = useRef<CSS3DObject | null>(null);

  useEffect(() => {
    const container = document.createElement('div');
    
    // Premium Look
    Object.assign(container.style, {
      width: '320px',
      height: '240px',
      background: '#1a1a1a',
      borderRadius: '16px',
      padding: '8px',
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
      border: '1px solid rgba(255,255,255,0.1)',
      transformStyle: 'preserve-3d',
    });

    // 3D Thickness effect
    for (let i = 1; i <= 5; i++) {
      const layer = document.createElement('div');
      Object.assign(layer.style, {
        position: 'absolute',
        top: '0', left: '0', right: '0', bottom: '0',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.05)',
        transform: `translateZ(${-i}px)`,
        background: 'rgba(0,0,0,0.2)',
        pointerEvents: 'none'
      });
      container.appendChild(layer);
    }

    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true; // Audio handled by Web Audio API
    Object.assign(video.style, {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      borderRadius: '12px',
      boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)',
    });
    
    // Glowing border
    const glow = document.createElement('div');
    Object.assign(glow.style, {
      position: 'absolute',
      top: '-4px', left: '-4px', right: '-4px', bottom: '-4px',
      borderRadius: '20px',
      background: 'linear-gradient(45deg, #00f2fe 0%, #4facfe 100%)',
      zIndex: '-1',
      opacity: '0.4',
      filter: 'blur(12px)',
    });

    container.appendChild(video);
    container.appendChild(glow);

    const cssObject = new CSS3DObject(container);
    cssObject.scale.set(0.01, 0.01, 0.01);
    cssObjectRef.current = cssObject;
    cssScene.add(cssObject);

    if (stream) {
      video.srcObject = stream;
    }

    return () => {
      cssScene.remove(cssObject);
    };
  }, [cssScene]);

  useEffect(() => {
    if (cssObjectRef.current) {
      cssObjectRef.current.position.set(position.x, position.y + 2, position.z);
      // Isometric tilt
      cssObjectRef.current.rotation.set(-Math.PI / 6, Math.PI / 4, 0);
    }
  }, [position]);

  useEffect(() => {
    const video = cssObjectRef.current?.element.querySelector('video');
    if (video && video.srcObject !== stream) {
      video.srcObject = stream;
    }
  }, [stream]);

  return null;
};
