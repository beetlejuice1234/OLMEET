import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '../hooks/useThree';
import { useSocket } from '../hooks/useSocket';
import { useMovement } from '../hooks/useMovement';
import { useMediaStream } from '../hooks/useMediaStream';
import { usePeer } from '../hooks/usePeer';
import { useZones } from '../hooks/useZones';
import { Player } from './Player';
import { Map } from './Map';
import { InteractionPrompt } from './InteractionPrompt';
import { PoolGameModal } from './PoolGameModal';
import { PasscodeModal } from './PasscodeModal';

export const World: React.FC = () => {
  const { containerRef, scene, cssScene, camera } = useThree();
  const [unlockedDoors, setUnlockedDoors] = useState<string[]>([]);
  const localPosition = useMovement(unlockedDoors);
  const { stream: localStream } = useMediaStream();
  const localZone = useZones(localPosition);
  
  const { players, emitMove, emitSmoke, socketId } = useSocket(
    'default-room', 
    'Player-' + Math.floor(Math.random() * 1000),
    (newPlayerId) => {
      callPeer(newPlayerId);
    }
  );

  const { remoteStreams, callPeer } = usePeer(socketId, localStream);
  const [isSmoking, setIsSmoking] = useState(false);
  const [isPoolModalOpen, setIsPoolModalOpen] = useState(false);
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);

  useEffect(() => {
    emitMove(localPosition);
    
    // Update camera position to follow player
    if (camera) {
      camera.position.set(localPosition.x + 20, 20, localPosition.z + 20);
      camera.lookAt(localPosition.x, 0, localPosition.z);
    }
  }, [localPosition, emitMove, camera]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'e') {
        if (localZone?.action === 'smoke') {
          setIsSmoking(prev => {
            const newState = !prev;
            emitSmoke(newState);
            return newState;
          });
        } else if (localZone?.action === 'pool') {
          setIsPoolModalOpen(true);
        } else if (localZone?.action === 'passcode') {
          if (!unlockedDoors.includes('private-room')) {
            setIsPasscodeModalOpen(true);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [localZone, emitSmoke, unlockedDoors]);

  useEffect(() => {
    if (localZone?.action !== 'smoke' && isSmoking) {
      setIsSmoking(false);
      emitSmoke(false);
    }
  }, [localZone, isSmoking, emitSmoke]);

  const handleUnlockPrivateRoom = () => {
    setUnlockedDoors(prev => [...prev, 'private-room']);
  };

  return (
    <div ref={containerRef} className="w-full h-screen bg-black overflow-hidden">
      <Map scene={scene} unlockedDoors={unlockedDoors} />
      <Player 
        scene={scene} 
        cssScene={cssScene}
        position={localPosition} 
        name="Me" 
        isLocal 
        stream={localStream}
        localZone={localZone}
        isSmoking={isSmoking}
      />
      {players.map((p) => (
        <Player 
          key={p.id} 
          scene={scene} 
          cssScene={cssScene}
          position={p.position} 
          name={p.name} 
          stream={remoteStreams[p.id] || null}
          localZone={localZone}
          isSmoking={p.isSmoking}
        />
      ))}
      {localZone?.action === 'smoke' && (
        <InteractionPrompt action="toggle smoke" keyBind="E" />
      )}
      {localZone?.action === 'pool' && !isPoolModalOpen && (
        <InteractionPrompt action="play pool" keyBind="E" />
      )}
      {localZone?.action === 'passcode' && !unlockedDoors.includes('private-room') && !isPasscodeModalOpen && (
        <InteractionPrompt action="enter passcode" keyBind="E" />
      )}
      <PoolGameModal 
        isOpen={isPoolModalOpen} 
        onClose={() => setIsPoolModalOpen(false)} 
      />
      <PasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={handleUnlockPrivateRoom}
      />
    </div>
  );
};
