import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { MediaConnection } from 'peerjs';

export const usePeer = (socketId: string | undefined, localStream: MediaStream | null) => {
  const [peer, setPeer] = useState<Peer | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<{ [peerId: string]: MediaStream }>({});
  const callsRef = useRef<{ [peerId: string]: MediaConnection }>({});

  useEffect(() => {
    if (!socketId) return;

    const newPeer = new Peer(socketId, {
      host: 'localhost',
      port: 3001,
      path: '/peerjs'
    });

    setPeer(newPeer);

    newPeer.on('call', (call) => {
      if (localStream) {
        call.answer(localStream);
        call.on('stream', (remoteStream) => {
          setRemoteStreams((prev) => ({
            ...prev,
            [call.peer]: remoteStream,
          }));
        });
        callsRef.current[call.peer] = call;
      }
    });

    return () => {
      newPeer.destroy();
    };
  }, [socketId, localStream]);

  const callPeer = useCallback((peerId: string) => {
    if (!peer || !localStream || peerId === peer.id) return;

    const call = peer.call(peerId, localStream);
    call.on('stream', (remoteStream) => {
      setRemoteStreams((prev) => ({
        ...prev,
        [peerId]: remoteStream,
      }));
    });
    callsRef.current[peerId] = call;
  }, [peer, localStream]);

  return { peer, remoteStreams, callPeer };
};

