import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VideoBox } from './VideoBox';

interface PlayerProps {
  position: { x: number, y: number, z: number };
  name: string;
  isLocal?: boolean;
  scene: THREE.Scene;
  cssScene: THREE.Scene;
  stream: MediaStream | null;
}

// Shared AudioContext
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

export const Player: React.FC<PlayerProps> = ({ 
  position, 
  name, 
  isLocal, 
  scene, 
  cssScene, 
  stream 
}) => {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const pannerRef = useRef<PannerNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Spatial Audio Setup
  useEffect(() => {
    if (isLocal || !stream) return;

    // Resume context if it was suspended (browser policy)
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const panner = audioContext.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.maxDistance = 10000;
    panner.rolloffFactor = 1;

    const source = audioContext.createMediaStreamSource(stream);
    source.connect(panner);
    panner.connect(audioContext.destination);

    pannerRef.current = panner;
    sourceRef.current = source;

    return () => {
      source.disconnect();
      panner.disconnect();
    };
  }, [isLocal, stream]);

  // Update Panner Position
  useEffect(() => {
    if (pannerRef.current) {
      pannerRef.current.positionX.setTargetAtTime(position.x, audioContext.currentTime, 0.1);
      pannerRef.current.positionY.setTargetAtTime(position.y, audioContext.currentTime, 0.1);
      pannerRef.current.positionZ.setTargetAtTime(position.z, audioContext.currentTime, 0.1);
    }
  }, [position]);

  // Update Listener Position (if local player)
  useEffect(() => {
    if (isLocal) {
      audioContext.listener.positionX.setTargetAtTime(position.x, audioContext.currentTime, 0.1);
      audioContext.listener.positionY.setTargetAtTime(position.y, audioContext.currentTime, 0.1);
      audioContext.listener.positionZ.setTargetAtTime(position.z, audioContext.currentTime, 0.1);
    }
  }, [isLocal, position]);

  // Visual representation (floor shadow/indicator)
  useEffect(() => {
    const geometry = new THREE.CircleGeometry(0.5, 32);
    const material = new THREE.MeshBasicMaterial({ 
      color: isLocal ? 0x00ff00 : 0x0000ff,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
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
      meshRef.current.position.set(position.x, 0.01, position.z);
    }
  }, [position]);

  return (
    <VideoBox 
      stream={stream} 
      cssScene={cssScene} 
      position={position} 
    />
  );
};
