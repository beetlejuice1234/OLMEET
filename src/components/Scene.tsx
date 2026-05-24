import React, { useEffect, useState, useRef } from 'react';
import { useFrame, useThree as useR3F } from '@react-three/fiber';
import { Map } from './Map';
import { Player } from './Player';
import { useZones } from '../hooks/useZones';
import mapData from '../data/map.json';

interface SceneProps {
  unlockedDoors: string[];
  localStream: MediaStream | null;
  players: any[];
  remoteStreams: Record<string, MediaStream>;
  emitMove: (pos: {x: number, y: number, z: number}) => void;
  emitSmoke: (isSmoking: boolean) => void;
  onActionChange: (action: string | null) => void;
  onOpenPool: () => void;
  onOpenPasscode: () => void;
}

export const Scene: React.FC<SceneProps> = ({
  unlockedDoors,
  localStream,
  players,
  remoteStreams,
  emitMove,
  emitSmoke,
  onActionChange,
  onOpenPool,
  onOpenPasscode
}) => {
  const { camera, scene } = useR3F();
  const [position, setPosition] = useState({ x: 0, y: 0, z: 18 });
  const positionRef = useRef({ x: 0, y: 0, z: 18 });
  const [isSmoking, setIsSmoking] = useState(false);
  const keys = useRef<{ [key: string]: boolean }>({});
  
  const localZone = useZones(position);

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.current[key] = true;
      
      if (key === 'e') {
        if (localZone?.action === 'smoke') {
          setIsSmoking(prev => {
            emitSmoke(!prev);
            return !prev;
          });
        } else if (localZone?.action === 'pool') {
          onOpenPool();
        } else if (localZone?.action === 'passcode') {
          onOpenPasscode();
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [localZone, emitSmoke, onOpenPool, onOpenPasscode]);

  // Update UI Action Prompt
  useEffect(() => {
    onActionChange(localZone?.action || null);
    if (localZone?.action !== 'smoke' && isSmoking) {
      setIsSmoking(false);
      emitSmoke(false);
    }
  }, [localZone?.action, isSmoking, emitSmoke, onActionChange]);

  // Movement & Camera Loop
  useFrame(() => {
    const speed = 0.15;
    const playerRadius = 0.4;
    let dx = 0;
    let dz = 0;

    if (keys.current['w'] || keys.current['arrowup']) { dx -= speed; dz -= speed; }
    if (keys.current['s'] || keys.current['arrowdown']) { dx += speed; dz += speed; }
    if (keys.current['a'] || keys.current['arrowleft']) { dx -= speed; dz += speed; }
    if (keys.current['d'] || keys.current['arrowright']) { dx += speed; dz -= speed; }

    if (dx !== 0 && dz !== 0) {
      const length = Math.sqrt(dx * dx + dz * dz);
      dx = (dx / length) * speed * 1.414;
      dz = (dz / length) * speed * 1.414;
    }

    const checkCollision = (x: number, z: number) => {
      if (x < -20 || x > 40 || z < -20 || z > 40) return true;
      for (const wall of mapData.walls) {
        if ((wall as any).isDoor && unlockedDoors.includes((wall as any).doorId)) continue;
        if (
          x + playerRadius > wall.x &&
          x - playerRadius < wall.x + wall.w &&
          z + playerRadius > wall.z &&
          z - playerRadius < wall.z + wall.h
        ) {
          return true;
        }
      }
      return false;
    };

    if (dx !== 0 || dz !== 0) {
      let newX = positionRef.current.x + dx;
      let newZ = positionRef.current.z + dz;

      if (checkCollision(newX, newZ)) {
        if (!checkCollision(newX, positionRef.current.z)) newZ = positionRef.current.z;
        else if (!checkCollision(positionRef.current.x, newZ)) newX = positionRef.current.x;
        else { newX = positionRef.current.x; newZ = positionRef.current.z; }
      }

      if (newX !== positionRef.current.x || newZ !== positionRef.current.z) {
        positionRef.current = { x: newX, y: 0, z: newZ };
        setPosition(positionRef.current);
        emitMove(positionRef.current);
      }
    }

    // Camera follow
    camera.position.lerp({ x: positionRef.current.x + 20, y: 20, z: positionRef.current.z + 20 } as any, 0.1);
    camera.lookAt(positionRef.current.x, 0, positionRef.current.z);
  });

  return (
    <>
      <Map scene={scene} unlockedDoors={unlockedDoors} />
      <Player 
        position={position} 
        isLocal 
        stream={localStream}
        localZone={localZone}
        isSmoking={isSmoking}
      />
      {players.map((p) => (
        <Player 
          key={p.id} 
          position={p.position} 
          stream={remoteStreams[p.id] || null}
          localZone={localZone}
          isSmoking={p.isSmoking}
        />
      ))}
    </>
  );
};
