// Create a client-side socket connection (io is provided by /socket.io/socket.io.js)
const socket = io();

// Cache DOM elements
const elUsers = document.getElementById('users');
const elLikes = document.getElementById('likes');
const elClaps = document.getElementById('claps');

const btnLike = document.getElementById('btnLike');
const btnClap = document.getElementById('btnClap');
const btnReset = document.getElementById('btnReset');

// Send a 'reaction:add' event to the server
function sendReaction(type) {
  socket.emit('reaction:add', { type });
}

// Button handlers -> emit socket events
btnLike.addEventListener('click', () => sendReaction('like'));
btnClap.addEventListener('click', () => sendReaction('clap'));
btnReset.addEventListener('click', () => socket.emit('reaction:reset'));

// Listen for server broadcasts and update UI in real time
socket.on('state:update', (state) => {
  elUsers.textContent = state.usersOnline;
  elLikes.textContent = state.likes;
  elClaps.textContent = state.claps;
});
