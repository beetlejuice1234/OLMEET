import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { ExpressPeerServer } from 'peer';

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const peerServer = ExpressPeerServer(server, {
  debug: true,
  path: '/peerjs'
});

app.use('/peerjs', peerServer);

const players = {};

io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  socket.on('join', (data) => {
    const { roomId, name, position, isSmoking } = data;
    socket.join(roomId);
    
    players[socket.id] = { id: socket.id, roomId, name, position, isSmoking: isSmoking || false };
    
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

  socket.on('toggleSmoke', (isSmoking) => {
    if (players[socket.id]) {
      players[socket.id].isSmoking = isSmoking;
      socket.to(players[socket.id].roomId).emit('playerSmoking', {
        id: socket.id,
        isSmoking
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
