# Real-time Movement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a Socket.io server to synchronize player positions and movement in real-time.

**Architecture:** A lightweight Node.js/Express server will handle Socket.io connections. Clients will emit `move` events on WASD input; the server will broadcast these updates to all other clients in the same room.

**Tech Stack:** Node.js, Express, Socket.io, Socket.io-client.

---

### Task 1: Socket.io Server Setup

**Files:**
- Create: `server/index.js`
- Modify: `package.json`

- [ ] **Step 1: Install server dependencies**
Run: `npm install express socket.io cors`
Run: `npm install -D nodemon`

- [ ] **Step 2: Create basic Express/Socket.io server**
Create: `server/index.js`
```javascript
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const players = {};

io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  socket.on('join', (data) => {
    const { roomId, name, position } = data;
    socket.join(roomId);
    
    players[socket.id] = { id: socket.id, roomId, name, position };
    
    // Send existing players in the room to the new user
    const roomPlayers = Object.values(players).filter(p => p.roomId === roomId && p.id !== socket.id);
    socket.emit('currentPlayers', roomPlayers);
    
    // Broadcast new player to others in the room
    socket.to(roomId).emit('playerJoined', players[socket.id]);
  });

  socket.on('move', (data) => {
    if (players[socket.id]) {
      players[socket.id].position = data.position;
      socket.to(players[socket.id].roomId).emit('playerMoved', {
        id: socket.id,
        position: data.position
      });
    }
  });

  socket.on('disconnect', () => {
    if (players[socket.id]) {
      const roomId = players[socket.id].roomId;
      socket.to(roomId).emit('playerLeft', socket.id);
      delete players[socket.id];
    }
    console.log('user disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

- [ ] **Step 3: Add server start script**
Modify: `package.json`
```json
"scripts": {
  "dev:server": "nodemon server/index.js",
  ...
}
```

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: setup socket.io server for movement syncing"
```

---

### Task 2: Client-side Movement & Syncing

**Files:**
- Create: `src/hooks/useSocket.ts`
- Create: `src/components/Player.tsx`
- Modify: `src/components/World.tsx`
- Create: `src/hooks/useMovement.ts`

- [x] **Step 1: Create useSocket hook**
Create: `src/hooks/useSocket.ts`
```typescript
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = (roomId: string, name: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [players, setPlayers] = useState<any[]>([]);

  useEffect(() => {
    const socket = io('http://localhost:3001');
    socketRef.current = socket;

    socket.emit('join', { roomId, name, position: { x: 0, y: 0, z: 0 } });

    socket.on('currentPlayers', (serverPlayers) => {
      setPlayers(serverPlayers);
    });

    socket.on('playerJoined', (newPlayer) => {
      setPlayers((prev) => [...prev, newPlayer]);
    });

    socket.on('playerMoved', (data) => {
      setPlayers((prev) => prev.map(p => p.id === data.id ? { ...p, position: data.position } : p));
    });

    socket.on('playerLeft', (id) => {
      setPlayers((prev) => prev.filter(p => p.id !== id));
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId, name]);

  const emitMove = (position: { x: number, y: number, z: number }) => {
    socketRef.current?.emit('move', { position });
  };

  return { players, emitMove };
};
```

- [x] **Step 2: Create useMovement hook**
Create: `src/hooks/useMovement.ts`
```typescript
import { useEffect, useState } from 'react';

export const useMovement = () => {
  const [position, setPosition] = useState({ x: 0, y: 0, z: 0 });
  const speed = 0.2;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPosition((prev) => {
        const next = { ...prev };
        if (e.key === 'w' || e.key === 'ArrowUp') {
          next.x -= speed;
          next.z -= speed;
        }
        if (e.key === 's' || e.key === 'ArrowDown') {
          next.x += speed;
          next.z += speed;
        }
        if (e.key === 'a' || e.key === 'ArrowLeft') {
          next.x -= speed;
          next.z += speed;
        }
        if (e.key === 'd' || e.key === 'ArrowRight') {
          next.x += speed;
          next.z -= speed;
        }
        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return position;
};
```

- [x] **Step 3: Create Player component**
Create: `src/components/Player.tsx`
```typescript
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PlayerProps {
  position: { x: number, y: number, z: number };
  name: string;
  isLocal?: boolean;
  scene: THREE.Scene;
}

export const Player: React.FC<PlayerProps> = ({ position, name, isLocal, scene }) => {
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: isLocal ? 0x00ff00 : 0x0000ff });
    const mesh = new THREE.Mesh(geometry, material);
    meshRef.current = mesh;
    scene.add(mesh);

    return () => {
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
    };
  }, [scene, isLocal]);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(position.x, 0.5, position.z);
    }
  }, [position]);

  return null;
};
```

- [x] **Step 4: Update World component to include players**
Modify: `src/components/World.tsx`
```typescript
import React, { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '../hooks/useThree';
import { useSocket } from '../hooks/useSocket';
import { useMovement } from '../hooks/useMovement';
import { Player } from './Player';

export const World: React.FC = () => {
  const { containerRef, scene } = useThree();
  const localPosition = useMovement();
  const { players, emitMove } = useSocket('default-room', 'Player-' + Math.floor(Math.random() * 1000));

  useEffect(() => {
    emitMove(localPosition);
  }, [localPosition]);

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
    <div ref={containerRef} className="w-full h-screen bg-black">
      <Player scene={scene} position={localPosition} name="Me" isLocal />
      {players.map((p) => (
        <Player key={p.id} scene={scene} position={p.position} name={p.name} />
      ))}
    </div>
  );
};
```

- [x] **Step 5: Commit**
```bash
git add .
git commit -m "feat: implement real-time movement syncing"
```
