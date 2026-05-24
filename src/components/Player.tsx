import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VideoBox } from './VideoBox';
import { useZones, Zone } from '../hooks/useZones';

interface PlayerProps {
  position: { x: number, y: number, z: number };
  name: string;
  isLocal?: boolean;
  scene: THREE.Scene;
  cssScene: THREE.Scene;
  stream: MediaStream | null;
  localZone?: Zone;
  isSmoking?: boolean;
}

// Shared AudioContext
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

export const Player: React.FC<PlayerProps> = ({ 
  position, 
  name, 
  isLocal, 
  scene, 
  cssScene, 
  stream,
  localZone,
  isSmoking
}) => {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const pannerRef = useRef<PannerNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  
  const remoteZone = useZones(position);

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

    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 20000; // Default: no filtering

    const source = audioContext.createMediaStreamSource(stream);
    
    // Chain: Source -> Filter -> Gain -> Panner -> Destination
    source.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(audioContext.destination);

    pannerRef.current = panner;
    sourceRef.current = source;
    gainRef.current = gain;
    filterRef.current = filter;

    return () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
      panner.disconnect();
    };
  }, [isLocal, stream]);

  // Handle Zone-based Audio Isolation
  useEffect(() => {
    if (isLocal || !gainRef.current || !filterRef.current) return;

    const inSameZone = localZone?.id === remoteZone?.id;
    const eitherInPrivate = localZone?.type === 'private' || remoteZone?.type === 'private';
    const eitherInGlass = localZone?.type === 'glass' || remoteZone?.type === 'glass';

    if (inSameZone) {
      gainRef.current.gain.setTargetAtTime(1, audioContext.currentTime, 0.1);
      filterRef.current.frequency.setTargetAtTime(20000, audioContext.currentTime, 0.1);
    } else if (eitherInPrivate) {
      // Mute if either is in a private room and they are not in the same room
      gainRef.current.gain.setTargetAtTime(0, audioContext.currentTime, 0.1);
    } else if (eitherInGlass) {
      // Muffle if either is in a glass room and they are not in the same room
      gainRef.current.gain.setTargetAtTime(0.4, audioContext.currentTime, 0.1);
      filterRef.current.frequency.setTargetAtTime(800, audioContext.currentTime, 0.1);
    } else {
      // Both in public zones but different ones (if that's possible) or one in public one in glass/private (handled above)
      gainRef.current.gain.setTargetAtTime(1, audioContext.currentTime, 0.1);
      filterRef.current.frequency.setTargetAtTime(20000, audioContext.currentTime, 0.1);
    }
  }, [isLocal, localZone, remoteZone]);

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
      localZone={localZone}
      isLocal={isLocal}
      isSmoking={isSmoking}
    />
  );
};
