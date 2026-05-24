import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { Scene } from './Scene';
import { InteractionPrompt } from './InteractionPrompt';
import { PoolGameModal } from './PoolGameModal';
import { PasscodeModal } from './PasscodeModal';
import { useSocket } from '../hooks/useSocket';
import { useMediaStream } from '../hooks/useMediaStream';
import { usePeer } from '../hooks/usePeer';
import { useState } from 'react';

export const World: React.FC = () => {
  const [unlockedDoors, setUnlockedDoors] = useState<string[]>([]);
  const { stream: localStream } = useMediaStream();
  
  const { players, emitMove, emitSmoke, socketId } = useSocket(
    'default-room', 
    'Player-' + Math.floor(Math.random() * 1000),
    (newPlayerId) => {
      callPeer(newPlayerId);
    }
  );

  const { remoteStreams, callPeer } = usePeer(socketId, localStream);
  
  // UI States driven by Scene callbacks
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [isPoolModalOpen, setIsPoolModalOpen] = useState(false);
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);

  const handleUnlockPrivateRoom = () => {
    setUnlockedDoors(prev => [...prev, 'private-room']);
  };

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative">
      <Canvas shadows>
        <OrthographicCamera makeDefault position={[20, 20, 20]} zoom={30} near={-100} far={100} />
        <Scene 
          unlockedDoors={unlockedDoors} 
          localStream={localStream}
          players={players}
          remoteStreams={remoteStreams}
          emitMove={emitMove}
          emitSmoke={emitSmoke}
          onActionChange={setActiveAction}
          onOpenPool={() => setIsPoolModalOpen(true)}
          onOpenPasscode={() => {
            if (!unlockedDoors.includes('private-room')) setIsPasscodeModalOpen(true);
          }}
        />
      </Canvas>
      
      {/* UI Overlays */}
      <div className="absolute top-4 left-4 text-white z-50 pointer-events-none">
        <h1 className="text-xl font-bold drop-shadow-md">OLMEET</h1>
        <p className="text-sm opacity-80 drop-shadow-md">React Three Fiber Edition</p>
      </div>

      {activeAction === 'smoke' && <InteractionPrompt action="toggle smoke" keyBind="E" />}
      {activeAction === 'pool' && !isPoolModalOpen && <InteractionPrompt action="play pool" keyBind="E" />}
      {activeAction === 'passcode' && !unlockedDoors.includes('private-room') && !isPasscodeModalOpen && (
        <InteractionPrompt action="enter passcode" keyBind="E" />
      )}

      <PoolGameModal isOpen={isPoolModalOpen} onClose={() => setIsPoolModalOpen(false)} />
      <PasscodeModal isOpen={isPasscodeModalOpen} onClose={() => setIsPasscodeModalOpen(false)} onSuccess={handleUnlockPrivateRoom} />
    </div>
  );
};
