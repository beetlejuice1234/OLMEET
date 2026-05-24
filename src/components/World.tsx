import React, { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '../hooks/useThree';
import { useSocket } from '../hooks/useSocket';
import { useMovement } from '../hooks/useMovement';
import { useMediaStream } from '../hooks/useMediaStream';
import { usePeer } from '../hooks/usePeer';
import { Player } from './Player';

export const World: React.FC = () => {
  const { containerRef, scene, cssScene } = useThree();
  const localPosition = useMovement();
  const { stream: localStream } = useMediaStream();
  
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

  useEffect(() => {
    const grid = new THREE.GridHelper(40, 40, 0x888888, 0x444444);
    const geometry = new THREE.PlaneGeometry(40, 40);
    const material = new THREE.MeshBasicMaterial({ color: 0x222222, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(geometry, material);
    plane.rotation.x = Math.PI / 2;
    plane.position.y = -0.01;
    
    scene.add(grid);
    scene.add(plane);

    return () => {
      scene.remove(grid);
      scene.remove(plane);
      geometry.dispose();
      material.dispose();
    };
  }, [scene]);

  return (
    <div ref={containerRef} className="w-full h-screen bg-black overflow-hidden">
      <Player 
        scene={scene} 
        cssScene={cssScene}
        position={localPosition} 
        name="Me" 
        isLocal 
        stream={localStream}
      />
      {players.map((p) => (
        <Player 
          key={p.id} 
          scene={scene} 
          cssScene={cssScene}
          position={p.position} 
          name={p.name} 
          stream={remoteStreams[p.id] || null}
        />
      ))}
    </div>
  );
};
