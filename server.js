const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
  socket.on('join', (room) => {
    const clients = io.sockets.adapter.rooms.get(room);
    const numClients = clients ? clients.size : 0;

    if (numClients >= 2) {
      socket.emit('full', room);
      return;
    }

    socket.join(room);
    socket.emit('joined', room, numClients === 0);

    if (numClients === 1) {
      io.to(room).emit('ready');
    }
  });

  socket.on('offer', (offer, room) => {
    socket.to(room).emit('offer', offer);
  });

  socket.on('answer', (answer, room) => {
    socket.to(room).emit('answer', answer);
  });

  socket.on('ice', (candidate, room) => {
    socket.to(room).emit('ice', candidate);
  });

  socket.on('leave', (room) => {
    socket.leave(room);
    socket.to(room).emit('peer-left');
  });

  socket.on('disconnecting', () => {
    socket.rooms.forEach((room) => {
      socket.to(room).emit('peer-left');
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
