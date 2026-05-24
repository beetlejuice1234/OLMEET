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

export const World: React.FC = () => {
  const { containerRef, scene, cssScene } = useThree();
  const localPosition = useMovement();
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

  useEffect(() => {
    emitMove(localPosition);
  }, [localPosition, emitMove]);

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
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [localZone, emitSmoke]);

  useEffect(() => {
    if (localZone?.action !== 'smoke' && isSmoking) {
      setIsSmoking(false);
      emitSmoke(false);
    }
  }, [localZone, isSmoking, emitSmoke]);

  return (
    <div ref={containerRef} className="w-full h-screen bg-black overflow-hidden">
      <Map scene={scene} />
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
      <PoolGameModal 
        isOpen={isPoolModalOpen} 
        onClose={() => setIsPoolModalOpen(false)} 
      />
    </div>
  );
};
