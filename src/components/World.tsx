import React, { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '../hooks/useThree';
import { useSocket } from '../hooks/useSocket';
import { useMovement } from '../hooks/useMovement';
import { useMediaStream } from '../hooks/useMediaStream';
import { usePeer } from '../hooks/usePeer';
import { useZones } from '../hooks/useZones';
import { Player } from './Player';
import { Map } from './Map';

export const World: React.FC = () => {
  const { containerRef, scene, cssScene } = useThree();
  const localPosition = useMovement();
  const { stream: localStream } = useMediaStream();
  const localZone = useZones(localPosition);
  
  const { players, emitMove, socketId } = useSocket(
    'default-room', 
    'Player-' + Math.floor(Math.random() * 1000),
    (newPlayerId) => {
      callPeer(newPlayerId);
    }
  );

  const { remoteStreams, callPeer } = usePeer(socketId, localStream);

  useEffect(() => {
    emitMove(localPosition);
  }, [localPosition, emitMove]);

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
        />
      ))}
    </div>
  );
};
