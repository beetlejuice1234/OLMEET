import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = (roomId: string, name: string, onPlayerJoined?: (id: string) => void) => {
  const socketRef = useRef<Socket | null>(null);
  const [players, setPlayers] = useState<any[]>([]);
  const [socketId, setSocketId] = useState<string>();

  useEffect(() => {
    const socket = io('http://localhost:3001');
    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketId(socket.id);
      socket.emit('join', { roomId, name, position: { x: 0, y: 0, z: 0 }, isSmoking: false });
    });

    socket.on('currentPlayers', (serverPlayers) => {
      setPlayers(serverPlayers);
    });

    socket.on('playerJoined', (newPlayer) => {
      setPlayers((prev) => [...prev, newPlayer]);
      onPlayerJoined?.(newPlayer.id);
    });

    socket.on('playerMoved', (data) => {
      setPlayers((prev) => prev.map(p => p.id === data.id ? { ...p, position: data.position } : p));
    });

    socket.on('playerSmoking', (data) => {
      setPlayers((prev) => prev.map(p => p.id === data.id ? { ...p, isSmoking: data.isSmoking } : p));
    });

    socket.on('playerLeft', (id) => {
      setPlayers((prev) => prev.filter(p => p.id !== id));
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId, name, onPlayerJoined]);

  const emitMove = (position: { x: number, y: number, z: number }) => {
    socketRef.current?.emit('move', { position });
  };

  const emitSmoke = (isSmoking: boolean) => {
    socketRef.current?.emit('toggleSmoke', isSmoking);
  };

  return { players, emitMove, emitSmoke, socketId };
};
