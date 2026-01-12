const express = require("express");
const http = require("http");

const app = express();
const server = http.createServer(app);           // ✅ create HTTP server from Express
const io = require("socket.io")(server);         // ✅ attach Socket.IO to that server

const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

// ---- your Socket.IO logic ----
const state = { likes: 0, claps: 0, usersOnline: 0 };

function broadcastState() {
  io.emit("state:update", state);
}

io.on("connection", (socket) => {
  state.usersOnline += 1;
  socket.emit("state:update", state);

  socket.on("reaction:add", (payload) => {
    if (!payload || typeof payload.type !== "string") return;

    if (payload.type === "like") state.likes += 1;
    if (payload.type === "clap") state.claps += 1;

    broadcastState();
  });

  socket.on("reaction:reset", () => {
    state.likes = 0;
    state.claps = 0;
    broadcastState();
  });

  socket.on("disconnect", () => {
    state.usersOnline = Math.max(0, state.usersOnline - 1);
    broadcastState();
  });
});

// ✅ lecture style: listen on PORT (no "0.0.0.0" / "127.0.0.1")
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
