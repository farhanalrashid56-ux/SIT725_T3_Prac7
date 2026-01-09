const express = require('express');
const http = require('http');

const app = express();
const server = http.createServer(app); // Create HTTP server from Express app
const io = require('socket.io')(server); // Attach Socket.IO to the HTTP server

const PORT = process.env.PORT || 3000;

// Serve static front-end files from /public
app.use(express.static('public'));

// Shared (in-memory) state for all connected clients
const state = {
  likes: 0,
  claps: 0,
  usersOnline: 0,
};

// Helper: broadcast the current state to everyone
function broadcastState() {
  io.emit('state:update', state);
}

io.on('connection', (socket) => {
  state.usersOnline += 1;
  console.log('User connected:', socket.id);

  // Send current state to the newly connected client
  socket.emit('state:update', state);

  // Client sends: { type: 'like' } or { type: 'clap' }
  socket.on('reaction:add', (payload) => {
    if (!payload || typeof payload.type !== 'string') return;

    if (payload.type === 'like') state.likes += 1;
    if (payload.type === 'clap') state.claps += 1;

    broadcastState();
  });

  // Reset counters (simple demo feature)
  socket.on('reaction:reset', () => {
    state.likes = 0;
    state.claps = 0;
    broadcastState();
  });

  socket.on('disconnect', () => {
    state.usersOnline = Math.max(0, state.usersOnline - 1);
    console.log('User disconnected:', socket.id);
    broadcastState();
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

