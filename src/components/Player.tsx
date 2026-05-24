import React, { useEffect, useRef } from 'react';
import { VideoBox } from './VideoBox';
import { useZones, Zone } from '../hooks/useZones';
import { TILE_SIZE } from './World';

interface PlayerProps {
  position: { x: number, y: number, z: number };
  isLocal?: boolean;
  stream: MediaStream | null;
  localZone?: Zone;
  isSmoking?: boolean;
}

const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

export const Player: React.FC<PlayerProps> = ({ 
  position, 
  isLocal, 
  stream,
  localZone,
  isSmoking
}) => {
  const pannerRef = useRef<PannerNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  
  const remoteZone = useZones(position);

  // Spatial Audio Setup
  useEffect(() => {
    if (isLocal || !stream) return;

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
      gainRef.current.gain.setTargetAtTime(0, audioContext.currentTime, 0.1);
    } else if (eitherInGlass) {
      gainRef.current.gain.setTargetAtTime(0.4, audioContext.currentTime, 0.1);
      filterRef.current.frequency.setTargetAtTime(800, audioContext.currentTime, 0.1);
    } else {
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

  return (
    <div 
      className="absolute flex flex-col items-center justify-center"
      style={{
        left: position.x * TILE_SIZE,
        top: position.z * TILE_SIZE,
        transform: 'translate(-50%, -50%)',
        zIndex: 20,
        transition: isLocal ? 'none' : 'left 0.1s linear, top 0.1s linear'
      }}
    >
      <VideoBox 
        stream={stream} 
        localZone={localZone}
        remoteZone={remoteZone}
        isLocal={isLocal}
        isSmoking={isSmoking}
      />
    </div>
  );
};
