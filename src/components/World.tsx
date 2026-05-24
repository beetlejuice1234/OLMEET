import React, { useEffect, useState } from 'react';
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

export const TILE_SIZE = 40;

export const World: React.FC = () => {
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

  // Camera tracking
  const worldStyle: React.CSSProperties = {
    transform: `translate(calc(50vw - ${localPosition.x * TILE_SIZE}px), calc(50vh - ${localPosition.z * TILE_SIZE}px))`,
    transition: 'transform 0.1s linear',
    willChange: 'transform'
  };

  return (
    <div className="w-full h-screen bg-[#111] overflow-hidden relative font-sans text-white">
      {/* 2D Camera Viewport */}
      <div className="absolute top-0 left-0 w-full h-full" style={worldStyle}>
        
        {/* The Map */}
        <Map unlockedDoors={unlockedDoors} />
        
        {/* Players */}
        <Player 
          position={localPosition} 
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

      </div>
      
      {/* UI Overlays */}
      <div className="absolute top-4 left-4 z-50 pointer-events-none drop-shadow-md">
        <h1 className="text-2xl font-bold tracking-wider">OLMEET</h1>
        <p className="text-sm text-gray-400 font-medium tracking-widest">2D EDITION</p>
      </div>

      {localZone?.action === 'smoke' && (
        <InteractionPrompt action="toggle smoke" keyBind="E" />
      )}
      {localZone?.action === 'pool' && !isPoolModalOpen && (
        <InteractionPrompt action="play pool" keyBind="E" />
      )}
      {localZone?.action === 'passcode' && !unlockedDoors.includes('private-room') && !isPasscodeModalOpen && (
        <InteractionPrompt action="enter passcode" keyBind="E" />
      )}

      <PoolGameModal isOpen={isPoolModalOpen} onClose={() => setIsPoolModalOpen(false)} />
      <PasscodeModal isOpen={isPasscodeModalOpen} onClose={() => setIsPasscodeModalOpen(false)} onSuccess={handleUnlockPrivateRoom} />
    </div>
  );
};
